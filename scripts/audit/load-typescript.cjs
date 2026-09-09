// Isolated CommonJS loader for trusted repository TypeScript audit inputs.
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '../..');
const cache = new Map();

function loadTypescript(filename) {
  let resolved = path.resolve(root, filename);
  if (!path.extname(resolved)) resolved += '.ts';
  if (!resolved.startsWith(root + path.sep)) throw new Error('Outside repository');
  if (cache.has(resolved)) return cache.get(resolved).exports;
  const module = { exports: {} };
  cache.set(resolved, module);
  const nativeRequire = Module.createRequire(resolved);
  const localRequire = (name) => {
    if (name.startsWith('@/')) return loadTypescript(path.join(root, 'src', name.slice(2)));
    if (name.startsWith('.')) return loadTypescript(path.resolve(path.dirname(resolved), name));
    return nativeRequire(name);
  };
  const code = ts.transpileModule(fs.readFileSync(resolved, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: resolved,
  }).outputText;
  new Function('require', 'module', 'exports', code)(localRequire, module, module.exports);
  return module.exports;
}

module.exports = { loadTypescript, root };
