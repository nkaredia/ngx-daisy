const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, writeFile, readFile, realpath, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { build } = require('esbuild');
const { createPlaygroundPlugin } = require('./playground-plugin.cjs');
const { compactHighlight, highlightSource } = require('./highlight-source.cjs');

test('compacts adjacent styles with lengths measured in UTF-16 code units', () => {
  const color = 'light-dark(#A31515, #CE9178)';
  assert.deepEqual(
    compactHighlight([
      { content: '\uFEFF' },
      { content: '🚀', color },
      { content: 'x', color },
      { content: '\r\n' },
      { content: 'bold', fontStyle: 2 },
      { content: '🚀', color },
    ]),
    { styles: [[color], [null, 2]], runs: [1, -1, 3, 0, 2, -1, 4, 1, 2, 0] },
  );
});

test('highlights authored documentation snippets in build memory and refreshes edits', async () => {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'ngx-daisy-snippets-')));
  try {
    const path = join(root, 'button.code.ts');
    const original = `export const files = [
      {path:'example.ts', language:'typescript', content:'const value = "🚀";\\r\\n'},
      {path:'example.html', language:'html', content:'<button>Save</button>\\n'},
      {path:'example.scss', language:'scss', content:'.button { color: red; }\\n'},
    ];`;
    await writeFile(path, original);
    const compile = async () => {
      const result = await build({
        absWorkingDir: root,
        stdin: { contents: "export { files } from './button.code';", resolveDir: root },
        bundle: true,
        write: false,
        format: 'esm',
        metafile: true,
        plugins: [createPlaygroundPlugin({}, 'tsconfig.json')],
      });
      assert.ok(result.metafile.inputs['button.code.ts']);
      const module = await import(
        `data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`
      );
      return module.files;
    };
    const files = await compile();
    assert.equal(files[0].content, 'const value = "🚀";\r\n');
    for (const file of files) {
      assert.equal(file.tokens, undefined);
      const { styles, runs } = file.highlight;
      assert.ok(styles.some(([color]) => color?.startsWith('light-dark(')));
      const decoded = [];
      let offset = 0;
      for (let index = 0; index < runs.length; index += 2) {
        const [color = null, fontStyle] = styles[runs[index + 1]] ?? [];
        const end = offset + runs[index];
        for (const character of file.content.slice(offset, end).split('')) {
          decoded.push([character, color, fontStyle]);
        }
        offset = end;
      }
      assert.equal(offset, file.content.length);
      const tokens = await highlightSource(file.content, file.language);
      assert.deepEqual(
        decoded,
        tokens.flatMap(({ content, color, fontStyle }) =>
          content.split('').map((character) => [character, color ?? null, fontStyle]),
        ),
      );
    }
    assert.equal(await readFile(path, 'utf8'), original);
    await writeFile(path, original.replace('Save', 'Updated'));
    assert.equal((await compile())[1].content, '<button>Updated</button>\n');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
