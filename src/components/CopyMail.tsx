'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { EMAIL } from '@/content/site';

/** The address opens the mail app, and the button beside it copies it. */
export function CopyMail() {
  const [done, setDone] = useState(false);
  const copy = () => navigator.clipboard.writeText(EMAIL).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }).catch(() => {});
  return <p className="copymail"><a href={`mailto:${EMAIL}`}>{EMAIL}</a><button onClick={copy} aria-label={done ? 'Copied' : 'Copy the email address'} className={done ? 'done' : ''}>{done ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}</button></p>;
}
