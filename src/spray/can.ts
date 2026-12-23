import type { Paint } from './paint';

/** The visitor's spray can */
export const can = { c: 'b' as Paint, on: false, used: () => { dispatchEvent(new Event('can:used')); } };
