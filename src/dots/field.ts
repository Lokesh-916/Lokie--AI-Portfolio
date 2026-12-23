import { clamp, mix } from '@/lib/theme';
import { dotsOf } from './shapes';

export interface Scene { shape: string; x: number; y: number; size: number; spot: [x: number, y: number, w: number, h: number, round: number, turn: number] }

const QUAD = `#version 300 es
in vec2 p; out vec2 v; void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const SDF = `uniform vec2 uRes; uniform vec4 uBox; uniform vec2 uTurn; float box(vec2 q){q-=uBox.xy;float c=cos(uTurn.y),s=sin(uTurn.y);q=mat2(c,-s,s,c)*q;float r=min(uTurn.x,min(uBox.z,uBox.w));q=abs(q)-uBox.zw+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}`;
const SPOT = `#version 300 es
precision highp float; in vec2 v; out vec4 o; ${SDF} uniform vec3 uAccent; void main(){float d=box(vec2(v.x,1.-v.y)*uRes);o=vec4(uAccent,1.)*smoothstep(.75,-.75,d);}`;
const DOTV = `#version 300 es
precision highp float; in vec4 a; out float r; out vec3 col; ${SDF} uniform float uDpr,uTime; uniform vec3 uInk,uOn;
void main(){ vec2 q=a.xy; float w=1.+.13*sin(q.x*.011+q.y*.007-uTime*1.5)+.07*sin(q.y*.021+uTime*.9); float over=smoothstep(1.,-1.,box(q)); r=mix(a.z,a.w,over)*w*uDpr; col=mix(uInk,uOn,over); gl_Position=vec4(q/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); gl_PointSize=r<.06?0.:r*2.+2.; }`;
const DOTF = `#version 300 es
precision highp float; in float r; in vec3 col; out vec4 o; void main(){float d=length(gl_PointCoord-.5)*(r*2.+2.);float k=smoothstep(r+.6,r-.6,d);if(k<.01)discard;o=vec4(col,1.)*k;}`;

/** A flock of dots. Each one is pulled to its place in the current picture, so any change can be interrupted. */
export function openField(canvas: HTMLCanvasElement, still: boolean) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return null;
  const phone = innerWidth < 860, N = phone ? 7000 : 21000;
  const prog = (v: string, f: string) => { const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; };
  const spotP = prog(QUAD, SPOT), dotP = prog(DOTV, DOTF), known = new Map<WebGLProgram, Record<string, WebGLUniformLocation | null>>([spotP, dotP].map((p) => [p, Object.fromEntries(['uRes', 'uBox', 'uTurn', 'uAccent', 'uDpr', 'uTime', 'uInk', 'uOn'].map((n) => [n, gl.getUniformLocation(p, n)]))])), u = (p: WebGLProgram, n: string) => known.get(p)![n];
  const quad = gl.createVertexArray(), qb = gl.createBuffer(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); { const l = gl.getAttribLocation(spotP, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); }
  const pos = new Float32Array(N * 4), vel = new Float32Array(N * 2), stiff = new Float32Array(N);
  const cloud = gl.createVertexArray(), pb = gl.createBuffer(); gl.bindVertexArray(cloud); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pos.byteLength, gl.DYNAMIC_DRAW); { const l = gl.getAttribLocation(dotP, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const cache = new Map<string, Promise<Float32Array>>(); const light = () => document.documentElement.dataset.theme !== 'dark';
  const get = (n: string) => { const k = n + light(); if (!cache.has(k)) cache.set(k, dotsOf(n, N, light())); return cache.get(k)!; };
  let scene: Scene | null = null, aim: Float32Array | null = null, w = 1, h = 1, dpr = 1, id = 0, last = 0, time = 0, dead = false, first = true; const mouse = { x: -9999, y: -9999, on: 0 };
  const box = [0, 0, 0, 0, 0, 0]; let ink = [0, 0, 0], accent = [0, 0, 0], on = [0, 0, 0];
  const rgb = (n: string) => { const c = document.createElement('canvas').getContext('2d')!; c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((x) => x / 255); };
  const colours = () => { ink = rgb('--ink'); accent = rgb('--hot'); on = rgb('--on-hot'); };
  const size = () => { w = innerWidth; h = canvas.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio, phone ? 1.75 : 2); canvas.width = w * dpr; canvas.height = h * dpr; gl.viewport(0, 0, canvas.width, canvas.height); };
  for (let i = 0; i < N; i++) { pos[i * 4] = Math.random() * innerWidth; pos[i * 4 + 1] = Math.random() * innerHeight; stiff[i] = 26 + Math.random() * 46; }

  const step = (now: number) => {
    if (dead) return; if (!still) id = requestAnimationFrame(step);
    const dt = clamp((now - last) / 1000, 0.001, 0.034); last = now; if (!still) time += dt; if (!scene || !aim) return;
    const unit = Math.min(w, h), k = (scene.size * unit) / 1000, cx = scene.x * w, cy = scene.y * h, rr = phone ? 70 : 120;
    const want = [scene.spot[0] * w, scene.spot[1] * h, scene.spot[2] * unit * 0.5, scene.spot[3] * unit * 0.5, scene.spot[4] * unit * 0.5, scene.spot[5]], e = still || first ? 1 : 1 - Math.exp(-dt * 4.2); want.forEach((t, i) => { box[i] = mix(box[i], t, e); });
    const grow = 1 - Math.exp(-dt * 7);
    for (let i = 0; i < N; i++) {
      const j = i * 4, m = i * 2, tx = cx + aim[j] * k, ty = cy + aim[j + 1] * k, ts = aim[j + 2] * k, to = aim[j + 3] * k;
      if (still) { pos[j] = tx; pos[j + 1] = ty; pos[j + 2] = ts; pos[j + 3] = to; continue; }
      const dx = tx - pos[j], dy = ty - pos[j + 1], s = stiff[i], damp = 2 * Math.sqrt(s) * 0.82; let ax = dx * s - vel[m] * damp - dy * 9, ay = dy * s - vel[m + 1] * damp + dx * 9;
      const mx = pos[j] - mouse.x, my = pos[j + 1] - mouse.y, d2 = mx * mx + my * my; if (d2 < rr * rr) { const d = Math.sqrt(d2) + 0.1, f = (1 - d / rr) * 5200; ax += (mx / d) * f; ay += (my / d) * f; }
      vel[m] += ax * dt; vel[m + 1] += ay * dt; pos[j] += vel[m] * dt; pos[j + 1] += vel[m + 1] * dt; pos[j + 2] += (ts - pos[j + 2]) * grow; pos[j + 3] += (to - pos[j + 3]) * grow;
    }
    first = false; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const [p, v] of [[spotP, quad], [dotP, cloud]] as const) { gl.useProgram(p); gl.bindVertexArray(v); gl.uniform2f(u(p, 'uRes'), w, h); gl.uniform4f(u(p, 'uBox'), box[0], box[1], box[2], box[3]); gl.uniform2f(u(p, 'uTurn'), box[4], box[5] + (still ? 0 : Math.sin(time * 0.4) * 0.03)); if (p === spotP) { gl.uniform3fv(u(p, 'uAccent'), accent); gl.drawArrays(gl.TRIANGLES, 0, 3); } else { gl.uniform1f(u(p, 'uDpr'), dpr); gl.uniform1f(u(p, 'uTime'), time); gl.uniform3fv(u(p, 'uInk'), ink); gl.uniform3fv(u(p, 'uOn'), on); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.drawArrays(gl.POINTS, 0, N); } }
  };
  const kick = () => { cancelAnimationFrame(id); if (!document.hidden && !dead) id = requestAnimationFrame((t) => { last = t; step(t); }); };
  const show = async (s: Scene) => { scene = s; const d = await get(s.shape).catch(() => null); if (scene !== s || !d) return; aim = d; if (still) kick(); };
  const move = (e: PointerEvent) => { if (e.pointerType === 'mouse' || e.buttons) { mouse.x = e.clientX; mouse.y = e.clientY; } }, leave = () => { mouse.x = mouse.y = -9999; };
  const resize = () => { size(); if (still) kick(); };
  colours(); size(); kick(); addEventListener('resize', resize); addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', leave); addEventListener('touchend', leave); document.addEventListener('visibilitychange', kick);
  return { show, /** Works out the other pictures while nothing else is happening */
    warm: (names: string[]) => { const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 120)); const next = () => { const n = names.shift(); if (n && !dead) get(n).catch(() => {}).then(() => idle(next)); }; idle(next); }, theme: () => { colours(); if (scene) show({ ...scene }); }, close: () => { dead = true; cancelAnimationFrame(id); removeEventListener('resize', resize); removeEventListener('pointermove', move); removeEventListener('touchend', leave); document.documentElement.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', kick); } };
}
