import { Application } from '@nativescript/core';
import { mimeSpecifiers, type DsyNativeFile, type FilePicker } from './file-picker.types';

interface NativeUri {
  getLastPathSegment(): string | undefined;
  toString(): string;
}
interface NativeCursor {
  moveToFirst(): boolean;
  getColumnIndex(name: string): number;
  isNull(index: number): boolean;
  getString(index: number): string;
  getLong(index: number): number;
  close(): void;
}
interface NativeResolver {
  query(
    uri: NativeUri,
    projection: string[],
    selection: null,
    args: null,
    order: null,
  ): NativeCursor | null;
  getType(uri: NativeUri): string | undefined;
}
interface NativeIntent {
  addCategory(category: string): void;
  addFlags(flags: number): void;
  setType(type: string): void;
  putExtra(key: string, value: boolean | string[]): void;
  getData(): NativeUri | null;
  getClipData(): {
    getItemCount(): number;
    getItemAt(index: number): { getUri(): NativeUri | null };
  } | null;
}
interface NativeActivity {
  getContentResolver(): NativeResolver;
  startActivityForResult(intent: NativeIntent, requestCode: number): void;
  finishActivity(requestCode: number): void;
}

declare const android: {
  app: { Activity: { RESULT_OK: number } };
  provider: { OpenableColumns: { DISPLAY_NAME: string; SIZE: string } };
  content: {
    Intent: {
      new (action: string): NativeIntent;
      ACTION_OPEN_DOCUMENT: string;
      CATEGORY_OPENABLE: string;
      EXTRA_ALLOW_MULTIPLE: string;
      EXTRA_MIME_TYPES: string;
      FLAG_GRANT_READ_URI_PERMISSION: number;
    };
  };
  webkit: {
    MimeTypeMap: {
      getSingleton(): { getMimeTypeFromExtension(extension: string): string | undefined };
    };
  };
};
declare const java: { lang: { String: object } };

const FIRST_REQUEST = 0x5f00;
const LAST_REQUEST = 0x5fff;
let nextRequest = FIRST_REQUEST;

function nativeStrings(values: readonly string[]): string[] {
  const array = (Array as unknown as { create(type: object, size: number): string[] }).create(
    java.lang.String,
    values.length,
  );
  values.forEach((value, index) => (array[index] = value));
  return array;
}

function allowedTypes(accept: string): string[] {
  const registry = android.webkit.MimeTypeMap.getSingleton();
  return Array.from(
    new Set(
      mimeSpecifiers(accept).flatMap((token) => {
        const type = token.startsWith('.')
          ? registry.getMimeTypeFromExtension(token.slice(1))
          : token.includes('/')
            ? token
            : undefined;
        return type ? [type] : [];
      }),
    ),
  );
}

function metadata(uri: NativeUri, resolver: NativeResolver): DsyNativeFile {
  const { DISPLAY_NAME, SIZE } = android.provider.OpenableColumns;
  let name = uri.getLastPathSegment() ?? 'Document';
  let size: number | undefined;
  const cursor = resolver.query(uri, nativeStrings([DISPLAY_NAME, SIZE]), null, null, null);
  try {
    if (cursor?.moveToFirst()) {
      const nameColumn = cursor.getColumnIndex(DISPLAY_NAME);
      const sizeColumn = cursor.getColumnIndex(SIZE);
      if (nameColumn >= 0 && !cursor.isNull(nameColumn)) name = cursor.getString(nameColumn);
      if (sizeColumn >= 0 && !cursor.isNull(sizeColumn)) size = cursor.getLong(sizeColumn);
    }
    return { uri: uri.toString(), name, type: resolver.getType(uri), size };
  } finally {
    cursor?.close();
  }
}

function selectedUris(intent: NativeIntent, multiple: boolean): NativeUri[] {
  const clip = intent.getClipData();
  if (clip) {
    return Array.from(
      { length: multiple ? clip.getItemCount() : Math.min(1, clip.getItemCount()) },
      (_, index) => clip.getItemAt(index).getUri(),
    ).filter((uri): uri is NativeUri => uri !== null);
  }
  const uri = intent.getData();
  return uri ? [uri] : [];
}

export const openAndroidFilePicker: FilePicker = (_anchor, options) => {
  const app = Application.android;
  const activity = app?.foregroundActivity as NativeActivity | undefined;
  if (!activity) throw new Error('A native document picker requires a visible Android activity.');
  const { Intent } = android.content;
  const intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
  const types = allowedTypes(options.accept);
  intent.addCategory(Intent.CATEGORY_OPENABLE);
  intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
  intent.setType(types.length === 1 ? types[0] : '*/*');
  if (types.length > 1 && !types.includes('*/*'))
    intent.putExtra(Intent.EXTRA_MIME_TYPES, nativeStrings(types));
  if (options.multiple) intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);

  const requestCode = nextRequest;
  nextRequest = requestCode === LAST_REQUEST ? FIRST_REQUEST : requestCode + 1;
  const event = app.activityResultEvent;
  let active = true;
  let resolve!: (files: readonly DsyNativeFile[] | null) => void;
  let reject!: (error: unknown) => void;
  const result = new Promise<readonly DsyNativeFile[] | null>((complete, fail) => {
    resolve = complete;
    reject = fail;
  });
  const cleanup = () => {
    active = false;
    app.off(event, received);
  };
  function received(args: { requestCode: number; resultCode: number; intent: unknown }): void {
    if (!active || args.requestCode !== requestCode) return;
    cleanup();
    if (args.resultCode !== android.app.Activity.RESULT_OK || !args.intent) {
      resolve(null);
      return;
    }
    try {
      const resolver = activity!.getContentResolver();
      resolve(
        selectedUris(args.intent as NativeIntent, options.multiple).map((uri) =>
          metadata(uri, resolver),
        ),
      );
    } catch (error) {
      reject(error);
    }
  }
  app.on(event, received);
  try {
    activity.startActivityForResult(intent, requestCode);
  } catch (error) {
    cleanup();
    reject(error);
  }
  return {
    result,
    cancel() {
      if (!active) return;
      cleanup();
      resolve(null);
      activity.finishActivity(requestCode);
    },
  };
};
