import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import {
  DsyCarousel,
  DsyCarouselItem,
  type DsyCarouselSlideSize,
} from '@ngx-daisy/native/carousel';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-native-carousel-preview',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [DsyCarousel, DsyCarouselItem],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeCarouselPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly active = linkedSignal(computed(() => this.setting(0, 'activeIndex', 0)));
  protected readonly fullSlide = computed(
    () => this.setting<DsyCarouselSlideSize>(0, 'slideSize', 'auto') === 'full',
  );
  protected readonly cards = [
    {
      name: 'Weekly planning',
      detail: 'Set a focus for Monday and leave room for urgent work.',
      category: 'Planning',
      palette: 'bg-primary text-primary-content',
    },
    {
      name: 'Content queue',
      detail: 'Review copy with the team before it goes live.',
      category: 'Editorial',
      palette: 'bg-secondary text-secondary-content',
    },
    {
      name: 'Release checklist',
      detail: 'Track final verification before deploying a release.',
      category: 'Shipping',
      palette: 'bg-accent text-accent-content',
    },
  ];

  protected setting<T>(component: number, property: string, fallback: T): T {
    return (this.values()[component]?.[property] ?? fallback) as T;
  }
}
