import type { NativeScriptConfig } from '@nativescript/core';

declare const process: { env: { NGX_DAISY_ANDROID_BUILD_PATH?: string } };

export default {
  id: 'org.ngxdaisy.showcase',
  appPath: 'src',
  appResourcesPath: 'App_Resources',
  buildPath: process.env.NGX_DAISY_ANDROID_BUILD_PATH,
  // NativeScript calls its modern Yarn adapter yarn2; it also supports Yarn 4.
  cli: { packageManager: 'yarn2' },
  android: { v8Flags: '--expose_gc', markingMode: 'none' },
  ios: { discardUncaughtJsExceptions: false },
} satisfies Omit<NativeScriptConfig, 'cli'> & {
  buildPath?: string;
  cli: { packageManager: 'yarn2' };
};
