import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyRadialProgress } from '@ngx-daisy/cdk/radial-progress';

@Component({
  selector: 'demo-course-progress',
  imports: [DsyRadialProgress],
  template: `
    <div class="flex flex-wrap items-center gap-3">
      <dsy-radial-progress label="Course completion" [value]="75" />
      <div>
        <p class="font-semibold">Course progress</p>
        <p class="text-sm">3 of 4 lessons complete</p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class CourseProgress {}
