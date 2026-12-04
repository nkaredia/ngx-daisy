import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyDiff } from '@ngx-daisy/cdk/diff';

@Component({
  selector: 'demo-illustration-treatment',
  imports: [DsyDiff],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <figure>
      <dsy-diff
        label="Reveal more or less of the grayscale illustration"
        beforeLabel="Grayscale"
        afterLabel="Original colors"
        stageClass="rounded-box"
        [valueText]="describePosition"
      >
        <img
          dsyDiffBefore
          src="/display/mountain.svg"
          width="960"
          height="540"
          alt="Moon over a mountain ridge"
          class="grayscale"
        />
        <img
          dsyDiffAfter
          src="/display/mountain.svg"
          width="960"
          height="540"
          alt="Moon over a blue mountain ridge"
        />
      </dsy-diff>
      <figcaption class="mt-2 text-sm">
        Grayscale on the left, original colors on the right.
      </figcaption>
    </figure>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class IllustrationTreatment {
  protected readonly describePosition = (position: number) => `${position}% grayscale`;
}
