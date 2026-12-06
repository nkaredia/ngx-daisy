export const IOSPostAccessibilityNotificationType = {
  Announcement: 'announcement',
  Layout: 'layout',
  Screen: 'screen',
};

export const requestAnimationFrame = (callback) => globalThis.requestAnimationFrame(callback);
export const cancelAnimationFrame = (frame) => globalThis.cancelAnimationFrame(frame);
