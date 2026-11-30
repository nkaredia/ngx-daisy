import { DOCUMENT, NgComponentOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  InjectionToken,
  signal,
  Type,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { previewApps } from './preview-apps';
import {
  channelParameter,
  defaultPreviewTheme,
  type PreviewMessage,
  previewParameter,
  type PreviewState,
  readPreviewMessage,
} from './preview-protocol';

const PREVIEW_BOOTSTRAP = new InjectionToken<{ component: Type<unknown>; channel: string }>(
  'Preview bootstrap',
);

@Component({
  selector: 'demo-root',
  imports: [NgComponentOutlet],
  template: `
    <main class="preview-app-stage">
      @if (state(); as current) {
        <div #content class="preview-app-content">
          <ng-container *ngComponentOutlet="component; inputs: { values: current.values }" />
        </div>
      }
    </main>
  `,
  styleUrl: './preview-app.scss',
  host: { '(window:message)': 'receive($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class PreviewApp {
  private readonly boot = inject(PREVIEW_BOOTSTRAP);
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView!;
  private readonly content = viewChild<ElementRef<HTMLElement>>('content');
  private appliedStyles: string[] = [];
  protected readonly component = this.boot.component;
  protected readonly state = signal<PreviewState | null>(
    this.window.parent === this.window ? { values: [], theme: defaultPreviewTheme } : null,
  );

  constructor() {
    afterNextRender(() => this.send({ type: 'dsy-preview-ready', channel: this.boot.channel }));
    afterRenderEffect({
      read: (onCleanup) => {
        const element = this.content()?.nativeElement;
        if (!element) return;
        const report = () => {
          this.send({
            type: 'dsy-preview-size',
            channel: this.boot.channel,
            height: element.getBoundingClientRect().height,
          });
        };
        report();
        const observer = new ResizeObserver(report);
        observer.observe(element);
        onCleanup(() => observer.disconnect());
      },
    });
  }

  protected receive(event: MessageEvent<unknown>): void {
    const message = readPreviewMessage(
      event,
      this.window.parent,
      this.window.location.origin,
      this.boot.channel,
    );
    if (
      message?.type !== 'dsy-preview-state' ||
      !Array.isArray(message.state?.values) ||
      typeof message.state.theme?.name !== 'string' ||
      !message.state.theme.styles
    ) {
      return;
    }
    // Body scopes the demo and its document-level overlays, even when a native theme
    // controller inside the demo updates the frame's :root.
    const root = this.document.body;
    root.dataset['theme'] = message.state.theme.name;
    for (const key of this.appliedStyles) root.style.removeProperty(key);
    this.appliedStyles = [];
    for (const [key, value] of Object.entries(message.state.theme.styles)) {
      if (key === 'color-scheme' || key.startsWith('--')) {
        root.style.setProperty(key, value);
        this.appliedStyles.push(key);
      }
    }
    this.state.set(message.state);
  }

  private send(message: PreviewMessage): void {
    if (this.window.parent !== this.window) {
      this.window.parent.postMessage(message, this.window.location.origin);
    }
  }
}

export async function startPreviewApp(query: URLSearchParams): Promise<void> {
  const id = query.get(previewParameter) ?? '';
  const channel = query.get(channelParameter) ?? '';
  try {
    if (!Object.hasOwn(previewApps, id)) throw new Error(`Unknown playground preview: ${id}`);
    const component = await previewApps[id]();
    if (!component) throw new Error(`Playground preview has no component export: ${id}`);
    await bootstrapApplication(PreviewApp, {
      providers: [{ provide: PREVIEW_BOOTSTRAP, useValue: { component, channel } }],
    });
  } catch (error) {
    const message: PreviewMessage = { type: 'dsy-preview-error', channel };
    window.parent.postMessage(message, location.origin);
    throw error;
  }
}
