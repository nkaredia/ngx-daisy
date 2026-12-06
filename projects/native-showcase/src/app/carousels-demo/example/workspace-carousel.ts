import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyCarousel, DsyCarouselItem } from '@ngx-daisy/native/carousel';

@Component({
  selector: 'app-native-workspace-carousel-example',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [DsyCarousel, DsyCarouselItem],
  template: `
    <StackLayout dsyCarousel label="Workspace access" [controls]="false" slideSize="full">
      <GridLayout dsyCarouselItem label="Design studio">
        <StackLayout class="bg-primary text-primary-content rounded-box p-4">
          <Label text="Design studio" class="font-bold"></Label>
          <Label text="Review prototypes and handoffs." textWrap="true"></Label>
        </StackLayout>
      </GridLayout>
      <GridLayout dsyCarouselItem label="Operations hub">
        <StackLayout class="bg-secondary text-secondary-content rounded-box p-4">
          <Label text="Operations hub" class="font-bold"></Label>
          <Label text="Plan dispatches and deliveries." textWrap="true"></Label>
        </StackLayout>
      </GridLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeWorkspaceCarouselExample {}
