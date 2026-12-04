import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { DsyInputMaskValue } from '@ngx-daisy/cdk/input-mask/forms';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { CustomMaskExample } from './example/custom-mask-example';
import { MaskStartExample } from './example/mask-start-example';
import { MaskedValueExample } from './example/masked-value-example';

export const maskingSections = [
  {
    id: 'input-masking-get-started',
    label: 'Get started',
    description:
      'Format a pickup code as people type. Connect the native input to Angular Forms to see the formatted string stored with the field.',
  },
  {
    id: 'input-masking-presets',
    label: 'Presets',
    description:
      'Choose a preset for a common format. Import DsyInputMask from the Input or presets entry point.',
  },
  {
    id: 'input-masking-specialized-formats',
    label: 'Specialized formats',
    description:
      'Import the formatter for the field’s region, number system, or identifier. Each specialized formatter has its own entry point.',
  },
  {
    id: 'input-masking-custom-masks',
    label: 'Custom and dynamic masks',
    description:
      'Define a pattern, choose a formatter from the draft or set a rule for acceptable edits.',
  },
  {
    id: 'input-masking-form-values',
    label: 'Form values',
    description:
      'Angular Forms receives the formatted string by default. Use DsyInputMaskValue for raw text or typed values.',
  },
] as const;

export interface MaskingExample extends PlaygroundInlinePreview {
  readonly section: (typeof maskingSections)[number]['id'];
  readonly description?: string;
}

export const playground: Omit<Playground, 'inlinePreviews'> & {
  readonly inlinePreviews: readonly MaskingExample[];
} = {
  apiEntryPoints: [
    '@ngx-daisy/cdk/input-mask',
    '@ngx-daisy/cdk/input-mask/forms',
    '@ngx-daisy/cdk/input-mask/presets',
    '@ngx-daisy/cdk/input-mask/pattern',
    '@ngx-daisy/cdk/input-mask/dynamic',
    '@ngx-daisy/cdk/input-mask/predicate',
    '@ngx-daisy/cdk/input-mask/number',
    '@ngx-daisy/cdk/input-mask/currency',
    '@ngx-daisy/cdk/input-mask/percentage',
    '@ngx-daisy/cdk/input-mask/date',
    '@ngx-daisy/cdk/input-mask/uuid',
    '@ngx-daisy/cdk/input-mask/mac-address',
    '@ngx-daisy/cdk/input-mask/hex-color',
    '@ngx-daisy/cdk/input-mask/ipv4',
    '@ngx-daisy/cdk/input-mask/uk-postcode',
    '@ngx-daisy/cdk/input-mask/phone',
    '@ngx-daisy/cdk/input-mask/postal-code',
    '@ngx-daisy/cdk/input-mask/iban',
    '@ngx-daisy/cdk/input-mask/card-number',
  ],
  components: [
    { class: DsyInputMask /** Generate props during build */ },
    { class: DsyInputMaskValue /** Generate props during build */ },
  ],
  previews: [],
  inlinePreviews: [
    {
      section: 'input-masking-get-started',
      title: 'Format a pickup code',
      component: MaskStartExample,
      showTypescript: true,
    },
    {
      section: 'input-masking-custom-masks',
      title: 'Custom formatters',
      description:
        'Choose a pattern from the typed code or define which drafts a multiline field accepts.',
      component: CustomMaskExample,
      showTypescript: true,
    },
    {
      section: 'input-masking-form-values',
      title: 'Raw and typed form values',
      description:
        'Edit the fields or load example model values to see how Angular Forms stores each format and writes it back.',
      component: MaskedValueExample,
      showTypescript: true,
    },
  ],
};
