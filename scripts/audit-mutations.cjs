// Mutates production source in an isolated copy, runs existing assertions, and
// records failed assertions separately from compile/infrastructure errors.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "logiboard-mutation-"));
const targets = [
  ["AND becomes OR", "src/lib/execution-helpers.ts", "Boolean(inputs.a && inputs.b)", "Boolean(inputs.a || inputs.b)"],
  ["XOR becomes identity inequality", "src/lib/execution-helpers.ts", "Boolean(inputs.a) !== Boolean(inputs.b)", "inputs.a !== inputs.b"],
  ["Strict comparison becomes inclusive", "src/lib/execution-helpers.ts", "Number(a) > Number(b)", "Number(a) >= Number(b)"],
  ["Maximum includes enabled control", "src/lib/execution-helpers.ts", '.filter(([key]) => key !== "enabled")', '.filter(() => true)'],
  ["Counter increments backwards", "src/lib/execution-helpers.ts", 'if (targetPortId === "incTrigger") change = 1;', 'if (targetPortId === "incTrigger") change = -1;'],
  ["Portal exports wrong socket", "src/lib/extra-node-compute.ts", "return { value: inputs.value };", "return { exportedValue: inputs.value };"],
  ["Import loses explicit null", "src/lib/extra-node-compute.ts", 'Object.hasOwn(config, "lastImportedValue") ? config.lastImportedValue : config.value ?? 0', 'config.lastImportedValue ?? config.value ?? 0'],
  ["Closed gate passes trigger", "src/lib/extra-trigger-ops.ts", 'toBool(inputs.open) ? "outTrigger" : null', '"outTrigger"'],
];
const testFiles = ["node-runtime-contracts", "node-catalog-exhaustive-data", "node-catalog-exhaustive-structures", "execution-helpers"].map(n => `src/lib/__tests__/${n}.test.ts`);
const records = [];
try {
  fs.cpSync(path.join(root, "src"), path.join(temp, "src"), { recursive: true });
  for (const f of ["vitest.config.ts", "package.json", "tsconfig.json"]) fs.copyFileSync(path.join(root, f), path.join(temp, f));
  fs.symlinkSync(path.join(root, "node_modules"), path.join(temp, "node_modules"), "junction");
  function run() {
    const report = path.join(temp, "result.json");
    if (fs.existsSync(report)) fs.unlinkSync(report);
    const proc = spawnSync(process.execPath, [path.join(root, "node_modules/vitest/vitest.mjs"), "run", ...testFiles, "--reporter=json", `--outputFile=${report}`], { cwd: temp, encoding: "utf8", timeout: 60000 });
    const results = fs.existsSync(report) ? JSON.parse(fs.readFileSync(report, "utf8")) : null;
    return { exitCode: proc.status, failedTests: results?.numFailedTests ?? 0, passedTests: results?.numPassedTests ?? 0, error: proc.error?.message ?? null };
  }
  const baseline = run();
  if (baseline.exitCode !== 0) throw new Error(`Baseline failed: ${JSON.stringify(baseline)}`);
  for (const [name, file, before, after] of targets) {
    const target = path.join(temp, file);
    const source = fs.readFileSync(target, "utf8");
    if (source.split(before).length !== 2) throw new Error(`Mutation target is not unique: ${name}`);
    fs.writeFileSync(target, source.replace(before, after));
    const result = run();
    fs.writeFileSync(target, source);
    const status = result.exitCode === 0 ? "survived" : result.failedTests > 0 ? "killed" : "invalid";
    records.push({ name, file, status, ...result });
    process.stdout.write(`${status}: ${name}\n`);
  }
  const output = { generatedAt: new Date().toISOString(), scope: "Eight selected frontend production-source mutations; not exhaustive mutation coverage", baseline, mutants: records };
  fs.mkdirSync(path.join(root, "docs/audit"), { recursive: true });
  fs.writeFileSync(path.join(root, "docs/audit/mutation-results.json"), JSON.stringify(output, null, 2) + "\n");
  if (records.some(r => r.status !== "killed")) process.exitCode = 1;
} finally {
  // Resolve and verify the generated temporary target before recursive removal.
  const resolved = path.resolve(temp);
  if (path.dirname(resolved) !== path.resolve(os.tmpdir()) || !path.basename(resolved).startsWith("logiboard-mutation-")) throw new Error("Unsafe temporary path");
  const modules = path.join(resolved, "node_modules");
  if (fs.existsSync(modules)) fs.unlinkSync(modules);
  fs.rmSync(resolved, { recursive: true, force: true });
}
