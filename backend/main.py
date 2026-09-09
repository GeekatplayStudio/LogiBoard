from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Any, Dict
from backend.execution_engine import compile_and_run_graph
import asyncio

from backend.nl_builder import (
    build_graph_from_prompt,
    default_model,
    list_models,
    warmup_default_model,
)
from backend.devicelab.routes import router as devicelab_router

app = FastAPI(title="LogiTensor LangGraph Backend")


@app.on_event("startup")
async def _warm_builder_model() -> None:
    # Load the NL/code-builder model into VRAM in the background so the first
    # Build Logic click doesn't pay the ~2 min model load on top of inference.
    asyncio.get_event_loop().create_task(warmup_default_model())


app.include_router(devicelab_router)

# Enable CORS for Next.js frontend calls
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LayerData(BaseModel):
    id: str
    name: str
    nodes: List[Any] = []
    edges: List[Any] = []

class WorkflowLayersRequest(BaseModel):
    activeLayerId: str = ""
    layers: List[LayerData] = []
    # Legacy fallbacks
    nodes: List[Any] = []
    edges: List[Any] = []

@app.post("/run")
async def run_graph(payload: WorkflowLayersRequest):
    try:
        if payload.layers:
            # Multi-layer parallel execution: combine all nodes and edges across dimensions
            all_nodes = []
            all_edges = []
            for layer in payload.layers:
                all_nodes.extend({**node, "_layerId": layer.id, "_layerName": layer.name} for node in layer.nodes)
                all_edges.extend(layer.edges)
            result = await compile_and_run_graph(all_nodes, all_edges)
        else:
            # Legacy single-layer execution
            result = await compile_and_run_graph(payload.nodes, payload.edges)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from backend.llm_providers import build_with_provider, list_available_models

class NlBuildRequest(BaseModel):
    prompt: str
    # Compact node-type catalog sent by the frontend (single source of truth
    # is NODE_DEFINITIONS in TypeScript — the backend never duplicates it).
    # Aliased because "schema" shadows a BaseModel attribute in pydantic.
    schema_: List[Dict[str, Any]] = Field(default=[], alias="schema")
    # Empty means "pick the most capable installed model" (see default_model).
    model: str = ""
    # "prompt" = a natural-language request; "code" = hand-edited source the
    # user wants turned back into a graph.
    mode: str = "prompt"
    # LLM provider: "ollama" | "gemini" | "openai" | "anthropic" | "custom"
    provider: str = "ollama"
    api_key: str = ""
    base_url: str = ""


@app.post("/nl-build")
async def nl_build(payload: NlBuildRequest):
    try:
        return await build_with_provider(
            prompt=payload.prompt,
            schema=payload.schema_,
            provider_id=payload.provider,
            model=payload.model,
            mode=payload.mode,
            api_key=payload.api_key,
            base_url=payload.base_url,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


from backend.dependency_resolver import build_multidimensional_graph_from_source
import time

class VsImportRequest(BaseModel):
    file_path: str = ""
    code: str
    language: str = "typescript"
    project_files: Dict[str, str] = Field(default_factory=dict)


_LAST_VS_IMPORT: Dict[str, Any] = {"status": "ready", "lastImport": None}


@app.post("/api/vs-import")
async def vs_import(payload: VsImportRequest):
    try:
        graph_data = build_multidimensional_graph_from_source(
            file_path=payload.file_path,
            code=payload.code,
            language=payload.language,
            project_files=payload.project_files,
        )
        _LAST_VS_IMPORT["lastImport"] = graph_data
        _LAST_VS_IMPORT["timestamp"] = time.time()
        return graph_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/vs-status")
def vs_status():
    """Returns the current connection state and any pending imports from Visual Studio."""
    return _LAST_VS_IMPORT


@app.get("/models")
def get_models():
    """Installed models and metadata across all providers."""
    return list_available_models()


@app.get("/")
def read_root():
    return {"status": "online", "engine": "LangGraph"}
