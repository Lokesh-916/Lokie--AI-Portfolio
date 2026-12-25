'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { calm, currentTheme, onTheme, THEME_KEY, THEME_NAME, type Theme } from '@/lib/theme';

export function ThemeToggle() {
  const button = useRef<HTMLButtonElement>(null);
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    setTheme(currentTheme());
    return onTheme(setTheme);
  }, []);

  const next: Theme = theme === 'dark' ? 'light' : 'dark';

  const flip = () => {
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch { /* storage can be blocked */ }
      flushSync(() => setTheme(next));
    };
    if (!document.startViewTransition || calm()) return apply();

    const r = button.current!.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 1100, easing: 'cubic-bezier(0.7, 0, 0.15, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => { /* a second click cuts the first transition short, which is fine */ });
  };

  // The moon slides across the sun
  return (
    <button ref={button} className="toggle" onClick={flip} aria-label={`Switch to ${next} mode, ${THEME_NAME[next]}`} title={THEME_NAME[next]}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="bite"><rect width="24" height="24" fill="#fff" /><circle className="bite" cx="12" cy="12" r="8" fill="#000" /></mask>
        <circle cx="12" cy="12" r="8" fill="currentColor" mask="url(#bite)" />
      </svg>
    </button>
  );
}
