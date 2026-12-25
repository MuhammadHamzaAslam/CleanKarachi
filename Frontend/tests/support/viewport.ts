/** Decides what `useIsDesktop` answers. Call it before rendering. */
export function setDesktop(matches: boolean): void {
  window.matchMedia = (media) =>
    ({
      matches,
      media,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
}
