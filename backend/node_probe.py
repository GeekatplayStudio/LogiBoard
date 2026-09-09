"""Read catalog JSON from stdin and observe backend passive defaults, offline."""
import copy
import json
import sys
from backend.engine import execute_logic_computation


def probe(records):
    observations = {}
    for record in records:
        inputs = {port["id"]: port.get("value") for port in record["inputs"] if port["type"] == "data"}
        try:
            outputs = execute_logic_computation(record["type"], copy.deepcopy(inputs),
                                                copy.deepcopy(record.get("config", {})))
            if record["type"] in {"currentTimeNode", "randomNode"}:
                outputs = {key: "<dynamic value>" for key in outputs}
            observations[record["type"]] = {"kind": "passive-default-probe", "outputs": outputs}
        except Exception as error:
            observations[record["type"]] = {"kind": "passive-default-probe", "error": str(error)}
    return observations


if __name__ == "__main__":
    print(json.dumps(probe(json.load(sys.stdin)), ensure_ascii=True, default=str))
