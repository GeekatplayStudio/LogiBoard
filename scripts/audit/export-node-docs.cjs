const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { loadTypescript, root } = require('./load-typescript.cjs');
const { implementations } = require('./node-implementation.cjs');
const { NODE_DEFINITIONS } = loadTypescript('src/types/nodes.ts');
const { computeNodeOutputs } = loadTypescript('src/lib/execution-helpers.ts');
const destination = path.join(root, 'docs/node-reference');
fs.mkdirSync(destination, { recursive: true });

const sourceFiles = ['src/lib/execution-helpers.ts', 'src/lib/extra-node-compute.ts',
  'src/lib/list-node-compute.ts', 'src/lib/device-node-compute.ts',
  'src/lib/extra-trigger-ops.ts', 'backend/engine/passive.py', 'backend/engine/extra.py',
  'backend/engine/lists.py', 'backend/engine/device.py', 'backend/engine/active.py',
  'backend/engine/trigger_state.py'];
const sources = sourceFiles.map((file) => ({ file, text: fs.readFileSync(path.join(root, file), 'utf8') }));
const manifestPaths = new Set(sourceFiles);
for (const directory of ['src/types/node-definitions', 'src/components/node-editor/store', 'src/lib/codegen', 'backend/engine']) {
  for (const file of fs.readdirSync(path.join(root, directory))) {
    if (/\.(ts|py)$/.test(file)) manifestPaths.add(`${directory}/${file}`);
  }
}
const sourceManifest = Object.fromEntries([...manifestPaths].sort().map((file) => [file,
  crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n')).digest('hex')]));
const sourceHash = crypto.createHash('sha256').update(JSON.stringify(sourceManifest)).digest('hex');
const printable = (value) => JSON.stringify(value, (_key, item) =>
  typeof item === 'number' && !Number.isFinite(item) ? String(item) : item, 2) ?? 'undefined';
const external = new Set(['pythonScript', 'ollamaLLM', 'ollamaVLM']);
const nondeterministic = new Set(['currentTimeNode', 'randomNode']);

const records = Object.values(NODE_DEFINITIONS).map((definition) => {
  const inputs = Object.fromEntries(definition.inputs.filter((p) => p.type === 'data').map((p) => [p.id, p.value]));
  let observation;
  try {
    const outputs = computeNodeOutputs(definition.type, structuredClone(inputs), structuredClone(definition.config ?? {}));
    observation = { kind: 'passive-default-probe', outputs: nondeterministic.has(definition.type)
      ? Object.fromEntries(Object.entries(outputs).map(([key, value]) => [key, `<dynamic ${typeof value}>`])) : outputs };
  } catch (error) {
    observation = { kind: 'passive-default-probe', error: error.message };
  }
  const references = sources.flatMap(({ file, text }) => {
    const line = text.split('\n').findIndex((line) => line.includes(definition.type));
    return line < 0 ? [] : [{ file, line: line + 1 }];
  });
  const limitations = ['Default passive probe is an observation, not proof of all configurations, trigger behavior, or correctness. See ../NODE_RUNTIME_AUDIT.md and ../AUDIT_VALIDATION.md for test evidence.'];
  if (definition.inputs.some((port) => port.type === 'trigger')) limitations.push('Trigger inputs schedule actions; passive evaluation alone does not execute those actions. Wire a trigger source and test the full chain.');
  if (definition.inputs.some((port) => port.id === 'enabled')) limitations.push('Enabled=false uses the runtime bypass mapping; bypass output can differ from the normal declared output type.');
  if (external.has(definition.type)) limitations.push('Requires backend/external runtime. Live model/script behavior is not established by this probe.');
  if (definition.category === 'Device Lab') limitations.push('Software simulation does not establish physical device, firmware, camera or transport correctness.');
  if (definition.type.startsWith('layer')) limitations.push('Cross-layer resolution requires project context; standalone computation only reflects configured/cache state. See the layer audit and user guide.');
  return { ...definition, intendedBehavior: definition.description, observation, references, limitations,
    implementation: implementations(definition.type, sources), sourceHash };
});

const backend = spawnSync(process.env.PYTHON || 'python', ['-m', 'backend.node_probe'], {
  cwd: root, input: JSON.stringify(records), encoding: 'utf8', maxBuffer: 4 * 1024 * 1024,
});
if (backend.status !== 0) throw new Error(`Backend probe failed: ${backend.stderr}`);
const backendObservations = JSON.parse(backend.stdout);
for (const record of records) record.backendObservation = backendObservations[record.type];

for (const record of records) {
  const ports = (values) => values.length ? values.map((p) =>
    `| \`${p.id}\` | ${p.name} | ${p.type === 'trigger' ? 'trigger' : p.dataType ?? 'any'} | ${printable(p.value).replace(/\n/g, ' ').replace(/\|/g, '\\|')} |`).join('\n') : '| — | None | — | — |';
  const doc = `# ${record.label} (\`${record.type}\`)\n\nCategory: ${record.category}\n\n## Intended behavior\n\n${record.intendedBehavior}\n\n## Inputs\n\n| ID | Label | Type | Unwired default |\n| --- | --- | --- | --- |\n${ports(record.inputs)}\n\n## Outputs\n\n| ID | Label | Type | Default |\n| --- | --- | --- | --- |\n${ports(record.outputs)}\n\n## Configuration defaults\n\n\`\`\`json\n${printable(record.config ?? {})}\n\`\`\`\n\n## Observed frontend behavior\n\nThis calls the production passive computation with the declared input/config defaults. Cached state, trigger execution and project wiring are separate.\n\n\`\`\`json\n${printable(record.observation)}\n\`\`\`\n\n## Implementation references\n\n${record.references.map((r) => `- [${r.file}:${r.line}](../../${r.file}#L${r.line})`).join('\n')}\n\n## Verification limits\n\n${record.limitations.map((value) => `- ${value}`).join('\n')}\n\nSource fingerprint: \`${record.sourceHash}\`. Rebuild with \`npm run docs:index\`.\n`;
  const backendSection = `## Observed backend behavior\n\nOffline production passive computation with the same declared defaults; no device or model service is invoked.\n\n\`\`\`json\n${printable(record.backendObservation)}\n\`\`\`\n\n`;
  const implementationSection = record.implementation.length
    ? '## Current frontend implementation\n\nExtracted production branches; helper calls and project execution context are defined in the referenced modules.\n\n' + record.implementation.map((item) =>
      `[${item.file}:${item.line}](../../${item.file}#L${item.line})\n\n\`\`\`typescript\n${item.code}\n\`\`\`\n\n`).join('') : '';
  fs.writeFileSync(path.join(destination, `${record.type}.md`), doc.replace('## Implementation references', backendSection + implementationSection + '## Implementation references'));
}
fs.writeFileSync(path.join(destination, 'nodes.json'), JSON.stringify({ version: 1, sourceHash, sourceManifest, records }, null, 2) + '\n');
fs.writeFileSync(path.join(destination, 'README.md'), '# Node reference\n\nGenerated from the registered catalog and production passive runtime. Each entry separates intended behavior, observed default behavior, contracts and limitations. No entry is automatically marked resolved by generation.\n\n' + records.map((r) => `- [${r.label} (${r.type})](./${r.type}.md)`).join('\n') + '\n');
process.stdout.write(`Documented ${records.length} registered nodes; fingerprint ${sourceHash}\n`);
