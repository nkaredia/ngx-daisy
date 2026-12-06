import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const browserRuntime = fileURLToPath(
  new URL('./testing/browser-runtime.mock.mjs', import.meta.url),
);

// NativeScript selects index.ios/index.android at device bundle time. Browser unit
// tests have neither platform; native image creation is verified separately.
export default defineConfig({
  resolve: {
    alias: {
      '@nativescript/core/accessibility': browserRuntime,
      '@nativescript/core/animation-frame': browserRuntime,
      '@nativescript-community/ui-svg': fileURLToPath(
        new URL('./testing/svg.mock.mjs', import.meta.url),
      ),
    },
  },
});
