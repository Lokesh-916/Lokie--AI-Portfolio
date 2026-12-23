'use client';

import { useEffect, useState } from 'react';

const read = () => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date()); return { p, hour: Number(p.slice(0, 2)) }; };
/** What the clock says where I live */
export function IndiaTime() {
  const [now, setNow] = useState<ReturnType<typeof read> | null>(null);
  useEffect(() => { setNow(read()); const t = setInterval(() => setNow(read()), 5000); return () => clearInterval(t); }, []);
  const hour = now?.hour ?? 12;
  return <div className="tile clock"><span className="muted">Right now in India</span><p className="huge">{now?.p ?? '--:--'}</p><p>{hour < 7 ? 'I am probably asleep. Lokie is not.' : hour < 22 ? 'A good time to write.' : 'Late, but I may still be up.'}</p></div>;
}
