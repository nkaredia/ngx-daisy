import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';
import { NativeMaskingPreview } from './example/example';
import { NativeMaskAssetTagExample } from './example/asset-tag-example';
import { NativeMaskLocalizedNumbersExample } from './example/localized-numbers-example';
import { NativeMaskNetworkExample } from './example/network-address-example';
import { NativeMaskDeviceIdentifiersExample } from './example/device-identifiers-example';
import { NativeMaskContactFormatsExample } from './example/contact-formats-example';
import { NativeMaskPaymentReferencesExample } from './example/payment-references-example';
import { NativeMaskShipmentRulesExample } from './example/shipment-rules-example';
import { NativeLegacyContactMasksExample } from './example/legacy-contact-example';
import { NativeLegacyDateTimeMasksExample } from './example/legacy-date-time-example';
import { NativeLegacyFinancialMasksExample } from './example/legacy-financial-example';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Service date' }],
  components: [{ class: DsyMaskedInput /** Generate props during build */ }],
  previews: [NativeMaskingPreview],
  inlinePreviews: [
    { title: 'Asset tag', component: NativeMaskAssetTagExample, showTypescript: true },
    { title: 'IPv4 address', component: NativeMaskNetworkExample, showTypescript: true },
    {
      title: 'Localized numbers',
      component: NativeMaskLocalizedNumbersExample,
      showTypescript: true,
    },
    {
      title: 'Device identifiers',
      component: NativeMaskDeviceIdentifiersExample,
      showTypescript: true,
    },
    {
      title: 'Phone and postal codes',
      component: NativeMaskContactFormatsExample,
      showTypescript: true,
    },
    {
      title: 'Payment references',
      component: NativeMaskPaymentReferencesExample,
      showTypescript: true,
    },
    {
      title: 'Dynamic and predicate masks',
      component: NativeMaskShipmentRulesExample,
      showTypescript: true,
    },
    {
      title: 'Legacy presets for phone and postal codes',
      component: NativeLegacyContactMasksExample,
      showTypescript: true,
    },
    {
      title: 'Legacy presets for dates and times',
      component: NativeLegacyDateTimeMasksExample,
      showTypescript: true,
    },
    {
      title: 'Legacy presets for identifiers and payments',
      component: NativeLegacyFinancialMasksExample,
      showTypescript: true,
    },
  ],
};
