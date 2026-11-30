import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import type { PlaygroundValues } from './playground.types';
import {
  channelParameter,
  defaultPreviewTheme,
  PREVIEW_THEME,
  type PreviewMessage,
  previewParameter,
  readPreviewMessage,
} from './preview-protocol';

@Component({
  selector: 'demo-preview-frame',
  template: `
    <iframe
      #frame
      class="playground-iframe block w-full border-0"
      [title]="title()"
      [src]="src()"
      [style.height.px]="height()"
    ></iframe>
    @if (failed()) {
      <p role="alert">The preview could not start.</p>
    }
  `,
  host: { class: 'block', '(window:message)': 'receive($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class PreviewFrame {
  readonly appId = input.required<string>();
  readonly channel = input.required<string>();
  readonly values = input.required<PlaygroundValues>();

  private readonly document = inject(DOCUMENT);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly theme = inject(PREVIEW_THEME, { optional: true });
  private readonly frame = viewChild.required<ElementRef<HTMLIFrameElement>>('frame');
  private readonly readyCount = signal(0);
  protected readonly failed = signal(false);
  protected readonly height = signal(0);
  protected readonly title = computed(() => {
    const name = this.appId()
      .split('#')
      .at(-1)!
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/ Example$/, '');
    return `${name} preview`;
  });
  protected readonly src = computed(() => {
    const url = new URL(this.document.baseURI);
    url.searchParams.set(previewParameter, this.appId());
    url.searchParams.set(channelParameter, this.channel());
    if (new URLSearchParams(this.document.location.search).has('ngsw-bypass')) {
      url.searchParams.set('ngsw-bypass', '1');
    }
    // Generated URLs use the showcase's own deployment base and registry key.
    return this.sanitizer.bypassSecurityTrustResourceUrl(url.href);
  });

  constructor() {
    effect(() => {
      if (!this.readyCount()) return;
      const message: PreviewMessage = {
        type: 'dsy-preview-state',
        channel: this.channel(),
        state: { values: this.values(), theme: this.theme?.() ?? defaultPreviewTheme },
      };
      this.frame().nativeElement.contentWindow?.postMessage(message, this.document.location.origin);
    });
  }

  protected receive(event: MessageEvent<unknown>): void {
    const frame = this.frame().nativeElement.contentWindow;
    if (!frame) return;
    const message = readPreviewMessage(event, frame, this.document.location.origin, this.channel());
    switch (message?.type) {
      case 'dsy-preview-ready':
        this.failed.set(false);
        this.readyCount.update((count) => count + 1);
        break;
      case 'dsy-preview-error':
        this.failed.set(true);
        break;
      case 'dsy-preview-size':
        if (Number.isFinite(message.height) && message.height >= 0) {
          this.height.set(Math.ceil(message.height));
        }
        break;
    }
  }
}
