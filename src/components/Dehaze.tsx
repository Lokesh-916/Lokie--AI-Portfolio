'use client';

import { useState } from 'react';
import { Still } from '@/components/Still';

const ENC = [[70, 300], [140, 230], [210, 165], [280, 105]], X = [...ENC.map((e) => e[0]), 350, ...ENC.map((e) => 700 - e[0]).reverse()], H = [...ENC.map((e) => e[1]), 62, ...ENC.map((e) => e[1]).reverse()];
const LINE = `M10 190H690`;

/** The input photo, the network and the output photo in one row, the way the work flows. */
export function Dehaze() {
  const [haze, setHaze] = useState(78);
  return (
    <figure className="dehaze" style={{ '--haze': haze / 100 } as React.CSSProperties}>
      <div className="shot"><Still shot="ghats" at={34} /><i className="mist" aria-hidden="true" /><b>Input</b></div>
      <svg viewBox="0 0 700 380" className="draw" role="img" aria-label="A U-Net. A MiT-B3 encoder shrinks the photo in four steps, a decoder builds it back up, and skip connections carry detail across.">
        {ENC.map(([x, h], i) => <path key={x} d={`M${x} ${190 - h / 2}C${x} ${-26 + i * 22} ${700 - x} ${-26 + i * 22} ${700 - x} ${190 - h / 2}`} className="thread" />)}
        <path d={LINE} className="thread" />
        {X.map((x, i) => <rect key={x} x={x - 17} y={190 - H[i] / 2} width="34" height={H[i]} rx="11" className={i === 4 ? 'fill' : i < 4 ? 'block' : 'block out'} style={{ '--i': i } as React.CSSProperties} />)}
        {[0, 1.1, 2.2, 3.3].map((w) => <circle key={w} r="6" className="pulse"><animateMotion dur="4.4s" begin={`${-w}s`} repeatCount="indefinite" path={LINE} /></circle>)}
        <text x="175" y="368">MiT-B3 encoder</text><text x="525" y="368">Decoder</text><text x="350" y="20" className="small">skip connections</text>
      </svg>
      <div className="shot"><Still shot="ghats" at={34} /><b>Output</b></div>
      <figcaption><label><span>Add haze</span><input type="range" min={0} max={100} value={haze} onChange={(e) => setHaze(Number(e.target.value))} /></label><p>An illustration of the idea, on a frame from this site&apos;s film. The haze is painted on, not real model output.</p></figcaption>
    </figure>
  );
}
