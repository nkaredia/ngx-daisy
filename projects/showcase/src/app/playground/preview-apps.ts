import type { Type } from '@angular/core';

// The showcase builder replaces this module with lazy imports of all authored full previews.
export const previewApps: Readonly<Record<string, () => Promise<Type<unknown>>>> = {};
