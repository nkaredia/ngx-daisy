import type { View } from '@nativescript/core';
import { openAndroidFilePicker } from './file-picker.android';
import { openIosFilePicker } from './file-picker.ios';

const runtime = vi.hoisted(() => ({
  app: {
    activityResultEvent: 'activityResult',
    on: vi.fn(),
    off: vi.fn(),
    foregroundActivity: {
      startActivityForResult: vi.fn(),
      finishActivity: vi.fn(),
      getContentResolver: vi.fn(),
    },
  },
}));

vi.mock('@nativescript/core', () => ({
  Application: { android: runtime.app },
  File: { exists: vi.fn(() => true), fromPath: vi.fn(() => ({ size: 1024 })) },
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function iosFixture() {
  const controller = {
    allowsMultipleSelection: false,
    delegate: null as Record<string, (...args: unknown[]) => void> | null,
    presentationController: { delegate: null as object | null },
    presentingViewController: {},
    dismissViewControllerAnimatedCompletion: vi.fn(),
  };
  const present = vi.fn((_picker, _animated, ready: () => void) => ready());
  const init = vi.fn(() => controller);
  vi.stubGlobal('UIDocumentPickerViewController', {
    alloc: () => ({ initForOpeningContentTypesAsCopy: init }),
  });
  vi.stubGlobal('UTType', {
    typeWithIdentifier: (identifier: string) => ({ identifier }),
    typeWithFilenameExtension: (extension: string) => ({
      preferredMIMEType: `application/${extension}`,
    }),
    typeWithMIMEType: (mimeType: string) => ({ preferredMIMEType: mimeType }),
  });
  vi.stubGlobal('NSArray', { arrayWithArray: (types: unknown[]) => types });
  vi.stubGlobal('NSObject', {
    extend: (methods: object) => ({ new: () => Object.create(methods) }),
  });
  vi.stubGlobal('UIDocumentPickerDelegate', {});
  vi.stubGlobal('UIAdaptivePresentationControllerDelegate', {});
  const anchor = {
    ios: { window: { rootViewController: { presentViewControllerAnimatedCompletion: present } } },
  } as View;
  return { anchor, controller, init, present };
}

it('opens UIKit copy mode, reads metadata and releases the delegate after selection', async () => {
  const { anchor, controller, init, present } = iosFixture();
  const ref = openIosFilePicker(anchor, { accept: 'image/*,.pdf,image/*', multiple: true });
  expect(init).toHaveBeenCalledExactlyOnceWith(
    [{ identifier: 'public.image' }, { preferredMIMEType: 'application/pdf' }],
    true,
  );
  expect(present).toHaveBeenCalledExactlyOnceWith(controller, true, expect.any(Function));
  expect(controller.allowsMultipleSelection).toBe(true);
  const delegate = controller.delegate!;
  delegate['documentPickerDidPickDocumentsAtURLs'](controller, {
    count: 1,
    objectAtIndex: () => ({
      absoluteString: 'file:///tmp/receipt.pdf',
      lastPathComponent: 'receipt.pdf',
      path: '/tmp/receipt.pdf',
    }),
  });
  delegate['documentPickerWasCancelled'](controller);
  expect(await ref.result).toEqual([
    {
      uri: 'file:///tmp/receipt.pdf',
      name: 'receipt.pdf',
      path: '/tmp/receipt.pdf',
      type: 'application/pdf',
      size: 1024,
    },
  ]);
  expect(controller.delegate).toBeNull();
  expect(controller.presentationController.delegate).toBeNull();
});

it('dismisses the active UIKit picker once on owner cancellation', async () => {
  const { anchor, controller } = iosFixture();
  const ref = openIosFilePicker(anchor, { accept: '', multiple: false });
  ref.cancel();
  ref.cancel();
  expect(await ref.result).toBeNull();
  expect(controller.dismissViewControllerAnimatedCompletion).toHaveBeenCalledExactlyOnceWith(
    false,
    null,
  );
});

it('returns Android content URIs, closes metadata cursors and ignores other activity results', async () => {
  const intent = {
    addCategory: vi.fn(),
    addFlags: vi.fn(),
    setType: vi.fn(),
    putExtra: vi.fn(),
  };
  const Intent = Object.assign(
    class {
      constructor() {
        return intent;
      }
    },
    {
      ACTION_OPEN_DOCUMENT: 'OPEN_DOCUMENT',
      CATEGORY_OPENABLE: 'OPENABLE',
      EXTRA_ALLOW_MULTIPLE: 'ALLOW_MULTIPLE',
      EXTRA_MIME_TYPES: 'MIME_TYPES',
      FLAG_GRANT_READ_URI_PERMISSION: 1,
    },
  );
  vi.stubGlobal('android', {
    app: { Activity: { RESULT_OK: -1 } },
    content: { Intent },
    provider: { OpenableColumns: { DISPLAY_NAME: 'name', SIZE: 'size' } },
    webkit: {
      MimeTypeMap: { getSingleton: () => ({ getMimeTypeFromExtension: () => 'application/pdf' }) },
    },
  });
  vi.stubGlobal('java', { lang: { String: {} } });
  Object.defineProperty(Array, 'create', {
    configurable: true,
    value: (_type: unknown, size: number) => new Array(size),
  });

  try {
    const cursor = {
      moveToFirst: () => true,
      getColumnIndex: (name: string) => (name === 'name' ? 0 : 1),
      isNull: () => false,
      getString: () => 'Receipt.pdf',
      getLong: () => 16383,
      close: vi.fn(),
    };
    runtime.app.foregroundActivity.getContentResolver.mockReturnValue({
      query: () => cursor,
      getType: () => 'application/pdf',
    });
    const ref = openAndroidFilePicker({} as View, { accept: '.pdf,image/*', multiple: true });
    expect(intent.setType).toHaveBeenCalledWith('*/*');
    expect(intent.putExtra).toHaveBeenCalledWith('MIME_TYPES', ['application/pdf', 'image/*']);
    expect(intent.putExtra).toHaveBeenCalledWith('ALLOW_MULTIPLE', true);
    const [, requestCode] = runtime.app.foregroundActivity.startActivityForResult.mock.calls[0];
    const [event, handler] = runtime.app.on.mock.calls[0];
    handler({ requestCode: requestCode + 1, resultCode: 0 });
    expect(runtime.app.off).not.toHaveBeenCalled();
    handler({
      requestCode,
      resultCode: -1,
      intent: {
        getClipData: () => null,
        getData: () => ({
          getLastPathSegment: () => 'document',
          toString: () => 'content://files/42',
        }),
      },
    });
    expect(await ref.result).toEqual([
      { uri: 'content://files/42', name: 'Receipt.pdf', type: 'application/pdf', size: 16383 },
    ]);
    expect(cursor.close).toHaveBeenCalledOnce();
    expect(runtime.app.off).toHaveBeenCalledExactlyOnceWith(event, handler);
  } finally {
    Reflect.deleteProperty(Array, 'create');
  }
});
