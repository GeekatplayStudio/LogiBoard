"""Exercise the running HTTP API. Start uvicorn first; no model or hardware needed."""
import json
import sys
from pathlib import Path
import socket
import subprocess
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def node(identifier, kind, inputs=None, config=None):
    return {"id": identifier, "type": kind, "data": {
        "type": kind, "label": kind, "inputs": inputs or [],
        "outputs": [{"id": "out" if kind == "mathNode" else "value", "type": "data"}],
        "config": config or {},
    }}


def run_result(base_url, layers):
    request = Request(base_url + "/run", data=json.dumps({"layers": layers}).encode(),
                      headers={"Content-Type": "application/json"})
    with urlopen(request, timeout=20) as response:
        assert response.status == 200
        result = json.load(response)
    assert result["success"] is True, result
    return result


def run(base_url, layers):
    return run_result(base_url, layers)["outputs"]


def layer(identifier, nodes):
    return {"id": identifier, "name": identifier, "nodes": nodes, "edges": []}


def main(base_url):
    for value in [0, False, None, "hello", {"score": 42}]:
        exporter = node("export", "layerOutputNode", [{"id": "value", "type": "data", "value": value}],
                        {"channelName": "score"})
        importer = node("import", "layerInputNode", config={"sourceNodeId": "export", "lastImportedValue": 999})
        outputs = run(base_url, [layer("consumer", [importer]), layer("producer", [exporter])])
        assert outputs["import"]["value"] == value, outputs
    config = {"isMultiDimensional": True, "sharedId": "shared", "op": "+"}
    shared = [node(nid, "mathNode", [{"id": "a", "type": "data", "value": value},
                                    {"id": "b", "type": "data", "value": 0}], config)
              for nid, value in [("a", 2), ("b", 5)]]
    outputs = run(base_url, [layer("first", shared[:1]), layer("second", shared[1:])])
    assert outputs["a"]["out"] == outputs["b"]["out"] == 7, outputs
    try:
        run(base_url, [layer("orphan", [importer])])
    except HTTPError as error:
        assert error.code == 500
        assert "found 0" in error.read().decode()
    else:
        raise AssertionError("Missing portal source was silently accepted")
    start = node("start", "triggerInput")
    start["data"]["outputs"] = [{"id": "triggerOut", "type": "trigger"}]
    counter = node("counter", "counterNode", [{"id": "incTrigger", "type": "trigger"}], {"count": 0})
    counter["data"]["outputs"] = [{"id": "count", "type": "data", "dataType": "number"}]
    for portal in (exporter, importer):
        portal["data"]["inputs"].append({"id": "inTrigger", "type": "trigger"})
        portal["data"]["outputs"].append({"id": "outTrigger", "type": "trigger"})
    producer, consumer = layer("producer", [start, exporter]), layer("consumer", [importer, counter])
    producer["edges"] = [{"id": "start-export", "source": "start", "sourceHandle": "triggerOut",
                          "target": "export", "targetHandle": "inTrigger"}]
    consumer["edges"] = [{"id": "import-count", "source": "import", "sourceHandle": "outTrigger",
                          "target": "counter", "targetHandle": "incTrigger"}]
    result = run_result(base_url, [consumer, producer])
    assert result["outputs"]["counter"]["count"] == 1, result
    assert result["trace"] == ["start", "export", "import", "counter"], result
    print("PASS: 5 cross-layer values, shared sum, missing-source error, cross-layer trigger trace")


def launch():
    """Own a fresh server so the test cannot accidentally hit stale loaded code."""
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]
    base_url = f"http://127.0.0.1:{port}"
    server = subprocess.Popen([sys.executable, "-m", "uvicorn", "backend.main:app", "--host", "127.0.0.1",
                               "--port", str(port), "--lifespan", "off"],
                              cwd=Path(__file__).resolve().parents[1], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(100):
            if server.poll() is not None:
                raise RuntimeError("Audit HTTP server exited during startup")
            try:
                with urlopen(base_url + "/docs", timeout=0.2):
                    break
            except OSError:
                time.sleep(0.1)
        else:
            raise RuntimeError("Audit HTTP server did not become ready")
        main(base_url)
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait()


if __name__ == "__main__":
    if "--launch" in sys.argv:
        launch()
    else:
        main(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765")
