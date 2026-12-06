import type { View } from '@nativescript/core';

/** Metadata and a temporary native reference to an explicitly selected document. */
export interface DsyNativeFile {
  readonly uri: string;
  readonly name: string;
  readonly type?: string;
  readonly size?: number;
  /** Temporary sandbox path for a copied document on iOS. */
  readonly path?: string;
}

export interface FilePickerOptions {
  readonly accept: string;
  readonly multiple: boolean;
}

export interface FilePickerRef {
  readonly result: Promise<readonly DsyNativeFile[] | null>;
  cancel(): void;
}

export type FilePicker = (anchor: View, options: FilePickerOptions) => FilePickerRef;

export function mimeSpecifiers(accept: string): string[] {
  return Array.from(
    new Set(
      accept
        .toLowerCase()
        .split(',')
        .map((token) => token.trim())
        .filter(Boolean),
    ),
  );
}

export function fileExtension(name: string): string {
  const index = name.lastIndexOf('.');
  return index === -1 ? '' : name.slice(index + 1).toLowerCase();
}
