import os
import re
from typing import Any, Dict, List, Tuple


def parse_imports_and_calls(code: str, language: str = "typescript") -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    """Extracts imports and external function call contracts from source code."""
    imports: List[Dict[str, Any]] = []
    contracts: List[Dict[str, Any]] = []

    lines = code.split("\n")

    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith("//") or stripped.startswith("#"):
            continue

        # 1. TypeScript / JavaScript imports
        # e.g. import { fetchUser } from "./user-service"; import axios from "axios";
        if language in ["typescript", "javascript", "tsx", "jsx"]:
            match = re.search(r'import\s+(?:\{([^}]+)\}|(\w+))\s+from\s+[\'"]([^\'"]+)[\'"]', stripped)
            if match:
                symbols = [s.strip() for s in (match.group(1) or match.group(2) or "").split(",") if s.strip()]
                path = match.group(3)
                is_internal = path.startswith(".") or path.startswith("/")
                for sym in symbols:
                    imports.append({
                        "symbol": sym,
                        "module": path,
                        "isInternal": is_internal,
                        "type": "internal" if is_internal else "external"
                    })

        # 2. Python imports
        # e.g. from .utils import calc_tax; import numpy as np; import requests
        elif language == "python":
            # from X import Y
            from_match = re.search(r'from\s+([.\w]+)\s+import\s+([^#]+)', stripped)
            if from_match:
                mod = from_match.group(1)
                is_internal = mod.startswith(".")
                syms = [s.strip().split(" as ")[0].strip() for s in from_match.group(2).split(",") if s.strip()]
                for sym in syms:
                    imports.append({
                        "symbol": sym,
                        "module": mod,
                        "isInternal": is_internal,
                        "type": "internal" if is_internal else "external"
                    })
                continue

            # import X (as Y)
            imp_match = re.search(r'import\s+([^#]+)', stripped)
            if imp_match:
                parts = [p.strip() for p in imp_match.group(1).split(",") if p.strip()]
                for p in parts:
                    if " as " in p:
                        mod, alias = p.split(" as ")
                        mod = mod.strip()
                        alias = alias.strip()
                    else:
                        mod = p.strip()
                        alias = mod
                    is_internal = mod.startswith(".")
                    imports.append({
                        "symbol": alias,
                        "module": mod,
                        "isInternal": is_internal,
                        "type": "internal" if is_internal else "external"
                    })

        # 3. C++ / C# imports
        # e.g. #include "helpers.h" (internal) vs #include <vector> (external)
        elif language in ["cpp", "c", "csharp"]:
            inc_match = re.search(r'#include\s+([<"])([^>"]+)[>"]', stripped)
            if inc_match:
                is_internal = inc_match.group(1) == '"'
                name = inc_match.group(2)
                imports.append({
                    "symbol": os.path.basename(name).replace(".", "_"),
                    "module": name,
                    "isInternal": is_internal,
                    "type": "internal" if is_internal else "external"
                })

    # Detect external function calls (e.g. axios.get, requests.post, db.query)
    for imp in imports:
        if imp["type"] == "external":
            sym = imp["symbol"]
            pattern = re.compile(rf'{sym}\.(\w+)\(([^)]*)\)')
            for call_match in pattern.finditer(code):
                method = call_match.group(1)
                args = [a.strip() for a in call_match.group(2).split(",") if a.strip()]
                contracts.append({
                    "name": f"{sym}.{method}",
                    "library": imp["module"],
                    "inputs": args or ["params"],
                    "outputs": ["response", "status"],
                })

    return imports, contracts


def build_multidimensional_graph_from_source(
    file_path: str,
    code: str,
    language: str = "typescript",
    project_files: Dict[str, str] = None,
) -> Dict[str, Any]:
    """Builds a multi-layer dimension flow graph with contract stubs and dimension layers."""
    imports, contracts = parse_imports_and_calls(code, language)
    file_name = os.path.basename(file_path) if file_path else "MainModule"
    base_dim_name = f"File: {file_name}"

    nodes_alpha: List[Dict[str, Any]] = []
    edges_alpha: List[Dict[str, Any]] = []

    # 1. Flow Trigger Input
    nodes_alpha.append({
        "id": "node_start",
        "type": "triggerInput",
        "position": {"x": 80, "y": 140},
        "data": {
            "label": "Entry Point",
            "type": "triggerInput",
            "category": "Inputs",
            "inputs": [],
            "outputs": [{"id": "triggerOut", "name": "Trigger", "type": "trigger"}],
            "config": {},
            "executionState": "idle",
        },
    })

    # 2. Main Script / Logic Block
    nodes_alpha.append({
        "id": "node_main_logic",
        "type": "scriptNode",
        "position": {"x": 320, "y": 140},
        "data": {
            "label": f"{file_name} Logic",
            "type": "scriptNode",
            "category": "AI & Scripts",
            "inputs": [
                {"id": "inTrigger", "name": "Execute", "type": "trigger"},
                {"id": "inputData", "name": "Payload", "type": "data", "dataType": "any"},
            ],
            "outputs": [
                {"id": "outTrigger", "name": "Done", "type": "trigger"},
                {"id": "result", "name": "Result", "type": "data", "dataType": "any"},
            ],
            "config": {"language": language, "code": code[:1000]},
            "executionState": "idle",
        },
    })

    edges_alpha.append({
        "id": "e_start_logic",
        "source": "node_start",
        "sourceHandle": "triggerOut",
        "target": "node_main_logic",
        "targetHandle": "inTrigger",
    })

    # 3. Create Contract Nodes for 3rd-Party External Dependencies
    prev_node_id = "node_main_logic"
    prev_y = 140

    contract_list = contracts if contracts else [
        {"name": imp["symbol"], "library": imp["module"], "inputs": ["args"], "outputs": ["result"]}
        for imp in imports if imp["type"] == "external"
    ]

    for idx, c in enumerate(contract_list[:4]):
        contract_node_id = f"contract_stub_{idx}"
        nodes_alpha.append({
            "id": contract_node_id,
            "type": "contractStubNode",
            "position": {"x": 620, "y": prev_y + (idx * 120)},
            "data": {
                "label": f"[{c.get('library', 'external')}] {c['name']}",
                "type": "contractStubNode",
                "category": "AI & Scripts",
                "inputs": [
                    {"id": "inTrigger", "name": "Call", "type": "trigger"},
                    {"id": "args", "name": "Arguments", "type": "data", "dataType": "any"},
                ],
                "outputs": [
                    {"id": "outTrigger", "name": "Return", "type": "trigger"},
                    {"id": "response", "name": "Response", "type": "data", "dataType": "any"},
                ],
                "config": {
                    "library": c.get("library", "external"),
                    "contractName": c["name"],
                    "mockOutput": {"status": 200, "data": "Mocked response from " + c["name"]},
                },
                "executionState": "idle",
            },
        })

        edges_alpha.append({
            "id": f"e_contract_{idx}",
            "source": prev_node_id,
            "sourceHandle": "outTrigger",
            "target": contract_node_id,
            "targetHandle": "inTrigger",
        })

    # 4. Create Multi-Layer Dimensions for Internal Project Dependencies
    layers: List[Dict[str, Any]] = [
        {"id": "dim_alpha", "name": base_dim_name, "nodes": nodes_alpha, "edges": edges_alpha}
    ]

    internal_imports = [imp for imp in imports if imp["type"] == "internal"]
    for idx, imp in enumerate(internal_imports[:3]):
        dim_id = f"dim_internal_{idx}"
        dim_name = f"Module: {imp['symbol']} ({imp['module']})"

        # Internal helper layer nodes
        helper_nodes = [
            {
                "id": f"helper_start_{idx}",
                "type": "triggerInput",
                "position": {"x": 100, "y": 140},
                "data": {
                    "label": f"Bridge In: {imp['symbol']}",
                    "type": "triggerInput",
                    "category": "Inputs",
                    "inputs": [],
                    "outputs": [{"id": "triggerOut", "name": "Call", "type": "trigger"}],
                    "config": {},
                    "executionState": "idle",
                },
            },
            {
                "id": f"helper_func_{idx}",
                "type": "scriptNode",
                "position": {"x": 350, "y": 140},
                "data": {
                    "label": f"{imp['symbol']} Implementation",
                    "type": "scriptNode",
                    "category": "AI & Scripts",
                    "inputs": [{"id": "inTrigger", "name": "Execute", "type": "trigger"}],
                    "outputs": [{"id": "outTrigger", "name": "Return", "type": "trigger"}],
                    "config": {"module": imp["module"], "symbol": imp["symbol"]},
                    "executionState": "idle",
                },
            },
        ]
        helper_edges = [
            {
                "id": f"e_helper_{idx}",
                "source": f"helper_start_{idx}",
                "sourceHandle": "triggerOut",
                "target": f"helper_func_{idx}",
                "targetHandle": "inTrigger",
            }
        ]

        layers.append({
            "id": dim_id,
            "name": dim_name,
            "nodes": helper_nodes,
            "edges": helper_edges,
        })

    return {
        "file": file_name,
        "filePath": file_path,
        "language": language,
        "activeLayerId": "dim_alpha",
        "layers": layers,
        "importSummary": {
            "totalImports": len(imports),
            "externalDependencies": len([i for i in imports if i["type"] == "external"]),
            "internalModules": len(internal_imports),
            "contractStubs": len(contract_list),
        },
    }
