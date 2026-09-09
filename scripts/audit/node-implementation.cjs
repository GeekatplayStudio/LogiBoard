const ts = require('typescript');

// Preserve the actual production branch next to prose/probes, including option
// switches and fallback behavior. This is evidence, not an inferred specification.
function implementations(type, sources) {
  const result = [];
  for (const { file, text } of sources.filter((source) => source.file.endsWith('.ts'))) {
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    function visit(node) {
      let match = false;
      if (ts.isCaseClause(node) && ts.isStringLiteral(node.expression) && node.expression.text === type) match = true;
      if (ts.isPropertyAssignment(node) && node.name.getText(source).replace(/["']/g, '') === type
          && (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))) match = true;
      if (ts.isIfStatement(node) && node.expression.getText(source).match(new RegExp(`\\btype\\s*===?\\s*["']${type}["']`))) {
        result.push({ file, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
          code: `if (${node.expression.getText(source)}) ${node.thenStatement.getText(source)}` });
      }
      if (match) result.push({ file, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1, code: node.getText(source) });
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  return result;
}

module.exports = { implementations };
