const ts = require('typescript');
const { resolve } = require('node:path');

const packagePrefix = '@ngx-daisy/cdk/';
const formatFlags =
  ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;
const outputSignals = new Set(['OutputEmitterRef', 'OutputRef', 'EventEmitter']);
const inputSignals = new Set(['InputSignal', 'InputSignalWithTransform', 'ModelSignal']);
const lifecycle = new Set([
  'ngOnChanges',
  'ngOnInit',
  'ngDoCheck',
  'ngAfterContentInit',
  'ngAfterContentChecked',
  'ngAfterViewInit',
  'ngAfterViewChecked',
  'ngOnDestroy',
]);

function memberName(node) {
  return node &&
    (ts.isIdentifier(node) || ts.isStringLiteralLike(node) || ts.isNumericLiteral(node))
    ? node.text
    : undefined;
}

function field(object, name) {
  return object?.properties.find(
    (member) => ts.isPropertyAssignment(member) && memberName(member.name) === name,
  )?.initializer;
}

function described(checker, symbol) {
  const description = symbol && ts.displayPartsToString(symbol.getDocumentationComment(checker));
  return description ? { description } : {};
}

function publicName(name) {
  return !name.startsWith('_') && !name.startsWith('ɵ') && !lifecycle.has(name);
}

function isVisible(symbol) {
  if (
    !publicName(symbol.getName()) ||
    symbol.getJsDocTags().some((tag) => tag.name === 'internal' || tag.name === 'docs-private')
  )
    return false;
  const node = symbol.valueDeclaration ?? symbol.declarations?.[0];
  const flags = node ? ts.getCombinedModifierFlags(node) : 0;
  return !(flags & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected));
}

function aliased(checker, symbol) {
  return symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
}

function readAngularDecorator(checker, declaration) {
  for (const decorator of ts.getDecorators(declaration) ?? []) {
    const call = decorator.expression;
    if (!ts.isCallExpression(call)) continue;
    const symbol = aliased(checker, checker.getSymbolAtLocation(call.expression));
    if (!['Component', 'Directive'].includes(symbol?.getName())) continue;
    if (!symbol.declarations?.some((node) => usesAngularCore(node.getSourceFile()))) continue;
    const object = call.arguments[0];
    if (object && ts.isObjectLiteralExpression(object)) {
      return {
        kind: symbol.getName().toLowerCase(),
        object,
        selector: memberName(field(object, 'selector')),
      };
    }
  }
  const compiled = declaration.members.find((member) => {
    const name = memberName(member.name);
    return name === 'ɵcmp' || name === 'ɵdir';
  });
  if (!compiled?.type || !ts.isTypeReferenceNode(compiled.type)) return undefined;
  const compiledArguments = compiled.type.typeArguments;
  const selector = compiledArguments?.[1];
  return {
    kind: memberName(compiled.name) === 'ɵcmp' ? 'component' : 'directive',
    selector: selector && ts.isLiteralTypeNode(selector) ? memberName(selector.literal) : undefined,
    compiledInputs: compiledArguments?.[3],
    compiledOutputs: compiledArguments?.[4],
  };
}

function usesAngularCore(source) {
  return source.fileName.replaceAll('\\', '/').includes('/@angular/core/');
}

function classHierarchy(type) {
  return [
    ...(type.getBaseTypes() ?? []).flatMap(classHierarchy),
    ...(type.getSymbol()?.declarations?.filter(ts.isClassDeclaration) ?? []),
  ];
}

function signalName(type) {
  const symbol = type.getSymbol();
  return symbol?.declarations?.some((node) => usesAngularCore(node.getSourceFile()))
    ? symbol.getName()
    : undefined;
}

function documentedType(text) {
  // The checker qualifies inferred inherited generics through source files. Show
  // the named types so a reference works outside this repository.
  return text?.replace(/\bimport\(["'](?:\.{1,2}[/\\]|[/\\]|[A-Za-z]:[/\\])[^"']+["']\)\./g, '');
}

function textType(checker, type, location) {
  return type ? documentedType(checker.typeToString(type, location, formatFlags)) : 'unknown';
}

function formatSignatures(checker, signatures, declaration) {
  return signatures.map((signature) =>
    documentedType(checker.signatureToString(signature, declaration, formatFlags)),
  );
}

function splitBinding(binding) {
  const [property, name = property] = binding.split(':').map((part) => part.trim());
  return { property, name };
}

function classBindings(checker, metadata, kind) {
  const compiled = kind === 'inputs' ? metadata.compiledInputs : metadata.compiledOutputs;
  if (compiled && ts.isTypeLiteralNode(compiled)) {
    return compiled.members.flatMap((member) => {
      if (!ts.isPropertySignature(member) || !member.type) return [];
      const property = memberName(member.name);
      if (!property) return [];
      if (ts.isLiteralTypeNode(member.type)) {
        const name = memberName(member.type.literal);
        return name ? [{ property, name }] : [];
      }
      if (!ts.isTypeLiteralNode(member.type)) return [];
      const settings = new Map(
        member.type.members.map(({ name, type }) => [
          memberName(name),
          type && ts.isLiteralTypeNode(type) ? type.literal : undefined,
        ]),
      );
      return [
        {
          property,
          name: memberName(settings.get('alias')) ?? property,
          required: settings.get('required')?.kind === ts.SyntaxKind.TrueKeyword,
        },
      ];
    });
  }
  const bindings = field(metadata.object, kind);
  if (!bindings || !ts.isArrayLiteralExpression(bindings)) return [];
  return bindings.elements.flatMap((binding) => {
    if (ts.isStringLiteralLike(binding)) return [splitBinding(binding.text)];
    if (!ts.isObjectLiteralExpression(binding)) return [];
    const property = memberName(field(binding, 'name'));
    if (!property) return [];
    const transform = field(binding, 'transform');
    const signature = transform && checker.getTypeAtLocation(transform).getCallSignatures()[0];
    const parameter = signature?.getParameters()[0];
    return [
      {
        property,
        name: memberName(field(binding, 'alias')) ?? property,
        required: field(binding, 'required')?.kind === ts.SyntaxKind.TrueKeyword,
        acceptedType: parameter
          ? textType(checker, checker.getTypeOfSymbolAtLocation(parameter, transform), transform)
          : undefined,
      },
    ];
  });
}

function createClassReader(checker, extractProps) {
  const cached = new Map();

  function readBindings(declaration) {
    const cachedBindings = cached.get(declaration);
    if (cachedBindings) return cachedBindings;
    const type = checker.getTypeAtLocation(declaration);
    const members = Object.fromEntries(
      type
        .getProperties()
        .filter(isVisible)
        .map((member) => [member.getName(), member]),
    );
    const inputs = new Map();
    const outputs = new Map();
    cached.set(declaration, { inputs, outputs });
    const inputsByMember = new Map();
    const outputsByMember = new Map();
    for (const { action, ...input } of extractProps(checker, declaration, true)) {
      if (members[input.property]) {
        inputsByMember.set(input.property, {
          ...input,
          type: documentedType(input.type),
          acceptedType: documentedType(input.acceptedType),
        });
      }
    }
    for (const [property, member] of Object.entries(members)) {
      const node = member.valueDeclaration;
      if (!node || !ts.isPropertyDeclaration(node) || node.getSourceFile().isDeclarationFile)
        continue;
      const initializer = node.initializer;
      if (!initializer || !ts.isCallExpression(initializer)) continue;
      const valueType = checker.getTypeOfSymbolAtLocation(member, declaration);
      const payload =
        outputSignals.has(signalName(valueType)) && checker.getTypeArguments(valueType)[0];
      if (!payload) continue;
      const options = initializer.arguments.at(-1);
      const alias =
        options && ts.isObjectLiteralExpression(options)
          ? memberName(field(options, 'alias'))
          : undefined;
      outputsByMember.set(property, {
        name: alias ?? property,
        property,
        type: textType(checker, payload, declaration),
        ...described(checker, member),
      });
    }

    for (const ancestor of classHierarchy(type)) {
      const metadata = readAngularDecorator(checker, ancestor);
      if (!metadata) continue;
      for (const input of classBindings(checker, metadata, 'inputs')) {
        const member = members[input.property];
        if (!member) continue;
        const existing = inputsByMember.get(input.property);
        const memberType = checker.getTypeOfSymbolAtLocation(member, declaration);
        const signal = signalName(memberType);
        const [readType, writeType] = inputSignals.has(signal)
          ? checker.getTypeArguments(memberType)
          : [];
        const compiledTransform =
          metadata.compiledInputs &&
          ancestor.members.find(
            (node) => memberName(node.name) === 'ngAcceptInputType_' + input.property,
          );
        const acceptedType =
          writeType ?? (compiledTransform && checker.getTypeAtLocation(compiledTransform));
        const valueType = readType ?? memberType;
        const unionParts = valueType.isUnion() ? valueType.types : [valueType];
        inputsByMember.set(input.property, {
          kind: signal === 'ModelSignal' ? 'model' : 'input',
          type: textType(checker, valueType, declaration),
          required: false,
          optional: unionParts.some((part) => part.flags & ts.TypeFlags.Undefined),
          nullable: unionParts.some((part) => part.flags & ts.TypeFlags.Null),
          ...(acceptedType && { acceptedType: textType(checker, acceptedType, declaration) }),
          ...described(checker, member),
          ...existing,
          ...input,
        });
      }
      for (const output of classBindings(checker, metadata, 'outputs')) {
        const member = members[output.property];
        if (!member) continue;
        const valueType = checker.getTypeOfSymbolAtLocation(member, declaration);
        const signal = signalName(valueType);
        const payload =
          outputSignals.has(signal) || signal === 'ModelSignal'
            ? checker.getTypeArguments(valueType)[0]
            : undefined;
        outputsByMember.set(output.property, {
          ...output,
          type: textType(checker, payload, declaration),
          ...described(checker, member),
        });
      }
      const hostDirectives = field(metadata.object, 'hostDirectives');
      if (!hostDirectives || !ts.isArrayLiteralExpression(hostDirectives)) continue;
      for (const host of hostDirectives.elements) {
        if (!ts.isObjectLiteralExpression(host)) continue;
        const directive = field(host, 'directive');
        const symbol = directive && aliased(checker, checker.getSymbolAtLocation(directive));
        const hostClass = symbol?.declarations?.find(ts.isClassDeclaration);
        if (!hostClass) continue;
        const hostBindings = readBindings(hostClass);
        for (const [kind, target] of [
          ['inputs', inputs],
          ['outputs', outputs],
        ]) {
          const exposed = field(host, kind);
          if (!exposed || !ts.isArrayLiteralExpression(exposed)) continue;
          for (const binding of exposed.elements.filter(ts.isStringLiteralLike)) {
            const { property, name } = splitBinding(binding.text);
            const original = hostBindings[kind].get(property);
            if (original) target.set(name, { ...original, name });
          }
        }
      }
    }

    for (const input of inputsByMember.values()) {
      inputs.set(input.name, input);
      if (input.kind === 'model') {
        const name = input.name + 'Change';
        outputs.set(name, { name, property: input.property, type: input.type });
      }
    }
    for (const output of outputsByMember.values()) outputs.set(output.name, output);
    return { inputs, outputs };
  }

  return readBindings;
}

function publicMembers(checker, type, declaration, bindings) {
  const methods = [];
  const properties = [];
  for (const member of type.getProperties().filter(isVisible)) {
    const name = member.getName();
    if (bindings.has(name)) continue;
    const node = member.valueDeclaration ?? member.declarations?.[0];
    if (!node) continue;
    const valueType = checker.getTypeOfSymbolAtLocation(member, declaration);
    if (ts.isMethodDeclaration(node) || ts.isMethodSignature(node)) {
      methods.push({
        name,
        signatures: formatSignatures(checker, valueType.getCallSignatures(), declaration),
        ...described(checker, member),
      });
    } else if (
      ts.isPropertyDeclaration(node) ||
      ts.isPropertySignature(node) ||
      ts.isAccessor(node)
    ) {
      properties.push({
        name,
        type: textType(checker, valueType, declaration),
        ...(member.flags & ts.SymbolFlags.Optional && { optional: true }),
        readonly:
          Boolean(ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Readonly) ||
          (ts.isGetAccessorDeclaration(node) &&
            !member.declarations?.some(ts.isSetAccessorDeclaration)),
        ...described(checker, member),
      });
    }
  }
  return { methods, properties };
}

function readExport(checker, exported, readBindings) {
  const symbol = aliased(checker, exported);
  const name = exported.getName();
  if (!publicName(name) || !isVisible(symbol)) return undefined;
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  if (!declaration) return undefined;
  const entry = {
    name,
    ...described(checker, symbol),
    inputs: [],
    outputs: [],
    methods: [],
    properties: [],
  };
  const type = checker.getTypeAtLocation(declaration);
  if (ts.isClassDeclaration(declaration)) {
    const angular = readAngularDecorator(checker, declaration);
    const { inputs, outputs } = readBindings(declaration);
    const bound = new Set(
      [...inputs.values(), ...outputs.values()].map(({ property }) => property),
    );
    const members = publicMembers(checker, type, declaration, bound);
    const constructor = !angular && declaration.members.find(ts.isConstructorDeclaration);
    const restricted = ts.ModifierFlags.Private | ts.ModifierFlags.Protected;
    if (constructor && !(ts.getCombinedModifierFlags(constructor) & restricted)) {
      const constructors = checker
        .getTypeOfSymbolAtLocation(symbol, declaration)
        .getConstructSignatures();
      members.methods.unshift({
        name: 'constructor',
        signatures: formatSignatures(checker, constructors, declaration),
      });
    }
    return {
      ...entry,
      ...members,
      kind: angular?.kind ?? 'class',
      selector: angular?.selector,
      inputs: [...inputs.values()],
      outputs: [...outputs.values()],
    };
  }
  if (ts.isFunctionDeclaration(declaration)) {
    return {
      ...entry,
      kind: 'function',
      signatures: formatSignatures(checker, type.getCallSignatures(), declaration),
    };
  }
  if (ts.isTypeAliasDeclaration(declaration)) {
    const objectIntersection =
      type.isIntersection() &&
      type.types.every((part) => part.flags & (ts.TypeFlags.Object | ts.TypeFlags.Conditional));
    const members =
      ts.isTypeLiteralNode(declaration.type) || objectIntersection
        ? publicMembers(checker, type, declaration, new Set())
        : undefined;
    return {
      ...entry,
      ...members,
      kind: 'type',
      signatures: [
        name +
          (declaration.typeParameters?.length
            ? '<' +
              declaration.typeParameters.map((parameter) => parameter.getText()).join(', ') +
              '>'
            : '') +
          ' = ' +
          declaration.type.getText(),
      ],
    };
  }
  if (ts.isInterfaceDeclaration(declaration)) {
    return { ...entry, kind: 'type', ...publicMembers(checker, type, declaration, new Set()) };
  }
  if (ts.isVariableDeclaration(declaration) || ts.isEnumDeclaration(declaration)) {
    return {
      ...entry,
      kind: 'constant',
      signatures: [name + ': ' + textType(checker, type, declaration)],
    };
  }
  return undefined;
}

function resolveEntryPoint(workspaceRoot, entryPoint) {
  if (!/^@ngx-daisy\/cdk\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(entryPoint))
    throw new Error(`Invalid CDK API entry point ${entryPoint}.`);
  return resolve(
    workspaceRoot,
    'projects/ngx-daisy',
    entryPoint.slice(packagePrefix.length),
    'public-api.ts',
  );
}

function explicitApiEntryPoints(object) {
  const entries = field(object, 'apiEntryPoints');
  if (!entries) return [];
  if (
    !ts.isArrayLiteralExpression(entries) ||
    entries.elements.some((node) => !ts.isStringLiteralLike(node))
  )
    throw new Error(
      `${object.getSourceFile().fileName}: apiEntryPoints must be a static array of package names.`,
    );
  return entries.elements.map((node) => node.text);
}

function importedApiEntryPoint(checker, reference) {
  const symbol = checker.getSymbolAtLocation(reference);
  let node = symbol?.declarations?.[0];
  while (node && !ts.isImportDeclaration(node)) node = node.parent;
  const imported = node && memberName(node.moduleSpecifier);
  return imported?.startsWith(packagePrefix) ? imported : undefined;
}

function createApiReferenceReader(program, workspaceRoot, extractProps) {
  const checker = program.getTypeChecker();
  const readBindings = createClassReader(checker, extractProps);
  const references = new Map();
  return (entryPoint) => {
    const existing = references.get(entryPoint);
    if (existing) return existing;
    const source = program.getSourceFile(resolveEntryPoint(workspaceRoot, entryPoint));
    const module = source && checker.getSymbolAtLocation(source);
    if (!module) throw new Error(`Cannot resolve public API for ${entryPoint}.`);
    const reference = {
      entryPoint,
      declarations: checker
        .getExportsOfModule(module)
        .map((exported) => readExport(checker, exported, readBindings))
        .filter(Boolean),
    };
    references.set(entryPoint, reference);
    return reference;
  };
}

module.exports = {
  createApiReferenceReader,
  explicitApiEntryPoints,
  importedApiEntryPoint,
  resolveEntryPoint,
};
