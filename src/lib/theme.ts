export type Theme = 'light' | 'dark';

export const THEME_KEY = 'theme';
// Both are Himalayan 450 colours
export const THEME_NAME: Record<Theme, string> = { light: 'Kamet White', dark: 'Hanle Black' };

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

/** Calls back whenever the theme changes. Returns a cleanup function. */
export function onTheme(fn: (theme: Theme) => void) {
  const watcher = new MutationObserver(() => fn(currentTheme()));
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => watcher.disconnect();
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Watches frame times and calls back with a lower drawing quality when a device cannot keep up. */
export function pacer(lower: (quality: number) => void) {
  let quality = 1, average = 16, frames = 0;
  return (dt: number) => {
    average = mix(average, dt * 1000, 0.05);
    if (++frames < 90 || average < 24 || quality < 0.5) return;
    quality *= 0.78;
    average = 16;
    frames = 0;
    lower(quality);
  };
}
