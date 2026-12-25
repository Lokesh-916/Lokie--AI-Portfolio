const AT = [[80, 78], [220, 78], [360, 78], [80, 214], [220, 214], [360, 214]] as const;
const star = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 7.4 : 18, a = (i * Math.PI) / 5; return `${(r * Math.sin(a)).toFixed(2)},${(-r * Math.cos(a)).toFixed(2)}`; }).join(' ');

/** One emblem for each of the first six: the suit's heart, the shield, the hammer, the fist, the hourglass and the bow. Drawn for this site. */
export function Six() {
  const art = [
    <g key="heart"><circle r="46" fill="#7c1512" /><circle r="46" className="edge" stroke="#e8b33c" /><circle r="32" fill="#0d2530" /><g className="spin">{Array.from({ length: 10 }, (_, i) => <rect key={i} x="-5" y="-31" width="10" height="10" rx="2" fill="#9be8ff" transform={`rotate(${i * 36})`} />)}</g><circle r="16" fill="#5fd3f7" className="glow" /><circle r="9" fill="#f2fdff" /></g>,
    <g key="shield" className="sway"><circle r="50" fill="#c4242b" /><circle r="39" fill="#e9edf0" /><circle r="29" fill="#c4242b" /><circle r="20" fill="#1f56a8" /><polygon points={star} fill="#fff" /><path d="M-36 -34A50 50 0 0 1 10 -49L4 -20A20 20 0 0 0 -14 -14Z" fill="#fff" opacity="0.22" /></g>,
    <g key="hammer"><path d="M-46 -34L-28 -10L-38 -8L-20 22M46 -30L32 -8L41 -4L28 24" className="bolt" /><g transform="rotate(24) scale(0.86)"><rect x="-5.5" y="-10" width="11" height="58" rx="4" fill="#7b4a2a" /><path d="M-5.5 4L5.5 12M-5.5 16L5.5 24M-5.5 28L5.5 36" stroke="#4e2c17" strokeWidth="3" /><path d="M-34 -42H34L40 -34V-14L34 -6H-34L-40 -14V-34Z" fill="#aeb7bf" /><path d="M-34 -42H34L40 -34H-40Z" fill="#dfe5e9" /><path d="M-26 -34V-14M26 -34V-14" stroke="#7d878f" strokeWidth="3" /></g></g>,
    <g key="fist" className="punch"><path d="M-22 48V20C-36 14 -40 2 -38 -12C-37 -22 -26 -24 -22 -18V-26C-22 -36 -8 -37 -6 -28C-5 -38 10 -38 11 -28C13 -36 26 -35 27 -25C30 -31 40 -29 40 -19V2C40 14 34 20 26 24V48Z" fill="#4f9f45" /><path d="M-6 -27V-6M11 -27V-6M27 -24V-6M-22 -18V2C-10 -8 6 -6 14 2C8 12 -8 12 -16 8" className="cut" /><path d="M-24 44H28V54H-24Z" fill="#5a3a86" /></g>,
    <g key="glass"><circle r="48" fill="#101316" /><g className="flip"><path d="M-22 -30H22L4 0L22 30H-22L-4 0Z" fill="#d6262c" /></g></g>,
    <g key="bow"><path d="M-14 -48C30 -34 30 34 -14 48" className="limb" /><g className="draw"><path d="M-14 -48L-30 0L-14 48" className="string" /><path d="M-32 0H42" stroke="#e9edf0" strokeWidth="5" /><path d="M52 0L36 -9V9Z" fill="#e9edf0" /><path d="M-32 0L-44 -9M-24 0L-36 -9M-32 0L-44 9M-24 0L-36 9" stroke="#8a5fc0" strokeWidth="4" strokeLinecap="round" /></g></g>,
  ];
  return <svg viewBox="0 0 440 292" aria-hidden="true">{art.map((a, i) => <g key={i} transform={`translate(${AT[i][0]} ${AT[i][1]})`}><circle r="62" className="disc" />{a}</g>)}</svg>;
}
