"""Real compiled dimension workflows; no cached import values."""
import asyncio
import pytest
from backend.engine.compile import compile_and_run_graph
from backend.tests.graph_builders import node, edge


def portal_nodes(value):
    return [node("export", "layerOutputNode", [{"id": "value", "type": "data", "value": value}],
                 [{"id": "value", "type": "data"}], {"channelName": "score"}),
            node("import", "layerInputNode", [], [{"id": "value", "type": "data"}],
                 {"sourceNodeId": "export", "lastImportedValue": 999})]


@pytest.mark.parametrize("value", [0, False, None, "hello", {"score": 42}])
def test_compiled_portal_value(value):
    result = asyncio.run(compile_and_run_graph(list(reversed(portal_nodes(value))), []))
    assert result["success"]
    assert result["outputs"]["import"]["value"] == value


def test_missing_source_and_cycle():
    with pytest.raises(ValueError, match="found 0"):
        asyncio.run(compile_and_run_graph(portal_nodes(1)[1:], []))
    result = asyncio.run(compile_and_run_graph(portal_nodes(1), [edge("e", "import", "value", "export", "value")]))
    assert not result["success"]
    assert "cycle" in result["error"]


def test_shared_input_aggregation():
    config = {"isMultiDimensional": True, "sharedId": "shared", "op": "+"}
    nodes = [node(nid, "mathNode", [{"id": "a", "type": "data", "value": value},
                                  {"id": "b", "type": "data", "value": 0}],
                  [{"id": "out", "type": "data"}], config) for nid, value in [("a", 2), ("b", 5)]]
    result = asyncio.run(compile_and_run_graph(nodes, []))
    assert result["outputs"]["a"]["out"] == 7
    assert result["outputs"]["b"]["out"] == 7


def test_portal_trigger_continues_to_remote_counter():
    from backend.tests.graph_builders import trigger, counter
    nodes = [trigger(), *portal_nodes(42), counter()]
    edges = [edge("start", "t1", "triggerOut", "export", "inTrigger"),
             edge("finish", "import", "outTrigger", "c1", "incTrigger")]
    result = asyncio.run(compile_and_run_graph(nodes, edges))
    assert result["success"]
    assert result["outputs"]["c1"]["count"] == 1
    assert result["trace"] == ["t1", "export", "import", "c1"]


def test_shared_trigger_state_is_broadcast():
    from backend.tests.graph_builders import trigger, counter
    first, second = counter("first"), counter("second")
    for instance in (first, second):
        instance["data"]["config"].update({"isMultiDimensional": True, "sharedId": "counter"})
    result = asyncio.run(compile_and_run_graph([trigger(), first, second], [
        edge("a", "t1", "triggerOut", "first", "incTrigger"),
        edge("b", "t1", "triggerOut", "second", "incTrigger")]))
    assert result["success"]
    assert result["outputs"]["first"]["count"] == 2
    assert result["outputs"]["second"]["count"] == 2
