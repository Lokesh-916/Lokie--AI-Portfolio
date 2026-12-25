const NOTES = [[52, 70, -18], [150, 196, 14], [96, 300, -8], [478, 60, 16], [566, 170, -14], [500, 296, 10]];

/** A red hood and a moustached mask in front of the plan, with money in the air. Drawn for this site. */
export function Heist() {
  return (
    <svg viewBox="0 0 620 400" aria-hidden="true">
      <path d="M20 40H220V170H20ZM220 90H420V330H120V170M420 40H600V230H420M420 230H600V350H420" className="walls" />
      <path d="M44 140C110 140 110 74 172 74S216 130 250 130H380C420 130 430 200 470 200H540C580 200 575 110 575 76" className="route" pathLength={1} />
      {NOTES.map(([x, y, r], i) => <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><g className="note" style={{ animationDelay: `${-i * 0.9}s` }}><rect x="-42" y="-21" width="84" height="42" rx="5" /><rect x="-36" y="-15" width="72" height="30" rx="3" className="edge" /><circle r="10" /><path d="M-28 0h8M20 0h8" /></g></g>)}
      <defs>
        <radialGradient id="hm-face" cx="0.42" cy="0.36" r="0.72"><stop offset="0" stopColor="#fff8ea" /><stop offset="0.55" stopColor="#f1dfc3" /><stop offset="1" stopColor="#b8936c" /></radialGradient>
        <linearGradient id="hm-hood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4483a" /><stop offset="0.5" stopColor="#d52a20" /><stop offset="1" stopColor="#8d140f" /></linearGradient>
        <radialGradient id="hm-cheek"><stop offset="0" stopColor="#dc6b55" stopOpacity="0.62" /><stop offset="1" stopColor="#dc6b55" stopOpacity="0" /></radialGradient>
        <radialGradient id="hm-dark"><stop offset="0" stopColor="#7a4d34" stopOpacity="0.6" /><stop offset="1" stopColor="#7a4d34" stopOpacity="0" /></radialGradient>
        <g id="hm-half">
          <ellipse cx="37" cy="168" rx="38" ry="28" fill="url(#hm-dark)" /><circle cx="54" cy="214" r="27" fill="url(#hm-cheek)" />
          <path d="M11 172C18 152 48 148 62 167C52 184 26 187 11 172Z" fill="#fffdf8" />
          <circle cx="36" cy="168" r="12" fill="#4a2a18" /><circle cx="36" cy="168" r="6.5" fill="#120907" /><circle cx="32.5" cy="163.5" r="2.8" fill="#fff" />
          <path d="M9 173C18 149 49 145 65 167" className="hm-ink" strokeWidth="4.5" /><path d="M14 176C26 189 50 187 61 171" className="hm-ink" strokeWidth="1.8" />
          <path d="M16 157C26 143 48 141 62 153M19 188C30 197 48 196 58 187" className="hm-crease" />
          <path d="M9 146C13 120 34 99 53 104C68 108 76 124 78 142C68 127 58 120 48 120C32 120 20 131 9 146Z" fill="#1c100c" />
          <path d="M22 212C35 224 42 240 40 260M78 196C74 214 68 226 60 236" className="hm-crease" />
          <path d="M12 212C22 206 27 214 23 222C20 228 12 226 8 224" className="hm-crease" strokeWidth="3" />
          <path d="M0 236C11 229 30 238 47 235C66 230 76 208 70 170C86 208 82 243 55 250C36 254 14 252 0 245Z" fill="#1c100c" />
        </g>
        <path id="hm-shell" d="M0 62C54 62 82 102 84 156C86 208 71 248 49 284C35 306 17 320 0 320C-17 320 -35 306 -49 284C-71 248 -86 208 -84 156C-82 102 -54 62 0 62Z" />
        <clipPath id="hm-clip"><use href="#hm-shell" /></clipPath>
      </defs>
      <g className="robber">
        <g transform="translate(310 4)">
          <path d="M-206 400C-204 340 -168 312 -104 292L0 330L104 292C168 312 204 340 206 400Z" fill="url(#hm-hood)" />
          <path d="M-168 400C-166 368 -156 346 -140 330M168 400C166 368 156 346 140 330" className="fold" />
          <path d="M0 6C98 6 138 82 134 172C132 236 116 286 88 326C62 350 30 362 0 366C-30 362 -62 350 -88 326C-116 286 -132 236 -134 172C-138 82 -98 6 0 6Z" fill="url(#hm-hood)" />
          <path d="M-112 108C-124 170 -114 250 -82 306M112 108C124 170 114 250 82 306M-64 40C-92 60 -106 88 -110 118M58 30C84 46 100 70 108 98" className="fold" />
          <path d="M0 40C70 40 102 96 101 160C101 226 82 278 54 312C38 330 18 340 0 342C-18 340 -38 330 -54 312C-82 278 -101 226 -101 160C-102 96 -70 40 0 40Z" fill="#2b0806" />
          <use href="#hm-shell" fill="url(#hm-face)" />
          <g clipPath="url(#hm-clip)"><path d="M84 100C96 190 70 270 0 330H110V80Z" fill="#7a4d34" opacity="0.2" /><path d="M-70 70C-30 40 30 40 70 70L60 96C30 78 -30 78 -60 96Z" fill="#5b2a1c" opacity="0.3" /></g>
          <use href="#hm-half" /><use href="#hm-half" transform="scale(-1 1)" />
          <path d="M-30 92C-12 86 12 86 30 92M-24 104C-10 99 10 99 24 104M-4 128V144M5 128V144" className="hm-crease" />
          <path d="M7 150C6 178 14 196 17 208C14 226 4 231 0 231C7 214 -1 180 7 150Z" fill="#9a6b48" opacity="0.45" /><path d="M-5 158C-6 180 -8 196 -4 212" stroke="#fffaf0" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.8" />
          <path d="M-25 264C-14 256 -5 256 0 260C5 256 14 256 25 264C12 268 -12 268 -25 264Z" fill="#a8392f" /><path d="M-22 266C-10 270 10 270 22 266C14 281 -14 281 -22 266Z" fill="#c75a4b" /><path d="M-28 264C-10 268 10 268 28 264" className="hm-ink" strokeWidth="2.2" />
          <path d="M-13 290C-5 295 5 295 13 290" className="hm-crease" />
          <path d="M0 366V400" className="zip" /><path d="M-34 356C-38 372 -34 384 -38 396M34 356C38 372 34 384 38 396" className="cord" />
        </g>
      </g>
    </svg>
  );
}
