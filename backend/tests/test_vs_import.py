import pytest
from backend.dependency_resolver import parse_imports_and_calls, build_multidimensional_graph_from_source


def test_parse_typescript_imports():
    ts_code = """
    import { UserService } from "./services/user-service";
    import axios from "axios";
    import { formatCurrency } from "../utils/format";

    export async function processOrder(orderId: string) {
        const user = await UserService.getUser(orderId);
        const res = await axios.post("/api/pay", { id: orderId });
        return res.data;
    }
    """
    imports, contracts = parse_imports_and_calls(ts_code, "typescript")

    assert len(imports) == 3
    internal_mods = [i for i in imports if i["isInternal"]]
    external_mods = [i for i in imports if not i["isInternal"]]

    assert len(internal_mods) == 2
    assert len(external_mods) == 1
    assert external_mods[0]["symbol"] == "axios"

    assert len(contracts) >= 1
    assert any(c["name"] == "axios.post" for c in contracts)


def test_parse_python_imports():
    py_code = """
    import requests
    from .tax_calc import compute_vat
    import numpy as np

    def handle_payment(amount):
        vat = compute_vat(amount)
        resp = requests.post("https://pay.gateway/charge", json={"amount": amount + vat})
        return resp.json()
    """
    imports, contracts = parse_imports_and_calls(py_code, "python")

    assert len(imports) == 3
    internal_mods = [i for i in imports if i["isInternal"]]
    external_mods = [i for i in imports if not i["isInternal"]]

    assert len(internal_mods) == 1
    assert len(external_mods) == 2
    assert any(c["name"] == "requests.post" for c in contracts)


def test_build_multidimensional_graph_from_source():
    code = """
    import axios from "axios";
    import { sanitizeInput } from "./helpers";

    export function execute(payload) {
        const clean = sanitizeInput(payload);
        return axios.post("/submit", clean);
    }
    """
    res = build_multidimensional_graph_from_source(
        file_path="src/controllers/submit.ts",
        code=code,
        language="typescript",
    )

    assert res["file"] == "submit.ts"
    assert res["language"] == "typescript"
    assert len(res["layers"]) >= 2  # Dimension Alpha (main) + Dimension Beta (helpers)

    dim_alpha = res["layers"][0]
    assert dim_alpha["name"] == "File: submit.ts"
    node_types = [n["type"] for n in dim_alpha["nodes"]]
    assert "triggerInput" in node_types
    assert "contractStubNode" in node_types

    # Find the contract stub node and verify mock output
    contract_node = next(n for n in dim_alpha["nodes"] if n["type"] == "contractStubNode")
    assert "axios" in contract_node["data"]["config"]["library"]
    assert "mockOutput" in contract_node["data"]["config"]
