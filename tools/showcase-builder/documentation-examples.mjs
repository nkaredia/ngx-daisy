import { readFile, readdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import ts from 'typescript';

export async function readDocumentationExamples(app) {
  const snippets = [];
  for (const directory of await readdir(app, { withFileTypes: true })) {
    if (!directory.isDirectory() || !directory.name.endsWith('-demo')) continue;
    for (const name of await readdir(join(app, directory.name))) {
      if (!name.endsWith('.code.ts')) continue;
      const path = join(app, directory.name, name);
      const file = ts.createSourceFile(
        path,
        await readFile(path, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
      );
      function visit(node) {
        if (ts.isObjectLiteralExpression(node)) {
          const fields = new Map(
            node.properties
              .filter(ts.isPropertyAssignment)
              .map((property) => [property.name.getText(file), property.initializer]),
          );
          const content = fields.get('content');
          const language = fields.get('language');
          const label = fields.get('path');
          const literal = (value) =>
            value && (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value));
          if (
            literal(content) &&
            literal(language) &&
            literal(label) &&
            language.text === 'typescript'
          ) {
            snippets.push({
              name: `${directory.name}-${basename(label.text)}`,
              content: content.text,
            });
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(file);
    }
  }
  if (snippets.length < 72)
    throw new Error(
      `Expected standalone documentation examples across the catalog, found ${snippets.length}.`,
    );
  return snippets;
}
