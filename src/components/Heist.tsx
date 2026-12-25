const NOTES = [[52, 70, -18], [150, 196, 14], [96, 300, -8], [478, 60, 16], [566, 170, -14], [500, 296, 10]];

/** A red hood and a moustached mask in front of the plan, with money in the air. Drawn for this site. */
export function Heist() {
  return (
    <svg viewBox="0 0 620 400" aria-hidden="true">
      <path d="M20 40H220V170H20ZM220 90H420V330H120V170M420 40H600V230H420M420 230H600V350H420" className="walls" />
      <path d="M44 140C110 140 110 74 172 74S216 130 250 130H380C420 130 430 200 470 200H540C580 200 575 110 575 76" className="route" pathLength={1} />
      {NOTES.map(([x, y, r], i) => <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><g className="note" style={{ animationDelay: `${-i * 0.9}s` }}><rect x="-42" y="-21" width="84" height="42" rx="5" /><rect x="-36" y="-15" width="72" height="30" rx="3" className="edge" /><circle r="10" /><path d="M-28 0h8M20 0h8" /></g></g>)}
      <g className="robber">
        <path d="M130 400C134 322 176 292 232 278L310 300L388 278C444 292 486 322 490 400Z" fill="#d6281f" />
        <path d="M310 300V400M232 278C246 320 280 336 310 340C340 336 374 320 388 278" className="seam" />
        <path d="M310 44C224 44 190 112 196 188C200 244 228 296 310 322C392 296 420 244 424 188C430 112 396 44 310 44Z" fill="#e2352a" />
        <path d="M310 72C246 72 220 124 224 186C228 240 254 284 310 302C366 284 392 240 396 186C400 124 374 72 310 72Z" fill="#6b120e" />
        <path d="M310 88C262 88 240 128 242 180C244 236 272 282 310 292C348 282 376 236 378 180C380 128 358 88 310 88Z" fill="#f6ead6" />
        <path d="M310 88C262 88 240 128 242 180C244 236 272 282 310 292C286 262 276 220 280 176C282 132 292 104 310 88Z" fill="#e4d2b6" />
        <path d="M252 146C258 118 286 114 300 136M368 146C362 118 334 114 320 136" className="brow" />
        {[276, 344].map((x) => <g key={x}><ellipse cx={x} cy="168" rx="19" ry="15" fill="#fff" stroke="#2a1512" strokeWidth="5" /><circle cx={x} cy="168" r="8" fill="#2a1512" /></g>)}
        <path d="M310 170C307 190 296 202 297 210C300 219 320 219 323 210" className="line" />
        <path d="M310 233C298 226 284 236 272 231C260 225 255 206 263 184C250 202 248 228 264 239C280 249 298 243 310 237C322 243 340 249 356 239C372 228 370 202 357 184C365 206 360 225 348 231C336 236 322 226 310 233Z" fill="#2a1512" stroke="#2a1512" strokeWidth="2" strokeLinejoin="round" />
        <path d="M290 256C302 266 318 266 330 256" className="line" />
        <circle cx="280" cy="208" r="8" fill="#e58a72" opacity="0.45" /><circle cx="340" cy="208" r="8" fill="#e58a72" opacity="0.45" />
      </g>
    </svg>
  );
}
