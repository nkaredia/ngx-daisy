import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  model,
  numberAttribute,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { SwipeDirection } from '@nativescript/core';
import { ChevronLeft, ChevronRight } from 'lucide';

export interface DsyGalleryImage {
  readonly src: string;
  readonly alt: string;
}

/** A touch-operated image gallery with native buttons and one exposed image. */
@Component({
  selector: 'StackLayout[dsyHoverGallery]',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './hover-gallery.html',
  styleUrl: './hover-gallery.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-hover-gallery' },
})
export class DsyHoverGallery {
  readonly images = input<readonly DsyGalleryImage[]>([]);
  readonly controls = input(true, { transform: booleanAttribute });
  readonly activeIndex = model(0);
  readonly label = input('Image gallery');
  readonly previousLabel = input('Previous image');
  readonly nextLabel = input('Next image');
  readonly height = input(180, { transform: numberAttribute });
  readonly stageClass = input('');
  readonly controlsClass = input('');

  protected readonly previousIcon = ChevronLeft;
  protected readonly nextIcon = ChevronRight;
  protected readonly displayed = computed(() => this.images().slice(0, 10));
  readonly index = computed(() =>
    Math.max(0, Math.min(this.displayed().length - 1, Math.trunc(this.activeIndex()) || 0)),
  );
  protected readonly image = computed(() => this.displayed()[this.index()]);
  protected readonly stageHeight = computed(() =>
    Number.isFinite(this.height()) ? Math.max(1, this.height()) : 180,
  );

  previous(): void {
    this.move(-1);
  }

  next(): void {
    this.move(1);
  }

  protected select(index: number): void {
    if (this.displayed()[index]) this.activeIndex.set(index);
  }

  protected swipe(event: unknown): void {
    const { direction } = event as { direction?: SwipeDirection };
    if (direction === SwipeDirection.left) this.next();
    else if (direction === SwipeDirection.right) this.previous();
  }

  private move(delta: -1 | 1): void {
    const count = this.displayed().length;
    if (count > 1) this.select((this.index() + delta + count) % count);
  }
}
