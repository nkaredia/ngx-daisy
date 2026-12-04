import type { Playground } from '../../playground/playground.types';
import { CountryMaskExample } from '../example/country-mask-example';
import { FinancialMaskExample } from '../example/financial-mask-example';
import { HexMaskExample } from '../example/hex-mask-example';
import { InputMaskExample } from '../example/input-mask-example';
import { NumericMaskExample } from '../example/numeric-mask-example';
import { VariableMaskExample } from '../example/variable-mask-example';
import type { MaskingExample } from '../playground';

export const playground: Omit<Playground, 'inlinePreviews'> & {
  readonly inlinePreviews: readonly MaskingExample[];
} = {
  components: [],
  previews: [],
  inlinePreviews: [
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
  ],
};
