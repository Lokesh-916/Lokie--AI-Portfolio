'use client';

import Image, { type ImageProps } from 'next/image';
import { useEffect, useRef } from 'react';
import { fullscreen } from '@/lib/gl';
import { calm, mix } from '@/lib/theme';

// Bends the picture around the pointer, like pushing through water
const FRAGMENT = `
precision mediump float;
varying vec2 v; uniform sampler2D uImage; uniform vec2 uFit,uMouse,uPush; uniform float uTime,uOn,uAsp;
void main(){
  vec2 d=v-uMouse; d.x*=uAsp; float r=length(d); float near=exp(-r*r*9.);
  vec2 uv=v;
  uv-=uPush*near*.9;
  uv+=normalize(d+1e-4)*sin(r*26.-uTime*5.)*.011*exp(-r*3.2)*uOn;
  uv+=vec2(sin(v.y*7.+uTime*1.6),cos(v.x*6.+uTime*1.3))*.006*uOn;
  uv=(uv-vec2(0.,1.))*uFit*(1.-.03*uOn)+vec2(0.,1.);
  float split=(length(uPush)*.10+.0016*uOn)*near;
  gl_FragColor=vec4(texture2D(uImage,uv+split).r,texture2D(uImage,uv).g,texture2D(uImage,uv-split).b,1.);
}`;

type Kit = NonNullable<ReturnType<typeof fullscreen>>;
let shared: { canvas: HTMLCanvasElement; kit: Kit; owner: HTMLElement | null } | null = null;

// One canvas moves to whichever picture is hovered, since browsers limit how many can exist
function borrow(owner: HTMLElement) {
  if (!shared) {
    const canvas = document.createElement('canvas');
    canvas.className = 'liquid-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const kit = fullscreen(canvas, FRAGMENT);
    if (!kit) return null;
    const { gl } = kit;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    shared = { canvas, kit, owner: null };
  }
  shared.owner = owner;
  return shared;
}

export function Liquid(props: ImageProps) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    if (calm() || !matchMedia('(hover: hover)').matches) return;
    let frame = 0, on = 0, goal = 0, last = 0;
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, px: 0, py: 0 };

    const draw = (now: number) => {
      if (!shared || shared.owner !== el) { frame = 0; return; }
      const { canvas, kit: { gl, at } } = shared;
      const img = el.querySelector('img')!;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const ox = m.x, oy = m.y, k = 1 - Math.exp(-dt * 9);
      m.x = mix(m.x, m.tx, k); m.y = mix(m.y, m.ty, k);
      m.px = mix(m.px, (m.x - ox) * 5, 0.2); m.py = mix(m.py, (m.y - oy) * 5, 0.2);
      on = mix(on, goal, 1 - Math.exp(-dt * 6));
      const boxAsp = canvas.width / canvas.height, imgAsp = img.naturalWidth / img.naturalHeight;
      gl.uniform2f(at('uFit'), Math.min(boxAsp / imgAsp, 1), Math.min(imgAsp / boxAsp, 1));
      gl.uniform2f(at('uMouse'), m.x, m.y);
      gl.uniform2f(at('uPush'), m.px, m.py);
      gl.uniform1f(at('uTime'), now / 1000);
      gl.uniform1f(at('uOn'), on);
      gl.uniform1f(at('uAsp'), boxAsp);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (goal === 0 && on < 0.01) { canvas.remove(); shared.owner = null; frame = 0; return; }
      frame = requestAnimationFrame(draw);
    };
    const enter = (e: PointerEvent) => {
      const img = el.querySelector('img')!;
      if (!img.complete || !img.naturalWidth) return;
      const s = borrow(el);
      if (!s) return;
      const { gl } = s.kit;
      const scale = Math.min(devicePixelRatio, 2);
      s.canvas.width = el.clientWidth * scale;
      s.canvas.height = el.clientHeight * scale;
      gl.viewport(0, 0, s.canvas.width, s.canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      move(e);
      m.x = m.tx; m.y = m.ty;
      goal = 1;
      el.appendChild(s.canvas);
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); }
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      m.tx = (e.clientX - r.left) / r.width;
      m.ty = 1 - (e.clientY - r.top) / r.height;
    };
    const leave = () => { goal = 0; };
    // The whole card is the hover target, so the effect starts before the pointer reaches the picture
    const target = el.closest<HTMLElement>('a') ?? el;
    target.addEventListener('pointerenter', enter);
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      if (shared?.owner === el) { shared.canvas.remove(); shared.owner = null; }
      target.removeEventListener('pointerenter', enter);
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <div className="liquid" ref={box}><Image {...props} alt={props.alt} /></div>;
}
