import type {
  Playground as PortablePlayground,
  PlaygroundProperty,
} from '@ngx-daisy/core/playground';

export type * from '@ngx-daisy/core/playground';

export interface Playground extends PortablePlayground {
  /** Override the entry point inferred from the first playground component. */
  readonly apiEntryPoints?: readonly string[];
  /** Public API metadata injected by the web showcase builder in memory. */
  readonly apiReference?: readonly ApiReferenceEntryPoint[];
}

export interface ApiReferenceEntryPoint {
  readonly entryPoint: string;
  readonly declarations: readonly ApiReferenceDeclaration[];
}

export interface ApiReferenceDeclaration {
  readonly name: string;
  readonly kind: 'component' | 'directive' | 'class' | 'function' | 'type' | 'constant';
  readonly selector?: string;
  readonly description?: string;
  readonly signatures?: readonly string[];
  readonly inputs: readonly ApiReferenceInput[];
  readonly outputs: readonly ApiReferenceOutput[];
  readonly methods: readonly ApiReferenceMethod[];
  readonly properties: readonly ApiReferenceProperty[];
}

export type ApiReferenceInput = Omit<PlaygroundProperty, 'action'>;

export interface ApiReferenceOutput {
  readonly name: string;
  readonly property: string;
  readonly type: string;
  readonly description?: string;
}

export interface ApiReferenceMethod {
  readonly name: string;
  readonly signatures: readonly string[];
  readonly description?: string;
}

export interface ApiReferenceProperty {
  readonly name: string;
  readonly type: string;
  readonly optional?: boolean;
  readonly readonly?: boolean;
  readonly description?: string;
}
