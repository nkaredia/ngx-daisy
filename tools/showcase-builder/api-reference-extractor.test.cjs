const assert = require('node:assert/strict');
const { mkdir, mkdtemp, readFile, rm, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { dirname, join, resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');
const { extractPlaygrounds } = require('./playground-extractor.cjs');

const root = resolve(__dirname, '../..');
const logger = { info() {} };

async function writeCompilerConfig(workspace) {
  const path = join(workspace, 'tsconfig.json');
  await writeFile(
    path,
    JSON.stringify({
      compilerOptions: {
        module: 'preserve',
        target: 'ES2022',
        experimentalDecorators: true,
        skipLibCheck: true,
        paths: {
          '@angular/core': [
            join(dirname(require.resolve('@angular/core/package.json')), 'types/core.d.ts'),
          ],
        },
      },
      include: ['./playground.ts'],
    }),
  );
  return path;
}

function readReference(path, text) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const playground = source.statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => statement.declarationList.declarations)
    .find((declaration) => declaration.name.getText() === 'playground');
  const generated = playground.initializer.properties.find(
    (property) => property.name?.getText() === 'apiReference',
  );
  return (
    generated &&
    JSON.parse(JSON.stringify(vm.runInNewContext(`(${generated.initializer.getText()})`)))
  );
}

test('extracts aliased and inherited API from the exported entry point and refreshes when sources change', async (t) => {
  const workspace = await mkdtemp(join(tmpdir(), 'api-reference-source-'));
  t.after(() => rm(workspace, { recursive: true, force: true }));
  const config = await writeCompilerConfig(workspace);
  const entry = join(workspace, 'projects/ngx-daisy/fixture');
  await mkdir(entry, { recursive: true });
  const publicApi = join(entry, 'public-api.ts');
  await writeFile(publicApi, `export { Fixture as Demo, Theme, makeTheme } from './fixture';`);
  const declaration = join(entry, 'fixture.ts');
  const content = `
    import { Component as NgComponent, Directive, model, output } from '@angular/core';
    @Directive()
    abstract class Base<T> {
      readonly value = model<T | null>(null, { alias: 'selection' });
      /** Next accepted value. */
      readonly changed = output<T>({ alias: 'changedValue' });
      ngOnDestroy() {}
      /** @internal */
      resetOnNextRender() {}
      protected hide() {}
    }
    @NgComponent({ selector: 'app-fixture', template: '' })
    export class Fixture extends Base<string> {
      /** Try again. */
      focus(options?: FocusOptions): void {}
      readonly open = false;
    }
    export type Theme = 'light' | 'dark';
    export function makeTheme(name: Theme): Theme { return name; }
    export class PrivateExport {}
  `;
  await writeFile(declaration, content);
  const playground = join(workspace, 'playground.ts');
  const authored = `import { Demo as Preview } from '@ngx-daisy/cdk/fixture';
    export const playground = {
      components: [{ class: Preview, /** Generate props during build */ }],
      previews: [],
    };`;
  await writeFile(playground, authored);

  const first = await extractPlaygrounds(config, workspace, logger, { apiReference: true });
  const [reference] = readReference(playground, first.modules.get(playground));
  assert.equal(reference.entryPoint, '@ngx-daisy/cdk/fixture');
  assert.deepEqual(
    reference.declarations.map(({ name }) => name),
    ['Demo', 'Theme', 'makeTheme'],
  );
  const [demo, theme, factory] = reference.declarations;
  assert.equal(demo.kind, 'component');
  assert.equal(demo.selector, 'app-fixture');
  assert.deepEqual(
    demo.inputs.map(({ name, property, kind, type }) => ({ name, property, kind, type })),
    [{ name: 'selection', property: 'value', kind: 'model', type: 'string | null' }],
  );
  assert.deepEqual(demo.outputs, [
    { name: 'selectionChange', property: 'value', type: 'string | null' },
    {
      name: 'changedValue',
      property: 'changed',
      type: 'string',
      description: 'Next accepted value.',
    },
  ]);
  assert.deepEqual(demo.methods, [
    {
      name: 'focus',
      signatures: ['(options?: FocusOptions): void'],
      description: 'Try again.',
    },
  ]);
  assert.deepEqual(
    demo.properties.map(({ name }) => name),
    ['open'],
  );
  assert.equal(theme.kind, 'type');
  assert.deepEqual(theme.properties, []);
  assert.deepEqual(factory.signatures, ['(name: Theme): Theme']);
  assert.ok(first.watchFiles.includes(publicApi));
  assert.ok(first.watchFiles.includes(declaration));

  await writeFile(declaration, content.replace('output<T>', 'output<number>'));
  const changed = await extractPlaygrounds(config, workspace, logger, { apiReference: true });
  const [updated] = readReference(playground, changed.modules.get(playground));
  assert.equal(updated.declarations[0].outputs[1].type, 'number');
  assert.equal(await readFile(playground, 'utf8'), authored);

  const native = await extractPlaygrounds(config, workspace, logger);
  assert.equal(readReference(playground, native.modules.get(playground)), undefined);
});

test('includes Date Range Picker, CDK table bindings, and the standalone mask Forms adapter', async (t) => {
  const workspace = await mkdtemp(join(tmpdir(), 'api-reference-library-'));
  t.after(() => rm(workspace, { recursive: true, force: true }));
  const config = await writeCompilerConfig(workspace);
  const playground = join(workspace, 'playground.ts');
  await writeFile(
    playground,
    `export const playground = {
      apiEntryPoints: [
        '@ngx-daisy/cdk/datepicker',
        '@ngx-daisy/cdk/table',
        '@ngx-daisy/cdk/textarea',
        '@ngx-daisy/cdk/input-mask/forms',
        '@ngx-daisy/cdk/modal',
      ],
      components: [],
      previews: [],
    };`,
  );
  const result = await extractPlaygrounds(config, root, logger, { apiReference: true });
  const [datepicker, table, textarea, mask, modal] = readReference(
    playground,
    result.modules.get(playground),
  );
  const range = datepicker.declarations.find(({ name }) => name === 'DsyDateRangePicker');
  assert.equal(range.inputs.find(({ name }) => name === 'value').type, 'DsyDateRange | null');
  assert.deepEqual(
    range.outputs.map(({ name }) => name),
    ['valueChange', 'monthSelected', 'yearSelected', 'touch'],
  );
  assert.ok(range.methods.some(({ name }) => name === 'open'));

  const dataTable = table.declarations.find(({ name }) => name === 'DsyDataTable');
  const inputNames = dataTable.inputs.map(({ name }) => name);
  for (const input of [
    'trackBy',
    'dataSource',
    'fixedLayout',
    'size',
    'zebra',
    'pinRows',
    'pinCols',
  ]) {
    assert.ok(inputNames.includes(input), input);
  }
  assert.ok(dataTable.methods.some(({ name }) => name === 'renderRows'));
  assert.ok(!dataTable.methods.some(({ name }) => name === 'stickyColumnsUpdated'));
  assert.ok(!dataTable.properties.some(({ name }) => name === 'viewChange'));
  assert.equal(dataTable.inputs.find(({ name }) => name === 'fixedLayout').acceptedType, 'unknown');
  assert.deepEqual(
    dataTable.outputs.map(({ name }) => name),
    ['contentChanged'],
  );
  const sort = table.declarations.find(({ name }) => name === 'DsySort');
  assert.equal(sort.outputs.find(({ name }) => name === 'sortChange').type, 'DsyTableSort');
  const dataSource = table.declarations.find(({ name }) => name === 'DsyTableDataSource');
  assert.ok(dataSource.methods.some(({ name }) => name === 'constructor'));

  const text = textarea.declarations.find(({ name }) => name === 'DsyTextarea');
  assert.ok(text.inputs.some(({ name, type }) => name === 'minRows' && type === 'number'));
  assert.ok(text.inputs.some(({ name, type }) => name === 'maxRows' && type === 'number'));
  assert.ok(mask.declarations.some(({ name }) => name === 'DsyInputMaskValue'));
  const dialogConfig = modal.declarations.find(({ name }) => name === 'DsyDialogConfig');
  assert.ok(dialogConfig.properties.some(({ name, optional }) => name === 'ariaLabel' && optional));
  assert.ok(dialogConfig.properties.some(({ name }) => name === 'data'));
});
