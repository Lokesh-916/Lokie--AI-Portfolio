/** Draws the film. Two neighbouring frames are blended while riding, and the other theme fades in over the first. */
export interface Shown { a: ImageBitmap; b?: ImageBitmap; m: number }
export type RGB = [number, number, number];

const QUAD = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=p*.5+.5; v.y=1.-v.y; gl_Position=vec4(p,0.,1.); }`;
const PIC = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uA,uB; uniform vec4 uFit; uniform float uM,uO;
void main(){ vec2 t=v*uFit.xy+uFit.zw; o=vec4(mix(texture(uA,t).rgb,texture(uB,t).rgb,uM),1.)*uO; }`;
const NAME = `#version 300 es
in vec4 a; uniform vec2 uRes; uniform float uDpr; out float w; void main(){ w=a.w; gl_Position=vec4(a.xy/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); gl_PointSize=a.z*2.*uDpr+1.5; }`;
const INK = `#version 300 es
precision highp float; in float w; out vec4 o; uniform vec3 uInk; void main(){ float d=length(gl_PointCoord-.5)*2.,e=(1.-smoothstep(.78,1.,d))*w; o=vec4(uInk*e,e); }`;

export interface View { zoom: number; x: number; y: number; focus: number }

export function openStage(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = (v: string, f: string) => {
    const p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); const known = new Map<string, WebGLUniformLocation | null>();
    return { p, at: (n: string) => { if (!known.has(n)) known.set(n, gl.getUniformLocation(p, n)); return known.get(n)!; } };
  };
  const pic = prog(QUAD, PIC), name = prog(NAME, INK);
  const quad = gl.createVertexArray(), dots = gl.createVertexArray(), db = gl.createBuffer();
  const attach = (vao: WebGLVertexArrayObject, buffer: WebGLBuffer, p: WebGLProgram, n: string, size: number) => { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); const l = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); };
  attach(quad, gl.createBuffer(), pic.p, 'p', 2); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  attach(dots, db, name.p, 'a', 4);
  // Four textures, reused for whichever pictures were shown last
  const slots = Array.from({ length: 4 }, () => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return { t, of: null as ImageBitmap | null, used: 0 };
  });
  let tick = 0;
  const load = (b: ImageBitmap) => {
    let s = slots.find((x) => x.of === b);
    if (!s) { s = slots.reduce((x, y) => (y.used < x.used ? y : x)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); s.of = b; }
    s.used = ++tick; return s.t;
  };
  const bind = (unit: number, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
  const fit = (b: { width: number; height: number }, v: View) => { const c = canvas.width / canvas.height, i = b.width / b.height, w = Math.min(1, c / i) / v.zoom, h = Math.min(1, i / c) / v.zoom; return [w, h, Math.min(1 - w, Math.max(0, (1 - w) * v.focus + v.x * (1 - 1 / v.zoom) * 0.5)), (1 - h) / 2 + v.y * (1 - 1 / v.zoom) * 0.5]; };
  gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {
    gl,
    size: (w: number, h: number) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h); },
    /** Shows x, with y over it as strong as p */
    draw(x: Shown, y: Shown | undefined, p: number, v: View) {
      const show = (s: Shown, o: number) => {
        const A = load(s.a), B = s.b ? load(s.b) : A; if (o < 1) gl.enable(gl.BLEND); else gl.disable(gl.BLEND);
        gl.useProgram(pic.p); gl.bindVertexArray(quad); bind(0, A); bind(1, B); gl.uniform1i(pic.at('uA'), 0); gl.uniform1i(pic.at('uB'), 1);
        gl.uniform4fv(pic.at('uFit'), fit(s.a, v)); gl.uniform1f(pic.at('uM'), s.b ? s.m : 0); gl.uniform1f(pic.at('uO'), o); gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      show(x, 1); if (y && p > 0) show(y, Math.min(1, p));
    },
    /** x, y, radius and strength of every dot in the name, in page pixels */
    letters(d: Float32Array, n: number, w: number, h: number, dpr: number, ink: RGB) {
      gl.enable(gl.BLEND); gl.useProgram(name.p); gl.bindVertexArray(dots); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW, 0, n * 4);
      gl.uniform2f(name.at('uRes'), w, h); gl.uniform1f(name.at('uDpr'), dpr); gl.uniform3fv(name.at('uInk'), ink); gl.drawArrays(gl.POINTS, 0, n);
    },
    /** Where a point of the picture lands on the canvas, and how much a length grows, both as shares of the canvas */
    place: (b: { width: number; height: number }, v: View, x: number, y: number, tall: number) => { const [w, h, ox, oy] = fit(b, v); return [(x - ox) / w, (y - oy) / h, tall / h] as const; },
  };
}
