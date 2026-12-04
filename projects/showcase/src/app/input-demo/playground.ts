import { DsyInput } from '@ngx-daisy/cdk/input';
import type { Playground } from '../playground/playground.types';
import { CountryMaskExample } from './example/country-mask-example';
import { CustomMaskExample } from './example/custom-mask-example';
import { FinancialMaskExample } from './example/financial-mask-example';
import { HexMaskExample } from './example/hex-mask-example';
import { InputExample } from './example/input-example';
import { InputMaskExample } from './example/input-mask-example';
import { MaskedValueExample } from './example/masked-value-example';
import { NumericMaskExample } from './example/numeric-mask-example';
import { VariableMaskExample } from './example/variable-mask-example';

export const playground: Playground = {
  components: [{ class: DsyInput /** Generate props during build */ }],
  previews: [InputExample],
  inlinePreviews: [
    { title: 'Input masks', component: InputMaskExample, showTypescript: true },
    { title: 'Custom formatters', component: CustomMaskExample, showTypescript: true },
    { title: 'Raw and typed form values', component: MaskedValueExample, showTypescript: true },
    { title: 'Locale-aware number masks', component: NumericMaskExample, showTypescript: true },
    { title: 'Hexadecimal masks', component: HexMaskExample, showTypescript: true },
    { title: 'Variable-length masks', component: VariableMaskExample, showTypescript: true },
    { title: 'Country-aware masks', component: CountryMaskExample, showTypescript: true },
    { title: 'IBAN and card number masks', component: FinancialMaskExample, showTypescript: true },
  ],
};
