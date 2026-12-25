import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { server } from './msw/server';
import { setDesktop } from './support/viewport';

// Only the time a failing search waits. Passing tests are as fast as before.
configure({ asyncUtilTimeout: 5000 });

// jsdom has no layout, image decoding or modal dialogs.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
}
window.scrollTo = () => undefined;
// Tests see the desktop layout, unless they call `setDesktop(false)`.
setDesktop(true);
URL.createObjectURL = () => 'blob:preview';
URL.revokeObjectURL = () => undefined;

vi.mock('@/shared/map/BaseMap', () => import('./support/FakeMap'));
vi.mock('@/shared/device/compressImage', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  compressImage: (file: File) => Promise.resolve(file),
}));

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  localStorage.clear();
  sessionStorage.clear();
  setDesktop(true);
});
afterAll(() => server.close());
