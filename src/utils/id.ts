export function createId() {
  // Stable-enough local id without extra native deps (uuid / crypto polyfills).
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

