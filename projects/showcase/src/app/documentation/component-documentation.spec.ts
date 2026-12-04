import { TestBed } from '@angular/core/testing';
import type { Playground } from '../playground/playground.types';
import { ComponentDocumentation } from './component-documentation';
import type { ComponentDocumentationContent } from './component-documentation.types';

const content: ComponentDocumentationContent = {
  id: 'example',
  entryPoint: '@ngx-daisy/cdk/example',
  summary: 'Example control.',
  usage: ['Use a clear label.'],
  angular: ['Bind application state.'],
  styling: ['Inherit theme tokens.'],
  accessibility: ['Preserve focus visibility.'],
  apiNotes: [{ name: 'Selection', description: 'An authored behavior note.' }],
  files: [],
};

const playground: Playground = {
  components: [],
  previews: [],
  apiReference: [
    {
      entryPoint: content.entryPoint,
      declarations: [
        {
          name: 'ExampleControl',
          kind: 'component',
          selector: 'dsy-example',
          inputs: [
            {
              name: 'aria-label',
              property: 'label',
              kind: 'input',
              type: 'string',
              required: true,
              optional: false,
              nullable: false,
            },
            {
              name: 'opened',
              property: 'opened',
              kind: 'model',
              type: 'boolean',
              required: false,
              optional: false,
              nullable: false,
              default: false,
            },
            {
              name: 'id',
              property: 'id',
              kind: 'input',
              type: 'string',
              required: false,
              optional: false,
              nullable: false,
              defaultExpression: 'inject(IdGenerator).next()',
            },
          ],
          outputs: [
            {
              name: 'closed',
              property: 'didClose',
              type: 'string | undefined',
              description: 'The optional result.',
            },
          ],
          methods: [{ name: 'close', signatures: ['(result?: string): void'] }],
          properties: [{ name: 'isReady', type: 'Signal<boolean>', readonly: true }],
        },
        {
          name: 'ExampleContent',
          kind: 'directive',
          selector: '[dsyExampleContent]',
          inputs: [],
          outputs: [],
          methods: [],
          properties: [],
        },
        {
          name: 'ExampleOptions',
          kind: 'type',
          inputs: [],
          outputs: [],
          methods: [],
          properties: [{ name: 'extraLabel', type: 'string' }],
        },
      ],
    },
  ],
};

describe('ComponentDocumentation', () => {
  it('renders the exported API even when no declarations are in the playground', async () => {
    const fixture = TestBed.createComponent(ComponentDocumentation);
    fixture.componentRef.setInput('content', content);
    fixture.componentRef.setInput('playground', playground);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const api = root.querySelector('#example-api')!;
    const inputs = api.querySelector('[aria-label="ExampleControl inputs and models"]')!;
    const outputs = api.querySelector('[aria-label="ExampleControl outputs"]')!;

    expect(inputs.textContent).toContain('aria-label');
    expect(inputs.textContent).toContain('Required');
    expect(inputs.textContent).toContain('Two-way model');
    expect(inputs.textContent).toContain('false');
    expect(inputs.textContent).toContain('Resolved at runtime');
    expect(inputs.textContent).not.toContain('inject(');
    expect(outputs.textContent).toContain('(closed)');
    expect(outputs.textContent).toContain('string | undefined');
    expect(outputs.textContent).not.toContain('didClose');
    expect(api.textContent).toContain('close(result?: string): void');
    expect(api.textContent).toContain('readonly isReady: Signal<boolean>');
    expect(api.querySelector('details')?.textContent).toContain('ExampleOptions');
    expect(api.querySelector('details')?.textContent).toContain('extraLabel: string');
    expect(api.textContent).toContain('An authored behavior note.');

    const projection = api.querySelector('[data-api-declaration="ExampleContent"]')!;
    expect(projection.querySelector('table')).toBeNull();
    expect(projection.textContent).toContain('no configurable inputs');
  });
});
