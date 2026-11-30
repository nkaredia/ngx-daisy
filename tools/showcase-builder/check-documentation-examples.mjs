import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { performCompilation, readConfiguration } from '@angular/compiler-cli';

import { readDocumentationExamples } from './documentation-examples.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const app = join(root, 'projects/showcase/src/app');
const snippets = await readDocumentationExamples(app);
await mkdir(join(root, '.angular'), { recursive: true });
const workspace = await mkdtemp(join(root, '.angular/documentation-examples-'));
try {
  for (const snippet of snippets) await writeFile(join(workspace, snippet.name), snippet.content);
  const configPath = join(workspace, 'tsconfig.json');
  await writeFile(
    configPath,
    JSON.stringify({
      extends: '../../tsconfig.json',
      compilerOptions: { noEmit: true, strict: true, types: [] },
      files: snippets.map((snippet) => snippet.name),
      include: [],
      references: [],
    }),
  );
  const config = readConfiguration(configPath);
  const result = performCompilation({ rootNames: config.rootNames, options: config.options });
  const diagnostics = [...config.errors, ...result.diagnostics];
  if (diagnostics.length)
    process.stderr.write(
      ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCurrentDirectory: () => root,
        getCanonicalFileName: (name) => name,
        getNewLine: () => '\n',
      }),
    );
  if (diagnostics.some((item) => item.category === ts.DiagnosticCategory.Error))
    process.exitCode = 1;
  else
    process.stdout.write(
      `Verified ${snippets.length} standalone documentation examples with Angular template checking.\n`,
    );
} finally {
  await rm(workspace, { recursive: true, force: true });
}
