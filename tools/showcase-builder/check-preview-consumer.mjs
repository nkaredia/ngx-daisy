import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performCompilation, readConfiguration } from '@angular/compiler-cli';
import { build } from 'esbuild';
import ts from 'typescript';
import dependencies from './preview-dependencies.cjs';
import { readDocumentationExamples } from './documentation-examples.mjs';

const { externalImports, packageName } = dependencies;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const app = join(root, 'projects/showcase/src/app');
const workspace = await mkdtemp(join(tmpdir(), 'ngx-daisy-preview-consumer-'));
const modules = join(workspace, 'node_modules');
const installed = new Set();
const imports = new Set();
const packages = new Set(['@angular/platform-browser', 'daisyui', 'tailwindcss']);
const externalMaskLibrary = /^(?:libphonenumber-js|imask|@maskito\/)/;

async function installBuiltPackage(folder) {
  const output = join(root, 'dist', folder);
  const manifest = JSON.parse(await readFile(join(output, 'package.json'), 'utf8'));
  const target = join(modules, manifest.name);
  await mkdir(dirname(target), { recursive: true });
  await cp(output, target, { recursive: true });
  installed.add(manifest.name);
  const declared = new Set([
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.peerDependencies ?? {}),
  ]);
  assert(![...declared].some((name) => externalMaskLibrary.test(name)));
  for (const name of declared) packages.add(name);
  for (const [directory, extension] of [
    ['fesm2022', '.mjs'],
    ['types', '.d.ts'],
  ]) {
    for (const file of await readdir(join(target, directory), { recursive: true })) {
      if (!file.endsWith(extension)) continue;
      for (const specifier of externalImports(
        await readFile(join(target, directory, file), 'utf8'),
      )) {
        const name = packageName(specifier);
        if (name !== manifest.name && !declared.has(name)) {
          throw new Error(
            `${manifest.name}/${file} imports ${specifier} without declaring ${name}.`,
          );
        }
        if (extension === '.mjs') imports.add(specifier);
      }
    }
  }
}

try {
  await installBuiltPackage('ngx-daisy');
  await installBuiltPackage('ngx-daisy-core');
  const examples = [];
  for (const directory of await readdir(app, { withFileTypes: true })) {
    if (!directory.isDirectory() || !directory.name.endsWith('-demo')) continue;
    const source = join(app, directory.name, 'example');
    const files = await readdir(source).catch((error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });
    if (!files.length) continue;
    const destination = join(workspace, 'src', directory.name, 'example');
    await mkdir(dirname(destination), { recursive: true });
    await cp(source, destination, { recursive: true });
    for (const file of files.filter((file) => file.endsWith('.ts'))) {
      const path = join(destination, file);
      examples.push(path);
      for (const specifier of externalImports(await readFile(path, 'utf8'))) {
        imports.add(specifier);
        packages.add(packageName(specifier));
      }
    }
  }
  if (!examples.length) throw new Error('No showcase examples found.');
  const snippets = await readDocumentationExamples(app);
  const docs = join(workspace, 'docs');
  await mkdir(docs);
  for (const { name, content } of snippets) {
    await writeFile(join(docs, name), content);
    for (const specifier of externalImports(content)) {
      imports.add(specifier);
      packages.add(packageName(specifier));
    }
  }
  // The consumer is outside the workspace and sees only these explicitly installed packages.
  for (const name of packages) {
    if (installed.has(name)) continue;
    const source = join(root, 'node_modules', name);
    const target = join(modules, name);
    await mkdir(dirname(target), { recursive: true });
    if (process.platform === 'win32') {
      // Directory links can require privileges that the developer or CI user lacks.
      await cp(source, target, { recursive: true, dereference: true });
    } else {
      await symlink(source, target, 'dir');
    }
  }
  await writeFile(
    join(workspace, 'package.json'),
    JSON.stringify({ name: 'ngx-daisy-preview-consumer', private: true, type: 'module' }),
  );
  const configPath = join(workspace, 'tsconfig.json');
  await writeFile(
    configPath,
    JSON.stringify({
      compilerOptions: {
        module: 'preserve',
        target: 'ES2022',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        preserveSymlinks: true,
        types: [],
      },
      angularCompilerOptions: { strictTemplates: true },
      files: [...examples, ...snippets.map(({ name }) => join(docs, name))],
    }),
  );
  const config = readConfiguration(configPath);
  const result = performCompilation({ rootNames: config.rootNames, options: config.options });
  const errors = [...config.errors, ...result.diagnostics].filter(
    (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
  );
  if (errors.length) {
    throw new Error(
      ts.formatDiagnosticsWithColorAndContext(errors, {
        getCurrentDirectory: () => workspace,
        getCanonicalFileName: (name) => name,
        getNewLine: () => '\n',
      }),
    );
  }
  // Validate browser exports separately from TypeScript's declaration exports.
  for (const name of ['@ngx-daisy/cdk', '@ngx-daisy/core']) {
    const manifest = JSON.parse(await readFile(join(modules, name, 'package.json'), 'utf8'));
    for (const [key, target] of Object.entries(manifest.exports)) {
      if (target.default?.endsWith('.mjs')) imports.add(name + key.slice(1));
    }
  }
  const entries = [...imports].map((specifier, index) => ({
    specifier,
    name: `package${index}`,
  }));
  await build({
    absWorkingDir: workspace,
    bundle: true,
    write: false,
    platform: 'browser',
    format: 'esm',
    preserveSymlinks: true,
    stdin: {
      contents: [
        ...entries.map(
          ({ name, specifier }) => `import * as ${name} from ${JSON.stringify(specifier)};`,
        ),
        `export { ${entries.map(({ name }) => name).join(', ')} };`,
      ].join('\n'),
      resolveDir: workspace,
    },
  });

  const maskFormatters = [
    { name: 'number', factory: 'numberMask', options: { locale: 'en-IN' } },
    { name: 'currency', factory: 'currencyMask', options: { locale: 'de-DE', currency: 'EUR' } },
    { name: 'percentage', factory: 'percentageMask', options: { locale: 'fr-FR' } },
    { name: 'uuid', factory: 'uuidMask' },
    { name: 'mac-address', factory: 'macAddressMask' },
    { name: 'hex-color', factory: 'hexColorMask' },
    { name: 'ipv4', factory: 'ipv4Mask' },
    { name: 'uk-postcode', factory: 'ukPostcodeMask' },
    { name: 'phone', factory: 'phoneMask', options: { country: 'GB' } },
    { name: 'postal-code', factory: 'postalCodeMask', options: { country: 'CA' } },
    { name: 'iban', factory: 'ibanMask' },
    { name: 'card-number', factory: 'cardNumberMask' },
    { name: 'date', factory: 'dateMask' },
    {
      name: 'dynamic',
      factory: 'dynamicMask',
      args: '() => ({ format: (text) => ({ text, positions: [] }) })',
    },
    { name: 'predicate', factory: 'predicateMask', args: '/[A-Z]{0,4}/' },
  ];
  const cdk = JSON.parse(await readFile(join(modules, '@ngx-daisy/cdk/package.json'), 'utf8'));
  const core = JSON.parse(await readFile(join(modules, '@ngx-daisy/core/package.json'), 'utf8'));
  const patternConsumer = {
    name: 'pattern',
    factory: 'patternMask',
    options: { pattern: 'AA-##[-##]' },
  };
  const maskConsumers = [
    ...maskFormatters,
    patternConsumer,
    { name: 'presets', factory: 'formatDsyInputMask', args: "'2025550123', 'phone-us'" },
    ...[
      patternConsumer,
      ...maskFormatters.filter(({ name }) => name === 'number' || name === 'date'),
    ].map((consumer) => ({ ...consumer, formValues: true })),
  ];
  const maskEngines = [
    { name: 'numeric', usedBy: ['number', 'currency', 'percentage'] },
    { name: 'pattern', usedBy: ['uuid', 'mac-address', 'hex-color', 'pattern', 'date'] },
    { name: 'presets', usedBy: ['presets'] },
  ];
  const formValuesEntry = cdk.exports['./input-mask/forms'].default.slice(1);
  for (const { name, factory, options, args, formValues } of maskConsumers) {
    const result = await build({
      absWorkingDir: workspace,
      bundle: true,
      write: false,
      platform: 'browser',
      format: 'esm',
      target: 'es2022',
      preserveSymlinks: true,
      minify: true,
      treeShaking: true,
      metafile: true,
      stdin: {
        contents: `import { DsyInput } from '@ngx-daisy/cdk/input';
          import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
          import { ${factory} } from '@ngx-daisy/cdk/input-mask/${name}';
          ${formValues ? "import { DsyInputMaskValue } from '@ngx-daisy/cdk/input-mask/forms';" : ''}
          export const directives = [DsyInput, DsyInputMask${formValues ? ', DsyInputMaskValue' : ''}];
          export const mask = ${factory}(${args ?? (options ? JSON.stringify(options) : '')});`,
        resolveDir: workspace,
      },
    });
    const contributed = Object.values(result.metafile.outputs).flatMap((output) =>
      Object.entries(output.inputs).filter(([, input]) => input.bytesInOutput > 0),
    );
    assert.equal(
      contributed.some(([path]) => path.endsWith(`/@ngx-daisy/cdk${formValuesEntry}`)),
      Boolean(formValues),
      `${name} consumer should only include the form value adapter when imported`,
    );
    const includesFormatter = (formatter) =>
      [core, cdk].some((manifest) => {
        const entry = manifest.exports[`./input-mask/${formatter}`]?.default?.slice(1);
        return entry && contributed.some(([path]) => path.endsWith(`/${manifest.name}${entry}`));
      });
    for (const formatter of maskFormatters) {
      assert.equal(
        includesFormatter(formatter.name),
        name === formatter.name || (name === 'postal-code' && formatter.name === 'uk-postcode'),
        `${name} consumer includes ${formatter.name}`,
      );
    }
    for (const engine of maskEngines) {
      assert.equal(
        includesFormatter(engine.name),
        engine.usedBy.includes(name),
        `${name} consumer includes ${engine.name}`,
      );
    }
    assert(
      !contributed.some(([path]) => externalMaskLibrary.test(path.split('node_modules/').at(-1))),
      `${name} consumer includes an external masking package`,
    );
    process.stdout.write(
      `Optimized ${name}${formValues ? ' with form values' : ''} consumer excludes unrelated mask code and data.\n`,
    );
  }
  process.stdout.write(
    `Verified ${examples.length} playground examples and ${snippets.length} documentation examples in an independent Angular consumer.\n`,
  );
} finally {
  await rm(workspace, { recursive: true, force: true });
}
