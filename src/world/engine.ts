import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { ride } from './ride';
import { FINAL, ink, shadowOnly, U } from './ink';
import { clamp, END, heading, mix, roadX, roadY, smooth, STOP } from './route';
import { breathe, FIRE, growth, horizon, land, landmarks } from './things';


type V3 = [number, number, number];
// Where the camera stands, measured from the bike: right, up, ahead. Then what it looks at.
interface Shot { s: number; from: V3; to: V3; fov?: number; phone?: { from: V3; to: V3; fov?: number } }
const SHOTS: Shot[] = [
  { s: 0, from: [3.5, 1.15, 5.4], to: [1.2, 1.9, -3], fov: 42, phone: { from: [2.0, 1.3, 7.2], to: [0.5, 2.6, -3], fov: 52 } },
  { s: 34, from: [4.6, 1.35, 0.6], to: [0, 1.0, 0.2], fov: 44 },
  { s: 78, from: [2.6, 2.0, -5.8], to: [-0.2, 1.7, 9], fov: 50 },
  { s: 150, from: [1.6, 1.9, -6.4], to: [0, 3.2, 14], fov: 54 },
  { s: STOP['mr-video'], from: [-0.4, 1.5, -7.6], to: [0, 7.6, 12], fov: 64 },
  { s: 262, from: [-4.2, 1.1, -1.2], to: [0.5, 1.4, 4], fov: 50 },
  { s: STOP['case-diary'], from: [-3.2, 1.5, -7.4], to: [2.2, 5.0, 10], fov: 58 },
  { s: 412, from: [3.8, 2.8, -5.2], to: [0, 1.4, 10], fov: 52 },
  { s: STOP.protoflow, from: [0.2, 2.1, -8.6], to: [0, 3.6, 12], fov: 58 },
  { s: 575, from: [6.5, 5.2, -7], to: [0, 0.6, 18], fov: 54 },
  { s: STOP.sevasetu, from: [17, 5.5, -15], to: [0, 1.6, 7], fov: 52, phone: { from: [17, 7, -19], to: [0, 1.6, 6], fov: 64 } },
  { s: 725, from: [2.8, 2.0, -6], to: [0, 1.6, 10], fov: 52 },
  { s: STOP.croporia, from: [-9.5, 8.6, -12.5], to: [1.5, 0.2, 10], fov: 56 },
  { s: 885, from: [-2.8, 1.7, -5.8], to: [0, 1.5, 9], fov: 52 },
  { s: STOP['deep-dehazing'], from: [2.4, 1.9, -7.2], to: [-0.6, 4.6, 16], fov: 58 },
  { s: 1052, from: [-2.4, 1.7, -6.0], to: [0.6, 2.0, 12], fov: 52 },
  { s: STOP.stones, from: [0.4, 1.9, -7.2], to: [0, 2.6, 12], fov: 56 },
  { s: 1180, from: [3.6, 1.6, -5.4], to: [0, 1.6, 9], fov: 50 },
  { s: 1240, from: [2.4, 2.4, -6], to: [0, 3, 14], fov: 50 },
  { s: END, from: [-0.1, 2.0, -4.4], to: [0.15, 2.65, 8], fov: 50, phone: { from: [1.0, 2.2, -7.4], to: [1.0, 2.9, 8], fov: 60 } },
];

/** Upright screens see less to the sides, so the camera steps in line with the bike and back */
const narrow = (a: Shot) => ({ from: [a.from[0] * 0.55, a.from[1] * 1.15, a.from[2] * 1.25] as V3, to: a.to, fov: (a.fov ?? 50) * 1.2 });

export async function openWorld(canvas: HTMLCanvasElement, jobs: { name: string; role: string; years: string }[], ready: () => void) {
  const phone = matchMedia('(max-width: 860px), (pointer: coarse)').matches;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
  gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  gl.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.12, 2600);
  const [gltf] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/world/cast.glb'),
    ...['--font-display', '--font-tag'].map((f) => document.fonts.load(`700 60px ${getComputedStyle(document.documentElement).getPropertyValue(f)}`, 'Forage').catch(() => [])),
  ]);
  const paint = ink(), cast = new Map<string, THREE.Mesh>();
  gltf.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = paint; cast.set(m.name, m); } });

  // Bike, rider and dog. In the file they face +x.
  const bike = new THREE.Group(), tilt = new THREE.Group(), crew = new THREE.Group();
  const part = (n: string) => { const m = cast.get(n)!.clone(); return m; };
  const steer = part('steer'), wheelF = part('wheelF'), wheelR = part('wheelR'), rider = part('rider'), dog = part('dog'), ears = part('dogears');
  const front = new THREE.Group(); front.position.copy(steer.position); wheelF.position.sub(front.position); steer.position.set(0, 0, 0); front.add(steer, wheelF);
  crew.add(rider, dog, ears); tilt.add(part('bike'), front, wheelR, crew); bike.add(tilt); bike.traverse((o) => o.layers.enable(1)); scene.add(bike);
  // A scarf made of one strip of cloth
  const cloth = new THREE.PlaneGeometry(0.62, 0.09, 12, 1).translate(-0.31, 0, 0); { const n = cloth.attributes.position.count, c = new Float32Array(n * 4); const t = new THREE.Color('#ff5a1c'); for (let i = 0; i < n; i++) c.set([t.r, t.g, t.b, 1], i * 4); cloth.setAttribute('color', new THREE.BufferAttribute(c, 4)); }
  const scarf = new THREE.Mesh(cloth, paint); scarf.position.set(-0.12, 1.53, 0); crew.add(scarf); const rest = cloth.attributes.position.array.slice();

  await land(scene);
  growth(scene, phone); await breathe();
  const peaks = horizon(); scene.add(peaks); await breathe();
  const moving = landmarks(scene, cast, jobs);
  scene.traverse((o) => { if (!(o as THREE.InstancedMesh).isInstancedMesh && o !== bike) o.updateMatrixWorld(); });

  // Sun shadow
  const shadow = new THREE.WebGLRenderTarget(1024, 1024, { depthTexture: new THREE.DepthTexture(1024, 1024) }), lightCam = new THREE.OrthographicCamera(-30, 30, 30, -30, 1, 220);
  lightCam.layers.set(1); U.uShadow.value = shadow.depthTexture;

  // Two buffers: the drawing, and what the outlines need to know about it
  const target = new THREE.WebGLRenderTarget(4, 4, { count: 2, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  target.textures[0].minFilter = target.textures[0].magFilter = THREE.LinearFilter;
  const fu = { ...U, tCol: { value: target.textures[0] }, tGeo: { value: target.textures[1] }, uRes: { value: new THREE.Vector2() }, uPen: { value: 1 }, uBlot: { value: 0 }, uHaze: { value: 0 }, uRay: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() } };
  const last = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: fu, vertexShader: 'out vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FINAL }));
  last.frustumCulled = false; const stage = new THREE.Scene(); stage.add(last); const flat = new THREE.Camera();

  let quality = 1, w = 1, h = 1, frame = 0, before = 0, time = 0, slow = 0, count = 0, dead = false;
  const size = () => {
    w = innerWidth; h = canvas.clientHeight || innerHeight; const k = Math.min(devicePixelRatio, phone ? 1.6 : 1.5) * quality;
    gl.setPixelRatio(1); gl.setSize(Math.round(w * k), Math.round(h * k), false); target.setSize(Math.round(w * k), Math.round(h * k)); fu.uRes.value.set(w * k, h * k); fu.uPen.value = Math.max(0.85, k * (phone ? 0.95 : 1.05)); cam.aspect = w / h;
  };
  const F = new THREE.Vector3(), T = new THREE.Vector3(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
  const put = (o: THREE.Vector3, s: number, [r, u, f]: V3) => { const p = Math.min(s, END), hd = heading(p); o.set(roadX(p) + Math.cos(hd) * r + Math.sin(hd) * f, roadY(p) + u, -p + Math.sin(hd) * r - Math.cos(hd) * f); };
  let wipe = -1, turn = 0, at = ride.target, night = ride.night, tiltNow = 0, sx = 0, sy = 0;

  const draw = (now: number) => {
    if (dead) return;
    frame = ride.still ? 0 : requestAnimationFrame(draw);
    if (ride.slow && !ride.still && count > 4 && wipe < 0 && now - before < 48) return;
    const dt = clamp((now - before) / 1000, 0, 0.1); before = now; if (ride.resting && count > 2) return; count++; time += ride.still ? 0 : dt;
    // The bike has weight: it catches up with your scrolling instead of copying it
    const gap = ride.target - at; if (Math.abs(gap) > 300 && wipe < 0 && !ride.still && count > 3) { wipe = 0; turn = 0; }
    let move = ride.still || count < 3 ? gap : wipe >= 0 ? 0 : gap * (1 - Math.exp(-dt * 3.4));
    if (wipe >= 0) { wipe += dt / 0.95; if (wipe > 0.5 && !turn) { turn = 1; at = ride.target; } if (wipe > 1) wipe = -1; } // far jumps are cut behind a spill of ink
    if (count < 3) { at = ride.target; move = 0; } at += move; ride.at = at;
    const v = clamp(move / Math.max(dt, 0.004), -60, 60); ride.speed = mix(ride.speed, v, 0.12);
    night = ride.still || ride.snap ? ride.night : mix(night, ride.night, 1 - Math.exp(-dt * 3)); ride.snap = false; const late = Math.max(night, Number(at > 1239)); U.uNight.value = late;
    const s = Math.min(at, 1262), hd = heading(s), curve = (heading(s + 3) - heading(s - 3)) / 6, fast = clamp(Math.abs(ride.speed) / 26);
    tiltNow = mix(tiltNow, clamp(curve * 26, -0.42, 0.42) * fast, 0.08); const buzz = ride.still ? 0 : Math.sin(time * 38) * 0.0022, bump = fast * (Math.sin(time * 13) * 0.012 + Math.sin(time * 7.3) * 0.016);
    bike.position.set(roadX(s) + Math.cos(hd) * 0.4, roadY(s) + 0.05 + buzz + bump, -s + Math.sin(hd) * 0.4); bike.rotation.y = Math.PI / 2 - hd + 0.42 * (1 - smooth(0, 16, at)); tilt.rotation.x = tiltNow; tilt.rotation.z = Math.atan((roadY(s + 0.8) - roadY(s - 0.8)) / 1.6) + bump * 0.4;
    wheelF.rotation.z = -s / 0.365; wheelR.rotation.z = -s / 0.335; front.rotation.y = -clamp(curve * 12, -0.3, 0.3);
    dog.rotation.x = Math.sin(time * 1.1) * 0.02; ears.rotation.z = fast * (0.25 + Math.sin(time * 21) * 0.13) + Math.sin(time * 2.3) * 0.03; bike.visible = at < 1240;
    { const p = cloth.attributes.position; for (let i = 0; i < p.count; i++) { const x = -rest[i * 3], drop = (1 - fast) * x * 0.75; p.setXYZ(i, -x * (0.45 + fast * 0.55), rest[i * 3 + 1] - drop + Math.sin(time * (5 + fast * 14) + x * 11) * x * 0.16, Math.cos(time * (4 + fast * 9) + x * 8) * x * 0.2); } p.needsUpdate = true; cloth.computeVertexNormals(); }

    // Camera
    let i = 0; while (i < SHOTS.length - 2 && SHOTS[i + 1].s < at) i++;
    const A = SHOTS[i], B = SHOTS[i + 1], t = smooth(A.s, B.s, at), tall = w < h, pa = tall ? A.phone ?? narrow(A) : A, pb = tall ? B.phone ?? narrow(B) : B;
    const lerp = (p: V3, q: V3): V3 => [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)];
    const ref = at > 1240 ? END : Math.min(at, 1262), g = lerp(pa.from, pb.from), l = lerp(pa.to, pb.to); put(F, ref, at > 1240 ? ([pb.from[0] + (END - at) * 0.05, pb.from[1] + (END - at) * 0.02, pb.from[2] - (END - at) * 0.07] as V3) : g); put(T, ref, at > 1240 ? pb.to : l);
    const drift = ride.still ? 0 : 1; F.x += Math.sin(time * 0.5) * 0.05 * drift; F.y += Math.sin(time * 0.7) * 0.035 * drift + (tall ? 0.25 : 0);
    cam.position.copy(F); cam.up.set(Math.sin(tiltNow * 0.22), 1, 0); cam.lookAt(T); cam.fov = mix(pa.fov ?? 50, pb.fov ?? 50, t) * 1 + fast * 3.5;
    sx = mix(sx, ride.shiftX, ride.still ? 1 : 0.05); sy = mix(sy, ride.shiftY, ride.still ? 1 : 0.05); cam.setViewOffset(w, h, sx * w, sy * h, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    U.uSpan.value = fu.uRes.value.y / (2 * Math.tan((cam.fov * Math.PI) / 360)); peaks.position.set(cam.position.x, roadY(at) * 0.92, cam.position.z);

    // The sun starts behind you, then leads the way
    const az = at < 130 ? mix(0.12, Math.PI + 0.24, smooth(20, 118, at)) : at > 1240 ? Math.PI - 0.78 : Math.PI + 0.24 - smooth(200, 1100, at) * 0.45, el = at > 1240 ? 0.34 : 0.17 + smooth(0, 700, at) * 0.07 - smooth(900, 1200, at) * 0.10;
    U.uSunAt.value.set(Math.sin(az), el, Math.cos(az)); const la = at < 130 ? mix(-1.75, 1.75, smooth(20, 118, at)) + Math.PI : 1.75 + Math.PI; U.uLight.value.set(Math.sin(la), 0.95, Math.cos(la)).normalize();
    U.uTime.value = time; put(U.uLamp.value, s, [0.4, 0.98, 0.72]); put(a3, s, [0.4, 0.4, 12]); U.uLampDir.value.subVectors(a3, U.uLamp.value).normalize(); if (at > 1240) U.uLamp.value.y = -999;
    U.uFire.value.copy(FIRE); U.uFireOn.value = Number(at > 1200); fu.uHaze.value = smooth(893, 935, at) * (1 - smooth(944, 972, at)); U.uFog.value = mix(0.0019, 0.0030, late) + fu.uHaze.value * 0.01; fu.uBlot.value = Math.max(smooth(1221, 1238, at) * (1 - smooth(1241, 1258, at)), wipe < 0 ? 0 : smooth(0, 0.45, wipe) * (1 - smooth(0.55, 1, wipe)));
    fu.uRay.value.copy(cam.projectionMatrixInverse).premultiply(cam.matrixWorld); fu.uEye.value.copy(cam.position);
    if (!ride.still) moving.tick(time, at); else moving.tick(3, at);

    put(b3, ref, [0, 0, 12]); lightCam.position.copy(b3).addScaledVector(U.uLight.value, 100); lightCam.lookAt(b3); lightCam.updateMatrixWorld(); U.uShadowMat.value.multiplyMatrices(lightCam.projectionMatrix, lightCam.matrixWorldInverse);
    scene.overrideMaterial = shadowOnly; gl.setRenderTarget(shadow); gl.clear(); gl.render(scene, lightCam); scene.overrideMaterial = null;
    gl.setRenderTarget(target); gl.setClearColor(0xffffff, 1); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(null); gl.render(stage, flat);
    if (count === 2 || ride.still) ready();
    // Draw smaller when the device cannot keep up
    if (count > 40 && !ride.still) { slow = mix(slow, dt * 1000, 0.04); if (slow > 25 && quality > 0.5 && count % 60 === 0) { quality *= 0.84; slow = 16; size(); } }
  };
  const kick = () => { cancelAnimationFrame(frame); if (!document.hidden) { before = performance.now(); frame = requestAnimationFrame(draw); } };
  const resize = () => { size(); if (ride.still) kick(); };
  size();
  // Compiled ahead of the first frame, for the exact targets they will draw to, so nothing stalls later
  gl.setRenderTarget(null); const sky = gl.compileAsync(stage, flat); gl.setRenderTarget(target); const world = gl.compileAsync(scene, cam); scene.overrideMaterial = null;
  await Promise.all([sky, world]).catch(() => {});
  scene.traverse((o) => { const map = ((o as THREE.Mesh).material as THREE.ShaderMaterial)?.uniforms?.uMap?.value; if (map) gl.initTexture(map); }); await breathe(); if (dead) return () => {}; kick();
  addEventListener('resize', resize); document.addEventListener('visibilitychange', kick); addEventListener('world:draw', kick);
  if (process.env.NODE_ENV !== 'production') Object.assign(window, { world: { gl, scene, cam, ride, info: gl.info } });
  return () => { dead = true; cancelAnimationFrame(frame); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', kick); removeEventListener('world:draw', kick); gl.dispose(); };
}
