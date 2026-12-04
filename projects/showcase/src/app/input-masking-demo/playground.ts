import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { DsyInputMaskValue } from '@ngx-daisy/cdk/input-mask/forms';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { CountryMaskExample } from './example/country-mask-example';
import { CustomMaskExample } from './example/custom-mask-example';
import { FinancialMaskExample } from './example/financial-mask-example';
import { HexMaskExample } from './example/hex-mask-example';
import { InputMaskExample } from './example/input-mask-example';
import { MaskStartExample } from './example/mask-start-example';
import { MaskedValueExample } from './example/masked-value-example';
import { NumericMaskExample } from './example/numeric-mask-example';
import { VariableMaskExample } from './example/variable-mask-example';

export const maskingSections = [
  {
    id: 'input-masking-get-started',
    label: 'Get started',
    description:
      'Bind a formatter to a native input with DsyInputMask and connect the field to Angular Forms.',
  },
  {
    id: 'input-masking-presets',
    label: 'Presets',
    description: 'Pass a preset name to DsyInputMask from the Input or presets entry point.',
  },
  {
    id: 'input-masking-specialized-formats',
    label: 'Specialized formats',
    description:
      'Import the formatter each field needs. These examples cover locale, country and identifier formats.',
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

interface MaskingExample extends PlaygroundInlinePreview {
  readonly section: (typeof maskingSections)[number]['id'];
  readonly description?: string;
}

export const playground: Omit<Playground, 'inlinePreviews'> & {
  readonly inlinePreviews: readonly MaskingExample[];
} = {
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
      section: 'input-masking-presets',
      title: 'Input masks',
      description:
        'Try all 15 presets and a custom pattern. Type or paste a sample to see the value stored by the form.',
      component: InputMaskExample,
      showTypescript: true,
    },
    {
      section: 'input-masking-specialized-formats',
      title: 'Locale-aware number masks',
      description:
        'Try Indian digit grouping, German currency formatting, and US percentage formatting.',
      component: NumericMaskExample,
      showTypescript: true,
    },
    {
      section: 'input-masking-specialized-formats',
      title: 'Hexadecimal masks',
      description:
        'Try raw or formatted values. The asset tag shows a custom hexadecimal token and an optional suffix.',
      component: HexMaskExample,
      showTypescript: true,
    },
    {
      section: 'input-masking-specialized-formats',
      title: 'Variable-length masks',
      description:
        'Type or paste an IPv4 address or UK postcode. The form shows the formatted value and checks the completed format.',
      component: VariableMaskExample,
      showTypescript: true,
    },
    {
      section: 'input-masking-specialized-formats',
      title: 'Country-aware masks',
      description:
        'Choose a country to try its national phone and postal formats. Start a phone number with + to use its international calling code.',
      component: CountryMaskExample,
      showTypescript: true,
    },
    {
      section: 'input-masking-specialized-formats',
      title: 'IBAN and card number masks',
      description:
        'Use the example values below to try IBAN country formats and card brand spacing.',
      component: FinancialMaskExample,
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
