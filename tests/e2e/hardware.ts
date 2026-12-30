import type { Page } from '@playwright/test';

/** Tarayıcının ekran kartı varmış gibi davranması için performans şartını kaldırır. */
export const pretendHardware = (page: Page) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      options?: Record<string, unknown>,
    ) {
      return original.call(this, type, { ...options, failIfMajorPerformanceCaveat: false });
    } as typeof original;
  });
