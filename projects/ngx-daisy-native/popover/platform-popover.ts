import type { View } from '@nativescript/core';
import type { DsyPopoverConfig } from './popover.types';

export interface PlatformPopoverOptions {
  readonly anchor: View;
  readonly view: View;
  readonly config: DsyPopoverConfig;
  readonly animated: boolean;
  readonly dismiss: () => void;
  readonly measureContentHeight?: (width: number) => number | undefined;
}

export interface PlatformPopover {
  show(): Promise<void>;
  close(animated: boolean): Promise<void>;
  reposition(): void;
}
