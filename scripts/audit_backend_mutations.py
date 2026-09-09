"""Run selected production-source mutants in an isolated backend copy."""
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MUTATIONS = [
    ("Maximum includes enabled", "backend/engine/passive.py", 'if key == "enabled":', 'if False:'),
    ("Round uses bankers ties", "backend/engine/passive.py", 'math.floor(a + 0.5)', 'round(a)'),
    ("Portal exports wrong socket", "backend/engine/extra.py", '{"value": inputs.get("value")}', '{"exportedValue": inputs.get("value")}'),
]


def run(directory):
    result = subprocess.run(
        [sys.executable, "-m", "pytest", "backend/tests/test_node_runtime_contracts.py", "-q"],
        cwd=directory, capture_output=True, text=True, timeout=60,
    )
    failed = re.search(r"(\d+) failed", result.stdout)
    return {"exitCode": result.returncode, "failedTests": int(failed[1]) if failed else 0}


def main():
    records = []
    with tempfile.TemporaryDirectory(prefix="logiboard-backend-mutants-") as directory:
        target_root = Path(directory)
        shutil.copytree(ROOT / "backend", target_root / "backend", ignore=shutil.ignore_patterns(".venv", "__pycache__", "*.pyc"))
        baseline = run(directory)
        if baseline["exitCode"]:
            raise RuntimeError(f"Baseline failed: {baseline}")
        for name, filename, before, after in MUTATIONS:
            target = target_root / filename
            original = target.read_text(encoding="utf-8")
            if original.count(before) != 1:
                raise RuntimeError(f"Mutation target is not unique: {name}")
            target.write_text(original.replace(before, after), encoding="utf-8")
            result = run(directory)
            target.write_text(original, encoding="utf-8")
            status = "survived" if result["exitCode"] == 0 else "killed" if result["failedTests"] else "invalid"
            records.append({"name": name, "file": filename, "status": status, **result})
            print(f"{status}: {name}")
    output = ROOT / "docs/audit/backend-mutation-results.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({"scope": "Three selected backend production mutants, not exhaustive coverage", "baseline": baseline, "mutants": records}, indent=2) + "\n", encoding="utf-8")
    return int(any(record["status"] != "killed" for record in records))


if __name__ == "__main__":
    sys.exit(main())
