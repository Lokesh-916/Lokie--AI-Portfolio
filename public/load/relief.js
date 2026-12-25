// The opening: a paper relief of mountains rises out of a map, one road climbs to the pass, and the layers peel away along their contours.
// Runs in a worker, so the page can start up without making it stutter.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const road = (z) => 0.95 * Math.sin(z * 0.92 + 0.5) + 0.34 * Math.sin(z * 2.3) - 0.12 * z;
function height(x, z) {
  let s = 0, a = 0.5, f = 0.3, w = 1; for (let o = 0; o < 4; o++) { const n = 1 - Math.abs(noise(x * f + 19.3 + o * 7, z * f + 4.7) * 2 - 1); s += n * n * a * w; w = clamp(n * 1.5); a *= 0.40; f *= 1.95; }
  const d = Math.abs(x - road(z)), valley = 1 - Math.exp(-((d / 1.5) ** 2)); return clamp(0.05 + s * (0.2 + 0.98 * valley) * 0.95 + 0.012 * (6 - z) * (1 - valley));
}
const VS = `#version 300 es
in vec4 a; in vec2 b; uniform mat4 m; uniform float grow, tall; out float h, s; out vec3 n; void main(){ h=a.w*grow; s=b.x; n=vec3(b.y,0.,0.); gl_Position=m*vec4(a.x,h*tall,a.z,1.); }`;
const FS = `#version 300 es
precision highp float; in float h, s; in vec3 n; out vec4 o; uniform vec3 c0,c1,c2,c3,hot; uniform float level, rows;
vec3 pal(float t){ return t<.28?mix(c0,c1,t/.28):t<.58?mix(c1,c2,(t-.28)/.3):mix(c2,c3,clamp((t-.58)/.24,0.,1.)); }
void main(){ float L=h*rows,k=floor(L),f=L-k,w=max(fwidth(L),1e-4),far=smoothstep(.75,.25,w); vec3 c=pal((k+.5)/rows)*mix(.74,1.07,smoothstep(.1,.95,s));
 c*=1.-far*(.34*smoothstep(.45,1.,f)+.20*smoothstep(.86,1.,f)); c+=.20*far*(1.-smoothstep(0.,max(1.6*w,.03),f))*mix(.35,1.,s);
 c+=(fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
 float e=h-level, q=max(fwidth(h),1e-5), A=clamp(e/q+.5,0.,1.); if(level>0.) c=mix(hot,c,smoothstep(.004,.016+q,e)); o=vec4(clamp(c,0.,1.)*A,A); }`;
const RV = `#version 300 es
in vec4 a; in vec2 b; uniform mat4 m; uniform float grow, tall; out float h; out vec2 u; void main(){ h=a.w*grow; u=b; gl_Position=m*vec4(a.x,h*tall+.022,a.z,1.); }`;
const RF = `#version 300 es
precision highp float; in float h; in vec2 u; out vec4 o; uniform vec3 hot; uniform float level, done; void main(){ float e=abs(u.y), A=(1.-smoothstep(1.-fwidth(e)*1.5,1.,e))*step(u.x,done)*clamp((h-level)/max(fwidth(h),1e-5)+.5,0.,1.); o=vec4(hot*A,A); }`;

function start(canvas, W, H, dark, tell) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return tell('no');
  canvas.width = W; canvas.height = H; const portrait = H > W, n = portrait ? 230 : 300, size = 24, back = 15;
  const X = (i) => (i / (n - 1) - 0.5) * size, Z = (j) => (j / (n - 1)) * size - back, g = size / (n - 1), T = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) T[j * n + i] = height(X(i), Z(j));
  const TALL = 2.9, V = new Float32Array(n * n * 6), at = (i, j) => T[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)], sun = [-0.62, 0.52, -0.42], sl = Math.hypot(...sun);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i, dx = ((at(i + 1, j) - at(i - 1, j)) * TALL) / (2 * g), dz = ((at(i, j + 1) - at(i, j - 1)) * TALL) / (2 * g), l = Math.hypot(dx, 1, dz); let lit = clamp((-dx * sun[0] + sun[1] - dz * sun[2]) / l / sl) * 1.15, shade = 1;
    for (let r = 1; r < 15; r++) { const y = T[k] * TALL + (r * g * 1.5 * sun[1]) / 0.75, q = at(Math.round(i + (r * 1.5 * sun[0]) / 0.75), Math.round(j + (r * 1.5 * sun[2]) / 0.75)) * TALL; shade = Math.min(shade, clamp(1 - (q - y) * 5)); }
    V.set([X(i), 0, Z(j), T[k], clamp(0.16 + lit * (0.25 + 0.75 * shade)), 0], k * 6);
  }
  const I = new Uint32Array((n - 1) * (n - 1) * 6); let p = 0; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; I[p++] = a; I[p++] = a + n; I[p++] = a + 1; I[p++] = a + 1; I[p++] = a + n; I[p++] = a + n + 1; }
  const RN = 420, R = new Float32Array(RN * 12), hh = (x, z) => { const u = clamp((x / size + 0.5) * (n - 1), 0, n - 1.001), v = clamp(((z + back) / size) * (n - 1), 0, n - 1.001), i = u | 0, j = v | 0; return mix(mix(at(i, j), at(i + 1, j), u - i), mix(at(i, j + 1), at(i + 1, j + 1), u - i), v - j); };
  for (let k = 0; k < RN; k++) { const t = k / (RN - 1), z = mix(5.2, -9, t), x = road(z), d = road(z - 0.01) - x, l = Math.hypot(d, 0.01), wide = portrait ? 0.05 : 0.043; for (const s of [-1, 1]) { const px = x + (0.01 / l) * wide * s, pz = z + (d / l) * wide * s; R.set([px, 0, pz, Math.max(hh(px, pz), hh(x, z)), t, s], (k * 2 + (s > 0)) * 6); } }
  const make = (v, f) => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const S = gl.createShader(t); gl.shaderSource(S, s); gl.compileShader(S); gl.attachShader(P, S); } gl.bindAttribLocation(P, 0, 'a'); gl.bindAttribLocation(P, 1, 'b'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); return (q) => (q ? gl.getUniformLocation(P, q) : P); };
  const land = make(VS, FS), way = make(RV, RF), hold = (D, E) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); if (E) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, E, gl.STATIC_DRAW); } return a; };
  const A = hold(V, I), B = hold(R), rgb = (s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255), C = (dark ? ['0b1c26', '1d4152', '6f93a3', 'eaf1f3', 'ffa63d'] : ['12352b', '3f7a5e', 'c3d3b4', 'fffdf6', 'ff5a1c']).map(rgb);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0); gl.viewport(0, 0, W, H);
  const camera = (up, turn, far, y, z0) => {
    const ce = Math.cos(up), se = Math.sin(up), ct = Math.cos(turn), st = Math.sin(turn), f = [-st * ce, -se, -ct * ce], r = [ct, 0, -st], u = [-st * se, ce, -ct * se], e = [-f[0] * far, y - f[1] * far, z0 - f[2] * far], dot = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]), k = 1 / Math.tan((portrait ? 52 : 36) * Math.PI / 360), as = W / H, N = 0.5, F = 60, c = (F + N) / (N - F), d = (2 * F * N) / (N - F), w = f.map((v) => -v);
    return new Float32Array([(k / as) * r[0], k * u[0], c * w[0], -w[0], (k / as) * r[1], k * u[1], c * w[1], -w[1], (k / as) * r[2], k * u[2], c * w[2], -w[2], (k / as) * dot(r), k * dot(u), c * dot(w) + d, -dot(w)]);
  };
  let t = 0, last = 0, open = 0, asked = false, first = true; const next = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
  const frame = (now) => {
    t += last ? Math.min((now - last) / 1000, 0.1) : 0; last = now; if (!open && asked && t >= 1.65) open = t;
    const k = ease(0.05, 1.75, t), out = open ? clamp((t - open) / 0.85) : 0, M = camera(mix(1.5, portrait ? 0.86 : 0.62, k), mix(-0.42, 0.16, ease(0, 2.6, t)), mix(9.6, 7.4, k) - 1.5 * out * out - 0.12 * t, mix(0.2, 0.75, k), mix(0, -0.9, k)), grow = mix(0.34, 1, ease(0, 1.5, t)), level = open ? mix(-0.01, 1.02, out * out * (1.6 - 0.6 * out)) : -1;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const [P, vao, draw] of [[land, A, () => gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0)], [way, B, () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, RN * 2)]]) {
      gl.useProgram(P()); gl.bindVertexArray(vao); gl.uniformMatrix4fv(P('m'), false, M); gl.uniform1f(P('grow'), grow); gl.uniform1f(P('tall'), TALL * mix(0.55, 1, k)); gl.uniform1f(P('level'), level); gl.uniform3fv(P('hot'), C[4]);
      if (P === land) { ['c0', 'c1', 'c2', 'c3'].forEach((q, i) => gl.uniform3fv(P(q), C[i])); gl.uniform1f(P('rows'), 19); } else gl.uniform1f(P('done'), ease(-0.75, 1.6, t)); draw();
    }
    if (first) { first = false; tell('on'); } if (out >= 1) return tell('done'); next(frame);
  };
  next(frame); return () => { asked = true; };
}
let go; self.onmessage = (e) => { if (e.data === 'open') return go && go(); const { canvas, w, h, dark } = e.data; try { go = start(canvas, w, h, dark, (m) => self.postMessage(m)); } catch (x) { console.error(x); self.postMessage('no'); } };
