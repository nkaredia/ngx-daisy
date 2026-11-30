import { InjectionToken, Signal } from '@angular/core';
import type { PlaygroundValues } from './playground.types';

export const previewParameter = 'playgroundPreview';
export const channelParameter = 'previewChannel';

export interface PreviewTheme {
  readonly name: string;
  readonly styles: Readonly<Record<string, string>>;
}

export interface PreviewState {
  readonly values: PlaygroundValues;
  readonly theme: PreviewTheme;
}

export const defaultPreviewTheme: PreviewTheme = { name: 'light', styles: {} };
export const PREVIEW_THEME = new InjectionToken<Signal<PreviewTheme>>('Showcase preview theme');

export type PreviewMessage =
  | { readonly type: 'dsy-preview-ready'; readonly channel: string }
  | { readonly type: 'dsy-preview-error'; readonly channel: string }
  | { readonly type: 'dsy-preview-size'; readonly channel: string; readonly height: number }
  | { readonly type: 'dsy-preview-state'; readonly channel: string; readonly state: PreviewState };

export function readPreviewMessage(
  event: MessageEvent<unknown>,
  source: Window,
  origin: string,
  channel: string,
): PreviewMessage | undefined {
  if (event.origin !== origin || event.source !== source) return;
  const data = event.data as PreviewMessage | null;
  return data?.channel === channel ? data : undefined;
}
