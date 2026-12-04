import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyCodeLine, DsyMockupCode } from '@ngx-daisy/cdk/mockup-code';

@Component({
  selector: 'demo-build-output',
  imports: [DsyCodeLine, DsyMockupCode],
  host: { class: 'block w-full min-w-0' },
  template: `
    <dsy-mockup-code tabindex="0" role="region" aria-label="Build command and output">
      <pre dsyCodeLine="$"><code>yarn build</code></pre>
      <pre><code>Build complete.</code></pre>
    </dsy-mockup-code>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class BuildOutput {}
