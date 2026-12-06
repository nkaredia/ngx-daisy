import { File } from '@nativescript/core';
import {
  fileExtension,
  mimeSpecifiers,
  type DsyNativeFile,
  type FilePicker,
} from './file-picker.types';

interface NativeType {
  readonly preferredMIMEType?: string;
}
interface NativeUrl {
  readonly absoluteString: string;
  readonly lastPathComponent: string;
  readonly path?: string;
}
interface NativeUrls {
  readonly count: number;
  objectAtIndex(index: number): NativeUrl;
}
interface NativeController {
  readonly presentedViewController?: NativeController;
  presentViewControllerAnimatedCompletion(
    picker: NativePicker,
    animated: boolean,
    completion: () => void,
  ): void;
}
interface NativePicker {
  allowsMultipleSelection: boolean;
  delegate: object | null;
  readonly presentationController?: { delegate: object | null };
  readonly presentingViewController?: NativeController;
  dismissViewControllerAnimatedCompletion(animated: boolean, completion: null): void;
}

declare const UIDocumentPickerViewController: {
  alloc(): {
    initForOpeningContentTypesAsCopy(types: unknown, asCopy: boolean): NativePicker;
  };
};
declare const UTType: {
  typeWithIdentifier(identifier: string): NativeType | undefined;
  typeWithMIMEType(mimeType: string): NativeType | undefined;
  typeWithFilenameExtension(extension: string): NativeType | undefined;
};
declare const NSArray: { arrayWithArray(types: readonly NativeType[]): unknown };
declare const NSObject: {
  extend(
    methods: object,
    options: { name: string; protocols: readonly unknown[] },
  ): { new: () => object };
};
declare const UIDocumentPickerDelegate: object;
declare const UIAdaptivePresentationControllerDelegate: object;

const mediaTypes: Readonly<Record<string, string>> = {
  'image/*': 'public.image',
  'video/*': 'public.movie',
  'audio/*': 'public.audio',
  'text/*': 'public.text',
};
const handlers = new WeakMap<object, { select(urls: NativeUrls): void; cancel(): void }>();
let delegateType: ReturnType<typeof NSObject.extend> | undefined;

function allowedTypes(accept: string): NativeType[] {
  const tokens = mimeSpecifiers(accept);
  const fallback = UTType.typeWithIdentifier('public.data');
  if (!fallback) throw new Error('The Files app could not resolve the default file type.');
  if (tokens.includes('*/*')) return [fallback];
  const types = tokens.flatMap((token) => {
    const group = mediaTypes[token];
    const type = group
      ? UTType.typeWithIdentifier(group)
      : token.startsWith('.')
        ? UTType.typeWithFilenameExtension(token.slice(1))
        : UTType.typeWithMIMEType(token);
    return type ? [type] : [];
  });
  return types.length ? types : [fallback];
}

function documentMetadata(url: NativeUrl): DsyNativeFile {
  const name = url.lastPathComponent;
  const path = url.path;
  const extension = fileExtension(name);
  return {
    uri: url.absoluteString,
    name,
    path: path ?? undefined,
    type: extension
      ? (UTType.typeWithFilenameExtension(extension)?.preferredMIMEType ?? undefined)
      : undefined,
    size: path && File.exists(path) ? File.fromPath(path).size : undefined,
  };
}

function makePickerDelegate(actions: { select(urls: NativeUrls): void; cancel(): void }): object {
  delegateType ??= NSObject.extend(
    {
      documentPickerDidPickDocumentsAtURLs(this: object, _picker: NativePicker, urls: NativeUrls) {
        handlers.get(this)?.select(urls);
      },
      documentPickerWasCancelled(this: object) {
        handlers.get(this)?.cancel();
      },
      presentationControllerDidDismiss(this: object) {
        handlers.get(this)?.cancel();
      },
    },
    {
      name: 'DsyFilePickerDelegate',
      protocols: [UIDocumentPickerDelegate, UIAdaptivePresentationControllerDelegate],
    },
  );
  const delegate = delegateType.new();
  handlers.set(delegate, actions);
  return delegate;
}

export const openIosFilePicker: FilePicker = (anchor, options) => {
  const source = anchor.ios as { window?: { rootViewController?: NativeController } } | undefined;
  let presenter = source?.window?.rootViewController;
  while (presenter?.presentedViewController) presenter = presenter.presentedViewController;
  if (!presenter) throw new Error('A native document picker requires a visible iOS presenter.');

  const picker = UIDocumentPickerViewController.alloc().initForOpeningContentTypesAsCopy(
    NSArray.arrayWithArray(allowedTypes(options.accept)),
    true,
  );
  picker.allowsMultipleSelection = options.multiple;
  let active = true;
  let resolve!: (files: readonly DsyNativeFile[] | null) => void;
  let reject!: (error: unknown) => void;
  const result = new Promise<readonly DsyNativeFile[] | null>((complete, fail) => {
    resolve = complete;
    reject = fail;
  });
  const cleanup = () => {
    active = false;
    handlers.delete(delegate);
    picker.delegate = null;
    if (picker.presentationController) picker.presentationController.delegate = null;
  };
  const finish = (files: readonly DsyNativeFile[] | null) => {
    if (!active) return;
    cleanup();
    resolve(files);
  };
  const delegate = makePickerDelegate({
    select(urls) {
      if (!active) return;
      try {
        finish(
          Array.from(
            { length: options.multiple ? urls.count : Math.min(1, urls.count) },
            (_, index) => documentMetadata(urls.objectAtIndex(index)),
          ),
        );
      } catch (error) {
        cleanup();
        reject(error);
      }
    },
    cancel: () => finish(null),
  });
  picker.delegate = delegate;
  if (picker.presentationController) picker.presentationController.delegate = delegate;
  try {
    presenter.presentViewControllerAnimatedCompletion(picker, true, () => {
      if (active && picker.presentationController)
        picker.presentationController.delegate = delegate;
    });
  } catch (error) {
    cleanup();
    reject(error);
  }
  return {
    result,
    cancel() {
      if (!active) return;
      finish(null);
      if (picker.presentingViewController)
        picker.dismissViewControllerAnimatedCompletion(false, null);
    },
  };
};
