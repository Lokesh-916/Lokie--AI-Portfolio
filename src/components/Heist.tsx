const NOTES = [[52, 70, -18], [150, 196, 14], [96, 300, -8], [478, 60, 16], [566, 170, -14], [500, 296, 10]];

/** A red hood and a moustached mask in front of the plan, with money in the air. Drawn for this site. */
export function Heist() {
  return (
    <svg viewBox="0 0 620 400" aria-hidden="true">
      <path d="M20 40H220V170H20ZM220 90H420V330H120V170M420 40H600V230H420M420 230H600V350H420" className="walls" />
      <path d="M44 140C110 140 110 74 172 74S216 130 250 130H380C420 130 430 200 470 200H540C580 200 575 110 575 76" className="route" pathLength={1} />
      {NOTES.map(([x, y, r], i) => <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><g className="note" style={{ animationDelay: `${-i * 0.9}s` }}><rect x="-42" y="-21" width="84" height="42" rx="5" /><rect x="-36" y="-15" width="72" height="30" rx="3" className="edge" /><circle r="10" /><path d="M-28 0h8M20 0h8" /></g></g>)}
      <defs>
        <linearGradient id="hm-face" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stopColor="#f8dcb8" /><stop offset="0.6" stopColor="#efc79a" /><stop offset="1" stopColor="#c98f60" /></linearGradient>
        <linearGradient id="hm-hood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4483a" /><stop offset="0.5" stopColor="#d52a20" /><stop offset="1" stopColor="#8d140f" /></linearGradient>
        <radialGradient id="hm-cheek"><stop offset="0" stopColor="#dd7350" stopOpacity="0.55" /><stop offset="1" stopColor="#dd7350" stopOpacity="0" /></radialGradient>
        <g id="hm-half">
          <circle cx="50" cy="206" r="28" fill="url(#hm-cheek)" />
          <path d="M8 160C14 138 56 134 68 158C62 182 18 186 8 160Z" fill="#b87a4e" opacity="0.5" />
          <path d="M12 160C20 143 52 142 62 160C52 176 22 177 12 160Z" fill="#fffaf0" />
          <circle cx="37" cy="159" r="11.5" fill="#1a0f0b" /><circle cx="33" cy="155" r="3" fill="#fff" />
          <path d="M10 161C19 142 53 141 65 160" className="hm-ink" strokeWidth="4" /><path d="M14 166C26 180 50 179 62 164" className="hm-crease" />
          <path d="M9 138C10 112 32 82 54 84C70 86 78 106 81 128C72 110 62 101 51 101C34 101 20 118 9 138Z" fill="#17100d" />
          <path d="M19 206C34 214 50 232 52 262M70 186C74 208 70 236 60 256" className="hm-crease" />
          <path d="M11 208C22 203 26 212 20 219C16 223 9 222 6 219" className="hm-crease" strokeWidth="3" />
          <path d="M0 234C14 227 32 237 47 228C61 219 68 199 66 172C80 203 76 230 54 241C36 249 14 244 0 242Z" fill="#17100d" />
        </g>
        <path id="hm-shell" d="M0 48C50 48 80 88 83 146C85 196 74 238 54 280C40 312 22 336 0 336C-22 336 -40 312 -54 280C-74 238 -85 196 -83 146C-80 88 -50 48 0 48Z" />
        <clipPath id="hm-clip"><use href="#hm-shell" /></clipPath>
      </defs>
      <g className="robber">
        <g transform="translate(310 4)">
          <path d="M-206 400C-204 340 -168 312 -104 292L0 330L104 292C168 312 204 340 206 400Z" fill="url(#hm-hood)" />
          <path d="M-168 400C-166 368 -156 346 -140 330M168 400C166 368 156 346 140 330" className="fold" />
          <path d="M0 6C98 6 138 82 134 172C132 236 116 286 88 326C62 350 30 362 0 366C-30 362 -62 350 -88 326C-116 286 -132 236 -134 172C-138 82 -98 6 0 6Z" fill="url(#hm-hood)" />
          <path d="M-112 108C-124 170 -114 250 -82 306M112 108C124 170 114 250 82 306M-64 40C-92 60 -106 88 -110 118M58 30C84 46 100 70 108 98" className="fold" />
          <path d="M0 34C70 34 102 92 101 158C101 226 84 282 56 318C40 338 20 350 0 352C-20 350 -40 338 -56 318C-84 282 -101 226 -101 158C-102 92 -70 34 0 34Z" fill="#2b0806" />
          <use href="#hm-shell" fill="url(#hm-face)" />
          <g clipPath="url(#hm-clip)"><path d="M88 90C92 190 66 276 6 340H110V80Z" fill="#8a4f2c" opacity="0.28" /></g>
          <use href="#hm-half" /><use href="#hm-half" transform="scale(-1 1)" />
          <path d="M-34 74C-14 66 14 66 34 74M-26 88C-10 82 10 82 26 88M-5 120V136M5 120V136" className="hm-crease" />
          <path d="M6 142C5 176 15 194 17 206C13 224 5 228 0 228C6 210 -2 176 6 142Z" fill="#a8683e" opacity="0.55" /><path d="M-5 146C-6 172 -9 192 -5 210" stroke="#fff1da" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.8" />
          <path d="M-26 262C-14 254 -5 255 0 259C5 255 14 254 26 262C14 280 -14 280 -26 262Z" fill="#b5493a" /><path d="M-31 259C-14 267 14 267 31 259" className="hm-ink" strokeWidth="2.6" />
          <path d="M-14 292C-5 298 5 298 14 292M-20 316C-8 326 8 326 20 316" className="hm-crease" />
          <path d="M0 366V400" className="zip" /><path d="M-34 356C-38 372 -34 384 -38 396M34 356C38 372 34 384 38 396" className="cord" />
        </g>
      </g>
    </svg>
  );
}
