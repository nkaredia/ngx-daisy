const ts = require('typescript');
const {
  createApiReferenceReader,
  explicitApiEntryPoints,
  importedApiEntryPoint,
  resolveEntryPoint,
} = require('./api-reference-extractor.cjs');
const { extractExampleFiles } = require('./example-source-extractor.cjs');
const { basename, relative, resolve, sep } = require('node:path');
const { externalImports, packageName } = require('./preview-dependencies.cjs');

const START = '/**  Generate props during build  */';
const END = '/** End generated props */';

function property(object, name) {
  return object.properties.find(
    (item) => ts.isPropertyAssignment(item) && item.name.getText() === name,
  );
}

function literal(node) {
  if (!node) return { known: true, value: undefined };
  if (node.kind === ts.SyntaxKind.TrueKeyword) return { known: true, value: true };
  if (node.kind === ts.SyntaxKind.FalseKeyword) return { known: true, value: false };
  if (node.kind === ts.SyntaxKind.NullKeyword) return { known: true, value: null };
  if (ts.isStringLiteralLike(node)) return { known: true, value: node.text };
  if (ts.isNumericLiteral(node)) return { known: true, value: Number(node.text) };
  if (ts.isIdentifier(node) && node.text === 'undefined') return { known: true, value: undefined };
  if (
    ts.isPrefixUnaryExpression(node) &&
    node.operator === ts.SyntaxKind.MinusToken &&
    ts.isNumericLiteral(node.operand)
  ) {
    return { known: true, value: -Number(node.operand.text) };
  }
  return { known: false };
}

function resolveClass(checker, reference) {
  let symbol = checker.getSymbolAtLocation(reference);
  if (symbol?.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  const declaration = symbol?.declarations?.find(ts.isClassDeclaration);
  if (!declaration || declaration.getSourceFile().isDeclarationFile) {
    throw new Error(`Cannot resolve source class for ${reference.getText()}.`);
  }
  return declaration;
}

/** Classify resolved value types, not display strings or accepted transform types. */
function actionForType(type) {
  const parts = (type.isUnion() ? type.types : [type]).filter(
    (part) => !(part.flags & (ts.TypeFlags.Null | ts.TypeFlags.Undefined)),
  );
  const booleans = parts.length && parts.every((part) => part.flags & ts.TypeFlags.BooleanLike);
  if (booleans) {
    const options = parts.flatMap((part) =>
      part.flags & ts.TypeFlags.BooleanLiteral ? [part.intrinsicName === 'true'] : [false, true],
    );
    return { kind: 'toggle', options: [...new Set(options)].sort() };
  }
  const literals =
    parts.length &&
    parts.every(
      (part) =>
        part.isStringLiteral() ||
        part.isNumberLiteral() ||
        part.flags & ts.TypeFlags.BooleanLiteral,
    );
  if (literals)
    return {
      kind: 'select',
      options: parts.map((part) =>
        part.flags & ts.TypeFlags.BooleanLiteral ? part.intrinsicName === 'true' : part.value,
      ),
    };
  if (parts.length && parts.every((part) => part.flags & ts.TypeFlags.StringLike))
    return { kind: 'text' };
  if (parts.length && parts.every((part) => part.flags & ts.TypeFlags.NumberLike))
    return { kind: 'number' };
  return { kind: 'unsupported', reason: 'This type requires a specialized action component.' };
}

function extractProps(checker, declaration, resolveInheritedTypes = false) {
  const props = [];
  for (const member of checker.getPropertiesOfType(checker.getTypeAtLocation(declaration))) {
    const node = member.valueDeclaration;
    if (
      !node ||
      !ts.isPropertyDeclaration(node) ||
      !node.initializer ||
      !ts.isCallExpression(node.initializer)
    )
      continue;
    const call = node.initializer;
    const signalType = resolveInheritedTypes
      ? checker.getTypeOfSymbolAtLocation(member, declaration)
      : checker.getTypeAtLocation(call);
    const signalName = signalType.getSymbol()?.getName();
    if (!['InputSignal', 'InputSignalWithTransform', 'ModelSignal'].includes(signalName)) continue;
    // Verify the signal type comes from Angular, not a same-named application type.
    if (
      !signalType
        .getSymbol()
        .declarations?.some((item) =>
          item.getSourceFile().fileName.replaceAll('\\', '/').includes('/@angular/core/'),
        )
    )
      continue;
    const [valueType, writeType] = checker.getTypeArguments(signalType);
    if (!valueType) throw new Error(`Cannot resolve input type for ${member.getName()}.`);
    const required =
      ts.isPropertyAccessExpression(call.expression) && call.expression.name.text === 'required';
    const options = call.arguments[required ? 0 : 1];
    const alias =
      options && ts.isObjectLiteralExpression(options)
        ? literal(property(options, 'alias')?.initializer).value
        : undefined;
    const parts = valueType.isUnion() ? valueType.types : [valueType];
    const values = parts
      .filter((part) => part.isStringLiteral() || part.isNumberLiteral())
      .map((part) => part.value);
    const result = {
      name: alias ?? member.getName(),
      property: member.getName(),
      kind: signalName === 'ModelSignal' ? 'model' : 'input',
      type: checker.typeToString(valueType, node, ts.TypeFormatFlags.NoTruncation),
      required,
      optional: parts.some((part) => part.flags & ts.TypeFlags.Undefined),
      nullable: parts.some((part) => part.flags & ts.TypeFlags.Null),
      action: actionForType(valueType),
    };
    if (writeType)
      result.acceptedType = checker.typeToString(writeType, node, ts.TypeFormatFlags.NoTruncation);
    if (values.length) result.values = values;
    const description = ts.displayPartsToString(member.getDocumentationComment(checker));
    if (description) result.description = description;
    if (!required) {
      const initial = literal(call.arguments[0]);
      result.defaultExpression = call.arguments[0]?.getText() ?? 'undefined';
      if (initial.known && initial.value !== undefined) result.default = initial.value;
    }
    props.push(result);
  }
  return props;
}

async function extractPlaygrounds(
  tsConfig,
  workspaceRoot,
  logger,
  { isolatedPreviews = false, compactHighlighting = false, apiReference = false } = {},
) {
  const configPath = resolve(workspaceRoot, tsConfig);
  const loaded = ts.readConfigFile(configPath, ts.sys.readFile);
  if (loaded.error)
    throw new Error(ts.flattenDiagnosticMessageText(loaded.error.messageText, '\n'));
  const config = ts.parseJsonConfigFileContent(
    loaded.config,
    ts.sys,
    resolve(configPath, '..'),
    undefined,
    configPath,
  );
  if (config.errors.length)
    throw new Error(
      config.errors
        .map((error) => ts.flattenDiagnosticMessageText(error.messageText, '\n'))
        .join('\n'),
    );
  const paths = config.fileNames.filter((path) => basename(path) === 'playground.ts');
  if (!paths.length)
    return { modules: new Map(), previewApps: new Map(), watchFiles: [configPath] };
  // Resolve this workspace's library references to authored source, not stale dist declarations.
  const options = {
    ...config.options,
    strictNullChecks: true,
    paths: {
      ...config.options.paths,
      '@ngx-daisy/core': [resolve(workspaceRoot, 'projects/ngx-daisy-core/src/public-api.ts')],
      '@ngx-daisy/core/*': [resolve(workspaceRoot, 'projects/ngx-daisy-core/*/public-api.ts')],
      '@ngx-daisy/native': [resolve(workspaceRoot, 'projects/ngx-daisy-native/src/public-api.ts')],
      '@ngx-daisy/native/*': [resolve(workspaceRoot, 'projects/ngx-daisy-native/*/public-api.ts')],
      '@ngx-daisy/cdk': [resolve(workspaceRoot, 'projects/ngx-daisy/src/public-api.ts')],
      '@ngx-daisy/cdk/*': [resolve(workspaceRoot, 'projects/ngx-daisy/*/public-api.ts')],
    },
  };
  const entryPointRoots = apiReference
    ? paths.flatMap((file) => {
        const source = ts.createSourceFile(
          file,
          ts.sys.readFile(file),
          ts.ScriptTarget.Latest,
          true,
        );
        const object = playgroundObject(source);
        return explicitApiEntryPoints(object).map((entryPoint) =>
          resolveEntryPoint(workspaceRoot, entryPoint),
        );
      })
    : [];
  const program = ts.createProgram([...paths, ...new Set(entryPointRoots)], options);
  const checker = program.getTypeChecker();
  const apiReader = apiReference && createApiReferenceReader(program, workspaceRoot, extractProps);
  const transformed = new Map();
  const previewApps = new Map();
  const watchFiles = new Set([
    configPath,
    ...program.getSourceFiles().map((file) => resolve(file.fileName)),
  ]);
  for (const path of paths) {
    const source = program.getSourceFile(path);
    const object = playgroundObject(source);
    const components = property(object, 'components')?.initializer;
    if (!components || !ts.isArrayLiteralExpression(components))
      throw new Error(`${path}: expected playground.components array.`);
    const edits = [];
    let inferredEntryPoint;
    for (const entry of components.elements) {
      if (!ts.isObjectLiteralExpression(entry))
        throw new Error(`${path}: component entries must be object literals.`);
      const reference = property(entry, 'class')?.initializer;
      if (!reference) throw new Error(`${path}: component entry is missing class.`);
      if (apiReader) inferredEntryPoint ??= importedApiEntryPoint(checker, reference);
      const declaration = resolveClass(checker, reference);
      const props = extractProps(checker, declaration);
      const entryText = source.text.slice(entry.getStart(source), entry.getEnd());
      const marker = /\/\*\*\s*Generate props during build\s*\*\//.exec(entryText);
      if (!marker)
        throw new Error(
          `${path}: ${reference.getText()} is missing the generated props placeholder.`,
        );
      const start = entry.getStart(source) + marker.index;
      const afterMarker = start + marker[0].length;
      const endMarker = source.text.indexOf(END, afterMarker);
      const end =
        endMarker >= 0 && endMarker < entry.getEnd() ? endMarker + END.length : afterMarker;
      if (property(entry, 'props') && end === afterMarker)
        throw new Error(`${path}: props already exists outside a generated region.`);
      const prefix = source.text.slice(entry.getStart(source), start);
      const separator = `${prefix.trimEnd().endsWith(',') ? '' : ','}${/\n[ \t]*$/.test(prefix) ? '' : '\n'}`;
      edits.push({
        start,
        end,
        text: `${separator}${START}\nname: ${JSON.stringify(declaration.name.text)},\nprops: ${JSON.stringify(props, null, 2)},\n${END}`,
      });
    }
    const generated = [];
    if (apiReader) {
      if (property(object, 'apiReference'))
        throw new Error(`${path}: apiReference is generated in memory; do not author it.`);
      const configured = explicitApiEntryPoints(object);
      const entryPoints = configured.length
        ? configured
        : inferredEntryPoint
          ? [inferredEntryPoint]
          : [];
      if (entryPoints.length) {
        const references = [...new Set(entryPoints)].map(apiReader);
        generated.push(`apiReference: ${JSON.stringify(references)}`);
      }
    }
    const previewReferences = [];
    const previews = property(object, 'previews')?.initializer;
    if (previews) {
      if (!ts.isArrayLiteralExpression(previews))
        throw new Error(`${path}: previews must be a static array.`);
      previewReferences.push(...previews.elements);
    }
    const inlinePreviews = property(object, 'inlinePreviews')?.initializer;
    if (inlinePreviews) {
      if (!ts.isArrayLiteralExpression(inlinePreviews))
        throw new Error(`${path}: inlinePreviews must be a static array.`);
      for (const entry of inlinePreviews.elements) {
        const reference =
          ts.isObjectLiteralExpression(entry) && property(entry, 'component')?.initializer;
        if (!reference)
          throw new Error(`${path}: inline preview must contain a component reference.`);
        previewReferences.push(reference);
      }
    }
    if (previewReferences.length) {
      if (property(object, 'exampleSources'))
        throw new Error(`${path}: exampleSources is generated in memory; do not author it.`);
      const seen = new Set();
      const sources = [];
      for (const reference of previewReferences) {
        const declaration = resolveClass(checker, reference);
        const identity = `${declaration.getSourceFile().fileName}:${declaration.pos}`;
        if (seen.has(identity)) continue;
        seen.add(identity);
        const files = await extractExampleFiles(
          checker,
          declaration,
          watchFiles,
          compactHighlighting,
        );
        let app = '';
        if (isolatedPreviews && previews?.elements.includes(reference)) {
          const sourceFile = declaration.getSourceFile();
          const path = relative(workspaceRoot, sourceFile.fileName).split(sep).join('/');
          const name = declaration.name.text;
          const id = `${path}#${name}`;
          const packages = externalImports(sourceFile.text).map(packageName);
          previewApps.set(id, { path, name });
          app = `, app: ${JSON.stringify({ id, packages: [...new Set(packages)].sort() })}`;
        }
        sources.push(
          `{ component: ${reference.getText(source)}, files: ${JSON.stringify(files)}${app} }`,
        );
      }
      generated.push(`exampleSources: [${sources.join(',')}]`);
    }
    if (generated.length) {
      const position = object.getEnd() - 1;
      const separator = object.properties.length && !object.properties.hasTrailingComma ? ',' : '';
      edits.push({
        start: position,
        end: position,
        text: `${separator}\n${generated.join(',\n')},\n`,
      });
    }
    let output = source.text;
    for (const edit of edits.sort((a, b) => b.start - a.start))
      output = output.slice(0, edit.start) + edit.text + output.slice(edit.end);
    const prettier = await import('prettier');
    const formatting = await prettier.resolveConfig(path);
    output = await prettier.format(output, { ...formatting, filepath: path });
    transformed.set(resolve(path), output);
  }
  logger.info(`[ngx-daisy-playground] prepared ${paths.length} playground module(s) in memory.`);
  return { modules: transformed, previewApps, watchFiles: [...watchFiles] };
}

function playgroundObject(source) {
  const variable = source.statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => statement.declarationList.declarations)
    .find((item) => item.name.getText(source) === 'playground');
  if (!variable?.initializer || !ts.isObjectLiteralExpression(variable.initializer))
    throw new Error(`${source.fileName}: expected a playground object.`);
  return variable.initializer;
}

module.exports = { extractPlaygrounds, extractProps, actionForType };
