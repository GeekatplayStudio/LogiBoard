"""Index lifecycle, retrieval and real prompt-builder integration (no LLM)."""
import hashlib
import json
import sqlite3

import pytest

from backend.node_knowledge import (
    DOCUMENTS, build_index, builder_context, index_is_current, search_nodes,
)


@pytest.fixture
def index(tmp_path):
    database = tmp_path / "nodes.sqlite3"
    count = build_index(database=database)
    return database, count


def test_every_catalog_document_is_indexed_with_contracts_and_observations(index):
    database, count = index
    records = json.loads(DOCUMENTS.read_text(encoding="utf-8"))["records"]
    assert count == len(records) == 82
    with sqlite3.connect(database) as connection:
        indexed = dict(connection.execute("SELECT type, document FROM nodes"))
    assert set(indexed) == {record["type"] for record in records}
    for record in records:
        document = json.loads(indexed[record["type"]])
        assert document["inputs"] == record["inputs"]
        assert document["outputs"] == record["outputs"]
        assert document["intendedBehavior"]
        assert document["observation"]["kind"] == "passive-default-probe"
        assert document["backendObservation"]["kind"] == "passive-default-probe"
        assert document["limitations"]
        assert DOCUMENTS.with_name(record["type"] + ".md").is_file()


def test_layer_parameter_query_retrieves_both_portals_first(index):
    database, _ = index
    matches = search_nodes("passing shared parameters between 3d layers", 2, database=database)
    assert {match["type"] for match in matches} == {"layerInputNode", "layerOutputNode"}
    assert all(0 < match["score"] <= 1.000000001 for match in matches)


def test_specific_node_search_and_allowed_schema(index):
    database, _ = index
    assert search_nodes("clampNode", 1, database=database)[0]["type"] == "clampNode"
    assert search_nodes("shared layer portal", database=database, allowed_types=set()) == []
    matches = search_nodes("shared layer portal", database=database, allowed_types={"layerOutputNode"})
    assert [match["type"] for match in matches] == ["layerOutputNode"]


@pytest.mark.parametrize("query", ["", "   ", "zzzzzzzzzzzzzzzzzz"])
def test_empty_or_unknown_query_has_no_match(index, query):
    assert search_nodes(query, database=index[0]) == []


def test_missing_or_corrupt_index_does_not_break_builder(tmp_path):
    database = tmp_path / "missing.sqlite3"
    assert builder_context("number", [{"type": "constNum"}], database) == ""
    assert not database.exists()
    database.write_text("not a database", encoding="utf-8")
    assert builder_context("number", [{"type": "constNum"}], database) == ""


def test_rebuild_removes_obsolete_nodes_and_is_repeatable(index, tmp_path):
    database, count = index
    payload = json.loads(DOCUMENTS.read_text(encoding="utf-8"))
    payload["records"] = payload["records"][:1]
    document = tmp_path / "reduced.json"
    document.write_text(json.dumps(payload), encoding="utf-8")
    assert build_index(document, database) == 1
    assert build_index(database=database) == count
    first = search_nodes("clamp", database=database)
    build_index(database=database)
    assert search_nodes("clamp", database=database) == first


def test_duplicate_ids_rejected_before_existing_index_changes(index, tmp_path):
    database, count = index
    payload = json.loads(DOCUMENTS.read_text(encoding="utf-8"))
    payload["records"].append(payload["records"][0])
    document = tmp_path / "invalid.json"
    document.write_text(json.dumps(payload), encoding="utf-8")
    with pytest.raises(ValueError, match="unique"):
        build_index(document, database)
    with sqlite3.connect(database) as connection:
        assert connection.execute("SELECT COUNT(*) FROM nodes").fetchone()[0] == count


def test_stale_source_fingerprint_is_detected(index, tmp_path):
    database, _ = index
    source = tmp_path / "source.ts"
    source.write_text("original", encoding="utf-8")
    manifest = {source.name: hashlib.sha256(b"original").hexdigest()}
    with sqlite3.connect(database) as connection:
        connection.execute("UPDATE metadata SET value=? WHERE key='sourceManifest'", (json.dumps(manifest),))
    assert index_is_current(database, tmp_path)
    source.write_text("changed", encoding="utf-8")
    assert not index_is_current(database, tmp_path)
    # Production prompt path also rejects that unavailable source.
    assert builder_context("clamp", [{"type": "clampNode"}], database) == ""


def test_both_prompt_modes_include_reference_without_removing_catalog(index, monkeypatch):
    import backend.llm_providers.prompts as prompts
    database, _ = index
    # This test validates retrieval integration independently of concurrent source edits.
    with sqlite3.connect(database) as connection:
        connection.execute("UPDATE metadata SET value='{}' WHERE key='sourceManifest'")
    monkeypatch.setattr(prompts, "builder_context", lambda query, schema: builder_context(query, schema, database))
    schema = [{"type": "layerOutputNode", "inputs": ["value(any)"], "outputs": ["value(any)"]}]
    for mode in ("prompt", "code"):
        result = prompts.format_builder_prompt("share layer parameters", schema, mode)
        assert "Retrieved node reference" in result["user"]
        assert '"inputs":["value(any)"]' in result["user"]
        assert "live catalog takes precedence" in result["user"]
        assert "layerInputNode" not in result["user"]


@pytest.mark.anyio
async def test_legacy_builder_uses_index_and_keeps_generated_graph(monkeypatch, index):
    import backend.nl_builder as legacy
    database, _ = index
    with sqlite3.connect(database) as connection:
        connection.execute("UPDATE metadata SET value='{}' WHERE key='sourceManifest'")
    monkeypatch.setattr(legacy, "builder_context", lambda query, schema: builder_context(query, schema, database))
    captured = {}

    async def generate(payload):
        captured.update(payload)
        return {"response": '{"nodes":[{"id":"n1","type":"constNum","config":{"value":42}}]}'}

    monkeypatch.setattr(legacy, "_generate_raw", generate)
    result = await legacy.build_graph_from_prompt("constant number", [{"type": "constNum"}], "offline-test")
    assert "Retrieved node reference" in captured["prompt"]
    assert result["graph"]["nodes"][0]["config"]["value"] == 42
