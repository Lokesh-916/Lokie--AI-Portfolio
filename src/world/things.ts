import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { frameArt, label, mural, stoneFace } from './draw';
import { ink } from './ink';
import { clamp, END, gorge, ground, heading, mix, mountainSide, noise, plateau, roadX, roadY, smooth, STOP, terraces } from './route';

type P3 = [number, number, number];
const tone = new THREE.Color();
let seed = 7;
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

/** Collects simple shapes into one mesh, so a whole landmark is a single draw */
class Kit {
  parts: THREE.BufferGeometry[] = [];
  add(g: THREE.BufferGeometry, colour: string | number, p: P3 = [0, 0, 0], r: P3 = [0, 0, 0], s: P3 = [1, 1, 1], ao = 1) {
    let q = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k);
    q = q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
    tone.set(colour);
    const n = q.attributes.position.count, c = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) c.set([tone.r, tone.g, tone.b, ao], i * 4);
    q.setAttribute('color', new THREE.BufferAttribute(c, 4));
    this.parts.push(q);
    return this;
  }
  box(p: P3, s: P3, colour: string | number, r: P3 = [0, 0, 0], ao = 1) { return this.add(new THREE.BoxGeometry(1, 1, 1), colour, p, r, s, ao); }
  rod(a: P3, b: P3, w: number, colour: string | number, sides = 6, w2 = w) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(w2, w, d.length(), sides);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    return this.add(g, colour, A.add(B).multiplyScalar(0.5).toArray() as P3);
  }
  geometry() { return mergeGeometries(this.parts)!; }
  mesh(o: Parameters<typeof ink>[0] = {}) { return new THREE.Mesh(this.geometry(), ink(o)); }
}

const tinted = (g: THREE.BufferGeometry, colour: string | number) => new Kit().add(g, colour).geometry();
export const onRoad = (s: number, side = 0, up = 0) => { const h = heading(s); return new THREE.Vector3(roadX(s) + Math.cos(h) * side, roadY(s) + up, -s + Math.sin(h) * side); };
const onGround = (s: number, side: number, up = 0) => { const p = onRoad(s, side); p.y = ground(p.x, -p.z) + up; return p; };
const place = <T extends THREE.Object3D>(o: T, p: THREE.Vector3, turn: number) => { o.position.copy(p); o.rotation.y = turn; return o; };
const instanced = (g: THREE.BufferGeometry, m: THREE.Material, at: { p: THREE.Vector3; r?: P3; s: P3 | number; c?: string | number }[]) => {
  const mesh = new THREE.InstancedMesh(g, m, at.length), M = new THREE.Matrix4(), q = new THREE.Quaternion();
  at.forEach((a, i) => { M.compose(a.p, q.setFromEuler(new THREE.Euler(...(a.r ?? [0, 0, 0]))), typeof a.s === 'number' ? new THREE.Vector3(a.s, a.s, a.s) : new THREE.Vector3(...a.s)); mesh.setMatrixAt(i, M); mesh.setColorAt(i, tone.set(a.c ?? '#ffffff')); });
  return mesh;
};
/** Splits a scattered set along the road so what is behind you is not drawn */
const scatter = (root: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, at: Parameters<typeof instanced>[2], shadow = true) => {
  const rows = new Map<number, typeof at>();
  for (const a of at) { const k = Math.floor(-a.p.z / 110); if (!rows.has(k)) rows.set(k, []); rows.get(k)!.push(a); }
  for (const row of rows.values()) { const x = instanced(g, m, row); x.computeBoundingSphere(); if (shadow) x.layers.enable(1); root.add(x); }
};
const caster = <T extends THREE.Object3D>(o: T) => { o.traverse((c) => c.layers.enable(1)); return o; };

const LAND = { grass: '#96a05c', moss: '#6d7d4a', sand: '#dcb98a', rock: '#a97c5b', snow: '#f7f1e6', crop: '#8fa650', gold: '#d9a441', wall: '#a7805d', bed: '#b99c7f' };

/** Lets the page answer clicks while the world is being built */
export const breathe = () => new Promise<void>((r) => setTimeout(r));

export async function land(root: THREE.Object3D) {
  const side: number[] = []; for (let i = -24; i <= 24; i++) side.push(Math.sign(i) * (Math.abs(i) < 5 ? Math.abs(i) * 1.15 : 5.75 + ((Math.abs(i) - 5) / 19) ** 1.7 * 120));
  const c = new THREE.Color(), d = new THREE.Color();
  for (let a = -170; a < END + 150; a += 70) {
    await breathe();
    const rows = 29, pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (let i = 0; i < rows; i++) {
      const s = a + i * 2.5, mid = roadX(s), tall = side.map((e) => ground(mid + e, s));
      for (const [j, e] of side.entries()) {
        const l = Math.max(j - 1, 0), r = Math.min(j + 1, side.length - 1), x = mid + e, y = tall[j], slope = Math.abs(tall[r] - tall[l]) / (side[r] - side[l]);
        pos.push(x, y, -s);
        const wild = noise(x * 0.05 + 9, s * 0.05), high = smooth(780, 1130, s + (wild - 0.5) * 160), t = terraces(s) * smooth(4.6, 6.5, Math.abs(e));
        c.set(LAND.grass).lerp(d.set(LAND.moss), smooth(0.4, 0.75, wild)).lerp(d.set(LAND.sand), smooth(260, 620, s + (wild - 0.5) * 260) * 0.85);
        c.lerp(d.set(LAND.rock), smooth(0.55, 1.05, slope)).lerp(d.set(LAND.snow), high * smooth(1.5, 0.5, slope) * smooth(5, 9, Math.abs(e)));
        if (t > 0) c.lerp(d.set(slope > 0.7 ? LAND.wall : noise(Math.floor(y / 1.5) * 3.1, Math.floor(s / 21)) > 0.5 ? LAND.crop : LAND.gold), t);
        c.lerp(d.set(LAND.bed), gorge(s) * smooth(-22, -34, y - roadY(s)));
        col.push(c.r, c.g, c.b, 1);
      }
    }
    const w = side.length;
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < w - 1; j++) {
      const k = i * w + j, s = a + (i + 0.5) * 2.5;
      if (gorge(s) > 0.02 && Math.abs(side[j] + side[j + 1]) / 2 < 0) continue;
      idx.push(k, k + 1, k + w, k + 1, k + w + 1, k + w);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    g.setIndex(idx); g.computeVertexNormals();
    root.add(new THREE.Mesh(g, LANDMAT));
  }
  // The road itself, a thin slab so it can cross the gorge
  for (let a = -170; a < END - 14; a += 120) {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], n = 61;
    for (let i = 0; i < n; i++) { const s = Math.min(a + i * 2, END - 14); for (const [e, y] of [[-3.5, -0.5], [-3.4, 0.05], [3.4, 0.05], [3.5, -0.5]]) { const p = onRoad(s, e, y); pos.push(p.x, p.y, p.z); uv.push(e / 3.4, s); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 3; j++) { const k = i * 4 + j; idx.push(k, k + 1, k + 4, k + 1, k + 5, k + 4); }
    const g = new THREE.BufferGeometry(); tone.set('#6b5f58');
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: pos.length / 3 }, () => [tone.r, tone.g, tone.b, 1]).flat(), 4)); g.setIndex(idx); g.computeVertexNormals();
    root.add(new THREE.Mesh(g, ROADMAT));
  }
}
const LANDMAT = ink(), ROADMAT = ink({ road: true });

/** Peaks on the horizon. They travel with you, so they never come closer. */
export function horizon() {
  const n = 420, rows = 16, pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color(), d = new THREE.Color();
  const fold = (x: number, y: number) => { let h = 0, a = 0.6, f = 1; for (let i = 0; i < 5; i++) { const k = 1 - Math.abs(noise(x * f + i * 13.7, y * f + i * 5) * 2 - 1); h += k * k * a; a *= 0.47; f *= 2.05; } return h; };
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, X = Math.sin(a) * 5, Y = Math.cos(a) * 5, crest = 60 + (fold(X + 20, Y + 20) ** 1.5) * 250;
    for (let j = 0; j <= rows; j++) {
      const t = j / rows, r = 640 + t * 330, spur = fold(X * 2.6 + 40, Y * 2.6 + t * 1.8 + 40), y = -170 + (crest + 170) * t ** 0.8 * (0.84 + 0.16 * mix(spur * 1.2, 1, t * t));
      pos.push(Math.sin(a) * r * (1 + (spur - 0.5) * 0.05 * (1 - t)), y, Math.cos(a) * r);
      c.set('#b58f73').lerp(d.set('#8c8379'), noise(X * 2, t * 4) * 0.7).lerp(d.set('#fbf6ec'), smooth(62, 118, y + (spur - 0.5) * 90));
      col.push(c.r, c.g, c.b, 1);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const k = i * (rows + 1) + j; idx.push(k, k + 1, k + rows + 1, k + 1, k + rows + 2, k + rows + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, ink()); m.frustumCulled = false; return m;
}

export function growth(root: THREE.Object3D, light: boolean) {
  const pine = new Kit().rod([0, -0.4, 0], [0, 1, 0], 0.13, '#5a3a26', 5);
  for (const [y, r, h, a] of [[1.45, 1.25, 1.7, 0.75], [2.45, 1.0, 1.55, 0.85], [3.4, 0.74, 1.4, 0.95], [4.25, 0.46, 1.2, 1]]) pine.add(new THREE.ConeGeometry(r, h, 8, 1), '#ffffff', [0, y, 0], [0, y, 0], [1, 1, 1], a);
  const pg = pine.geometry(); { const c = pg.attributes.color; for (let i = 0; i < c.count; i++) if (c.getX(i) < 0.9) c.setXYZ(i, 0.5, 0.35, 0.25); }
  const rock = new THREE.IcosahedronGeometry(1, 1); { const p = rock.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.72 + 0.5 * noise(x * 1.7 + 5 + z, y * 1.7 + 5); p.setXYZ(i, x * k, y * k * 0.8, z * k); } }
  const blade = new Kit(); for (let i = 0; i < 5; i++) blade.add(new THREE.ConeGeometry(0.045, 0.62, 3), '#ffffff', [Math.cos(i * 1.3) * 0.13, 0.26, Math.sin(i * 1.3) * 0.13], [Math.sin(i * 1.3) * 0.35, 0, -Math.cos(i * 1.3) * 0.35]);
  const trees: Parameters<typeof instanced>[2] = [], rocks: typeof trees = [], grass: typeof trees = [], kerb: typeof trees = [], crops: typeof trees = [];
  const busy = (s: number, d: number) => gorge(s) > 0 || plateau(s) > 0 || terraces(s) > 0.02 || (Math.abs(s - 190) < 26 && Math.abs(d) < 26) || (Math.abs(s - 335) < 20 && Math.abs(d) < 22) || (s > 440 && s < 530 && Math.abs(d) < 11) || (s > 1040 && s < 1185 && Math.abs(d) < 15) || (s < 14 && s > -40 && Math.abs(d) < 24);
  for (let i = 0, n = light ? 750 : 1500; i < n; i++) {
    const s = rnd(-150, 1200), d = (rnd() > 0.5 ? 1 : -1) * (7.5 + rnd() ** 1.6 * 88), thick = 1 - smooth(250, 760, s) * 0.88;
    if (busy(s, d) || rnd() > thick || noise(s * 0.03 + 3, d * 0.03) < 0.36) continue;
    const p = onGround(s, d, -0.25); trees.push({ p, r: [rnd(-0.04, 0.04), rnd(0, 6), rnd(-0.04, 0.04)], s: rnd(0.75, 1.9), c: ['#5f7a4d', '#4d6b4c', '#7b8a4e', '#3f5d49', '#a5823f'][Math.floor(rnd(0, 4.25))] });
  }
  for (let i = 0; i < 520; i++) { const s = rnd(-120, 1230), d = (rnd() > 0.5 ? 1 : -1) * (6.2 + rnd() ** 2 * 60); if (busy(s, d)) continue; const k = rnd(0.25, 1) ** 2 * 2.6 + 0.2; rocks.push({ p: onGround(s, d, k * 0.12), r: [rnd(0, 3), rnd(0, 6), rnd(0, 3)], s: [k * rnd(0.8, 1.4), k, k * rnd(0.8, 1.3)], c: ['#b18a6a', '#9c7d66', '#c8a27c', '#8f8178'][Math.floor(rnd(0, 4))] }); }
  for (let i = 0, n = light ? 900 : 2200; i < n; i++) { const s = rnd(-60, 1200), d = (rnd() > 0.5 ? 1 : -1) * (4.3 + rnd() ** 2 * 20); if (gorge(s) > 0 || terraces(s) > 0.3) continue; grass.push({ p: onGround(s, d, -0.03), r: [0, rnd(0, 6), 0], s: rnd(0.6, 1.6), c: ['#7d8a45', '#b89a4c', '#5f7443'][Math.floor(rnd(0, 3))] }); }
  for (let s = -60, k = 0; s < 1225; s += 3.4, k++) { const m = mountainSide(s); if (gorge(s) > 0 || Math.abs(m) < 0.25 || (s > -30 && s < 12)) continue; const d = -Math.sign(m) * 4.35, p = onRoad(s, d); kerb.push({ p: p.setY(roadY(s) + 0.28), r: [0, -heading(s), 0], s: [0.3, 0.56, 1.05], c: k % 2 ? '#f7f1e4' : '#2b2420' }); }
  for (let s = 735; s < 882; s += light ? 1.6 : 1.15) for (let a = 5.8; a < (light ? 24 : 40); a += light ? 1.35 : 0.95) for (const e of [-1, 1]) {
    const x = roadX(s) + e * a, y = ground(x, s), slope = Math.abs(ground(x + 0.5, s) - ground(x - 0.5, s)); if (slope > 0.22) continue;
    const green = noise(Math.floor((y - 0.2) / 1.5) * 3.1, Math.floor(s / 21)) > 0.5; crops.push({ p: new THREE.Vector3(x, y - 0.05, -s), r: [0, rnd(0, 6), 0], s: rnd(0.8, 1.25), c: green ? '#5f8a3f' : '#d08d25' });
  }
  scatter(root, pg, ink({ both: false }), trees); scatter(root, tinted(rock, '#ffffff'), ink({ flat: true, both: false }), rocks); scatter(root, blade.geometry(), ink({ both: false }), grass, false); scatter(root, tinted(new THREE.BoxGeometry(1, 1, 1), '#ffffff'), ink({ both: false }), kerb); scatter(root, blade.geometry(), ink({ both: false }), crops, false);
}

const FLAGS = ['#2f6f9f', '#f7f1e4', '#c8371b', '#3f7d4f', '#f2b01e'];
/** A string of flags that hangs and moves in the wind */
function flags(a: THREE.Vector3, b: THREE.Vector3, sag: number, n: number, size = 0.62) {
  const k = new Kit(), at = (t: number) => a.clone().lerp(b, t).setY(mix(a.y, b.y, t) - sag * 4 * t * (1 - t)), turn = Math.atan2(-(b.z - a.z), b.x - a.x);
  for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n), g = new THREE.PlaneGeometry(size, size * 1.15); const uv = g.attributes.uv; for (let j = 0; j < 4; j++) uv.setY(j, 1 - uv.getY(j)); k.add(g, FLAGS[i % 5], [p.x, p.y - size * 0.55, p.z], [0, turn, 0]); }
  for (let i = 0; i < 12; i++) { const p = at(i / 12), q = at((i + 1) / 12); k.rod(p.toArray() as P3, q.toArray() as P3, 0.018, '#3a2a20', 3); }
  return k.mesh({ flap: 0.09 });
}
const board = (map: THREE.Texture, w: number, h: number, cut = false) => new THREE.Mesh(tinted(new THREE.PlaneGeometry(w, h), '#ffffff'), ink({ map, cut, glow: 2 }));

export interface Moving { tick(t: number, s: number): void }
type Job = { name: string; role: string; years: string };

export function landmarks(root: THREE.Object3D, cast: Map<string, THREE.Mesh>, jobs: Job[]): Moving {
  const ticks: ((t: number, s: number) => void)[] = [];
  const near = (at: number, reach: number, fn: (t: number, s: number) => void) => { fn(3, at); ticks.push((t, s) => { if (Math.abs(s - at) < reach) fn(t, s); }); };

  // The name, standing in the field behind you
  { const sign = ink({ glow: 2 }), g = new THREE.Group(); let x = 0; const H = 4.0, tall = innerWidth < innerHeight, rows: THREE.Mesh[][] = tall ? [[], []] : [[]];
    for (let i = 0; i < 6; i++) { const src = cast.get(`letter${i}`)!; const m = new THREE.Mesh(src.geometry, sign); rows[tall && i > 2 ? 1 : 0].push(m); }
    rows.forEach((row, r) => { x = 0; const made = row.map((m) => { const o = cast.get(`letter${rows.flat().indexOf(m)}`)!; m.matrixAutoUpdate = true; m.scale.copy(o.scale); m.quaternion.copy(o.quaternion); m.position.set(0, 0, 0); const b = new THREE.Box3().setFromObject(m), k = (H * (tall ? 0.62 : 1)) / (b.max.y - b.min.y); const box = new THREE.Group(); m.position.set(-b.min.x, -Math.max(b.min.y, 0), 0); box.add(m); box.scale.set(k, k, k * 1.25); box.position.x = x; x += (b.max.x - b.min.x) * k + H * 0.075; return box; }); made.forEach((b) => { b.position.x -= x / 2; b.position.y = tall ? (1 - r) * H * 0.7 : 0; g.add(b); }); });
    const p = onRoad(0); p.add(new THREE.Vector3(tall ? -10.6 : -10.4, tall ? 6.8 : 5.3, 23)); place(g, p, Math.PI - 0.30);
    const legs = new Kit(), wide = g.children.map((b) => b.position.x); for (const [i, at] of wide.entries()) if (!tall || i > 2) for (const e of [0.6, 2.4]) legs.rod([at + e, -9, -0.5], [at + e, 0.4, 0], 0.13, '#5a3a26', 6).rod([at + e, -9, -3], [at + e, 1.6, -0.2], 0.1, '#5a3a26', 6);
    legs.rod([wide[tall ? 3 : 0] - 0.4, 0, 0], [wide[5] + 3.6, 0, 0], 0.16, '#5a3a26', 6); g.add(legs.mesh()); caster(g); root.add(g); }

  // MR. Video: clips on a strip of film, shared between two towers
  { const s = STOP['mr-video'] + 14, h = heading(s), hold = place(new THREE.Group(), onRoad(s), -h), k = new Kit();
    for (const e of [-1, 1]) { const x = e * 11.5, y = ground(onRoad(s, x).x, s) - roadY(s); k.box([x, y + 8.5, 0], [5, 19, 5], '#3a2d26').box([x, y + 18.4, 0], [5.8, 0.8, 5.8], '#ff5a1c').box([x, y + 0.6, 0], [6, 2.4, 6], '#8c6a4f'); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) k.box([x + (j - 1) * 1.35, y + 5.3 + i * 1.75, 2.53], [0.95, 1.05, 0.08], rnd() > 0.35 ? '#ffe3a1' : '#5a463a'); k.rod([x, y + 18, 0], [x, y + 25, 0], 0.13, '#2b2420').rod([x - 1.1, y + 22, 0], [x + 1.1, y + 22, 0], 0.07, '#2b2420').add(new THREE.SphereGeometry(1.5, 12, 6, 0, 6.3, 0, 1.1), '#f7f1e4', [x + e * 1.4, y + 20.4, 0.6], [-1.1, 0, e * 0.5]); }
    hold.add(caster(k.mesh()));
    [-1, 1].forEach((e, i) => { const b = board(label(`Node ${i + 1}`, { bg: '#f7f1e4' }), 4.6, 1.45); b.position.set(e * 11.5, ground(onRoad(s, e * 11.5).x, s) - roadY(s) + 16.7, 2.62); hold.add(b); });
    const line = new THREE.CatmullRomCurve3([[-74, 26, 26], [-48, 13, 10], [-27, 25, -6], [-11.5, 21, 0], [0, 12.4, 4], [11.5, 21, 0], [27, 27, -8], [50, 15, 8], [76, 30, 20]].map((p) => new THREE.Vector3(...(p as P3))));
    const art = [frameArt('peaks', '#f6b36b'), frameArt('dog', '#f3e6d0'), frameArt('road', '#9fb8ae'), frameArt('eye', '#ff8a4c')], n = 60, sets = art.map((map) => { const m = new THREE.InstancedMesh(tinted(new THREE.PlaneGeometry(2.75, 1.9), '#ffffff'), ink({ map, glow: 2 }), n / 4); m.frustumCulled = false; m.layers.enable(1); hold.add(m); return m; });
    const M = new THREE.Matrix4(), side = new THREE.Vector3(), up = new THREE.Vector3(), out = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), pts = line.getSpacedPoints(400);
    near(s, 230, (t) => { for (let i = 0; i < n; i++) { const u = ((i / n + t * 0.012) % 1) * 399, a = Math.floor(u), f = u - a, p = pts[a], q = pts[a + 1]; side.subVectors(q, p).normalize(); out.crossVectors(side, Y).normalize(); up.crossVectors(out, side); if (out.z < 0) out.negate(); up.crossVectors(out, side); M.makeBasis(side, up, out).setPosition(mix(p.x, q.x, f), mix(p.y, q.y, f), mix(p.z, q.z, f)); sets[i % 4].setMatrixAt(Math.floor(i / 4), M); } sets.forEach((m) => { m.instanceMatrix.needsUpdate = true; }); });
    root.add(hold); }

  // Case Diary: a leaning tower of files, and the pages that got away
  { const s = STOP['case-diary'] + 12, e = -Math.sign(mountainSide(s)) || 1, base = onGround(s, e * 10.5, -0.4), g = place(new THREE.Group(), base, -heading(s) - e * 0.35), k = new Kit(); let y = 0, x = 0;
    const cover = ['#8a4a26', '#c8371b', '#b98a4e', '#5b4636', '#d9a441', '#2f5f58', '#a7603a'];
    for (let i = 0; i < 26; i++) { const t = rnd(0.42, 0.95), w = rnd(4.6, 6.2), d = rnd(3.6, 4.6), r = rnd(-0.16, 0.16); x += Math.sin(i * 0.55) * 0.17; const c = cover[i % 7]; k.box([x, y + t * 0.5, 0], [w * 0.95, t * 0.74, d * 0.95], '#f3e6d0', [0, r, 0]).box([x, y + t * 0.06, 0], [w, t * 0.12, d], c, [0, r, 0]).box([x, y + t * 0.94, 0], [w, t * 0.12, d], c, [0, r, 0]).box([x - Math.cos(r) * w * 0.49, y + t * 0.5, Math.sin(r) * w * 0.49], [0.14, t, d], c, [0, r, 0]); if (i % 3 === 0) k.box([x + rnd(-1.5, 1.5), y + t * 0.5, d * 0.5 + 0.05], [0.55, t * 0.5, 0.35], '#ff5a1c', [0, r, 0]); if (i % 5 === 2) k.box([x + 1, y + t * 0.5, 0], [0.22, t * 1.03, d * 1.03], '#c8371b', [0, r, 0]); y += t; }
    for (const [bx, bz, n] of [[-5.4, 1.4, 6], [5.6, 2.2, 4], [4.4, -3.4, 8]]) { let v = 0; for (let i = 0; i < n; i++) { const t = rnd(0.35, 0.7), r = rnd(-0.4, 0.4); k.box([bx, v + t / 2, bz], [2.9, t * 0.8, 2.3], '#f3e6d0', [0, r, 0]).box([bx, v + t * 0.95, bz], [3.1, 0.1, 2.5], cover[(i + n) % 7], [0, r, 0]); v += t; } }
    g.add(caster(k.mesh())); const b = board(label('505 hearings', { bg: '#f7f1e4', h: 120 }), 3.6, 0.84); b.position.set(-0.1, 3.05, 2.55); g.add(b);
    const n = 46, sheetG = new THREE.PlaneGeometry(0.75, 1, 2, 2), pages = new THREE.InstancedMesh(tinted(sheetG, '#fbf5e8'), ink(), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); pages.frustumCulled = false; g.add(pages);
    near(s, 200, (t) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + t * 0.22, up = ((i * 0.617 + t * 0.028) % 1); v.set(Math.cos(a) * (4 + up * 9), 2 + up * 21, Math.sin(a) * (4 + up * 8)); q.setFromEuler(E.set(Math.sin(t + i) * 1.2, a, Math.cos(t * 0.8 + i * 2))); pages.setMatrixAt(i, M.compose(v, q, one)); } pages.instanceMatrix.needsUpdate = true; });
    root.add(g); }

  // ProtoFlow: seven gates, each checked before the next. One stone is still being put back.
  { const stones = new Kit(), loose: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) { const s = STOP.protoflow - 26 + i * 11, h = heading(s), c = onRoad(s), R = 5.2, H = 3.2 + i * 0.35, turn = new THREE.Matrix4().makeRotationY(-h).setPosition(c), k = new Kit(), shade = ['#c99f76', '#b98a63', '#d8b48c'];
      for (const e of [-1, 1]) for (let j = 0; j < 5; j++) k.box([e * R, -0.6 + (j + 0.5) * (H + 0.6) / 5, 0], [1.35 + (j % 2) * 0.12, (H + 0.6) / 5 - 0.05, 1.5], shade[(i + j) % 3]);
      for (let j = 0; j < 13; j++) { if (i === 4 && j === 6) continue; const a = ((j + 0.5) / 13) * Math.PI; k.box([Math.cos(a) * R, H + Math.sin(a) * R, 0], [1.3, 1.22, 1.45], j === 6 ? '#ff5a1c' : shade[(j + i) % 3], [0, 0, a]); }
      const g = k.geometry().applyMatrix4(turn); stones.parts.push(g);
      const n = board(label(String(i + 1), { w: 128, h: 128, size: 104, ink: '#fbf3e4' }), 1.1, 1.1, true); n.position.set(0, H + R, 0.75).applyMatrix4(turn); n.rotation.y = -h; if (i !== 4) root.add(n);
      if (i === 4) { const m = new Kit().box([0, 0, 0], [1.3, 1.22, 1.45], '#ff5a1c').mesh(); m.position.set(0, H + R, 0).applyMatrix4(turn); m.rotation.y = -h; m.userData.y = m.position.y; loose.push(caster(m)); root.add(m); } }
    root.add(caster(stones.mesh()));
    const orbs = [0, 1, 2].map(() => { const m = new THREE.Mesh(tinted(new THREE.SphereGeometry(0.3, 14, 10), '#ffd27a'), ink({ glow: 1 })); root.add(m); return m; });
    near(STOP.protoflow, 190, (t) => { const w = (Math.sin(t * 0.7) + 1) / 2; loose[0].position.y = loose[0].userData.y + w * w * 2.6; loose[0].rotation.z = w * 0.5; orbs.forEach((o, i) => { const u = (t * 0.085 + i / 3) % 1, s = STOP.protoflow - 34 + u * 84; o.position.copy(onRoad(s, Math.sin(t + i * 2) * 1.6, 4.6 + Math.sin(t * 1.4 + i) * 0.5)); }); }); }

  // SevaSetu: "setu" means bridge
  { const a = 620, b = 680, k = new Kit(), T = 13;
    for (const s of [a, b]) for (const e of [-1, 1]) { const p = onRoad(s, e * 4.5); k.box([p.x, p.y + T / 2 - 8, p.z], [1.1, T + 16, 1.3], '#b5532a', [0, -heading(s), 0]).box([p.x, p.y + T + 0.2, p.z], [1.7, 0.7, 1.9], '#f2b01e', [0, -heading(s), 0]); if (e > 0) for (const y of [T - 1.4, T - 4.2]) k.rod(onRoad(s, -4.5, y).toArray() as P3, onRoad(s, 4.5, y).toArray() as P3, 0.34, '#b5532a', 6); }
    for (const e of [-1, 1]) { const at = (t: number) => { const s = mix(a, b, t); return onRoad(s, e * 4.5, 2.2 + (T - 2.4) * (2 * t - 1) ** 2); }; let last = at(0); for (let i = 1; i <= 24; i++) { const p = at(i / 24); k.rod(last.toArray() as P3, p.toArray() as P3, 0.13, '#3a2a20', 5); if (i < 24) k.rod(p.toArray() as P3, onRoad(mix(a, b, i / 24), e * 4.1, -0.2).toArray() as P3, 0.05, '#3a2a20', 4); last = p; }
      for (const [s0, s1] of [[a - 20, a], [b + 20, b]]) k.rod(onRoad(s0, e * 5.5, -0.5).toArray() as P3, onRoad(s1, e * 4.5, T).toArray() as P3, 0.13, '#3a2a20', 5);
      for (let i = 0; i < 30; i++) { const s = mix(a, b, i / 30), q = mix(a, b, (i + 1) / 30); for (const y of [0.55, 1.05]) k.rod(onRoad(s, e * 3.7, y).toArray() as P3, onRoad(q, e * 3.7, y).toArray() as P3, 0.045, '#5a3a26', 4); k.rod(onRoad(s, e * 3.7, -0.5).toArray() as P3, onRoad(s, e * 3.7, 1.1).toArray() as P3, 0.06, '#5a3a26', 4); }
      root.add(flags(onRoad(a, e * 4.4, T - 1), onRoad(b, e * 4.4, T - 1), 6.4, 44, 0.8)); }
    root.add(caster(k.mesh())); root.add(flags(onRoad(a, -4.5, T - 4), onRoad(a, 4.5, T - 4), 0.7, 11, 0.72));
    const river = new THREE.Mesh(tinted(new THREE.PlaneGeometry(300, 46, 1, 1).rotateX(-Math.PI / 2), '#8fb0ad'), ink()); river.position.copy(onRoad(650, 0, -36)); root.add(river); }

  // Croporia: a drone that looks after the terraces
  { const g = new THREE.Group(), k = new Kit().box([0, 0, 0], [0.7, 0.22, 0.5], '#f7f1e4').add(new THREE.SphereGeometry(0.16, 10, 8), '#ff5a1c', [0, -0.18, 0.12]); const props: THREE.Mesh[] = []; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { k.rod([0, 0, 0], [x * 0.75, 0.08, z * 0.6], 0.045, '#2b2420', 5); const m = new Kit().box([0, 0, 0], [0.85, 0.02, 0.09], '#2b2420').mesh(); m.position.set(x * 0.75, 0.2, z * 0.6); props.push(m); g.add(m); } g.add(caster(k.mesh())); g.scale.setScalar(1.7); root.add(g);
    near(STOP.croporia, 160, (t) => { g.position.copy(onRoad(STOP.croporia + 14 + Math.sin(t * 0.3) * 6, Math.sin(t * 0.42) * 9, 6.2 + Math.sin(t * 1.3) * 0.4)); g.rotation.set(0.1, Math.cos(t * 0.42) * 0.8, Math.cos(t * 0.42) * -0.2); props.forEach((p) => { p.rotation.y = t * 31; }); }); }

  // Where I have worked: kilometre stones, and a wall someone has painted
  jobs.forEach((j, i) => { const s = STOP.stones - 8 + i * 13, e = i % 2 ? 1 : -1, shape = new THREE.Shape(); shape.moveTo(-1.5, 0).lineTo(1.5, 0).lineTo(1.5, 3).absarc(0, 3, 1.5, 0, Math.PI, false).lineTo(-1.5, 0);
    const g = place(new THREE.Group(), onRoad(s, e * 5.5).setY(Math.max(roadY(s), ground(onRoad(s, e * 5.5).x, s)) - 0.1), -heading(s) - e * 0.24), k = new Kit().add(new THREE.ExtrudeGeometry(shape, { depth: 0.8, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 14 }), '#f7f1e4', [0, 0, -0.8]); g.add(caster(k.mesh()));
    const face = new THREE.ShapeGeometry(shape, 14), uv = face.attributes.uv; for (let v = 0; v < uv.count; v++) uv.setXY(v, uv.getX(v) / 3 + 0.5, uv.getY(v) / 4.5); const f = new THREE.Mesh(tinted(face, '#ffffff'), ink({ map: stoneFace(j.name, j.role, j.years), glow: 2 })); f.position.z = 0.1; g.add(f); g.scale.setScalar(1.12); root.add(g); });
  { const a = 1046, b = 1186, n = 70, pos: number[] = [], uv: number[] = [], idx: number[] = []; for (let i = 0; i <= n; i++) { const s = mix(a, b, i / n), e = Math.sign(mountainSide(1110)), top = 3.6 * smooth(0, 0.06, i / n) * smooth(1, 0.94, i / n) + 0.1; for (const [y, o] of [[-0.8, 0], [top, 0.25], [top, 1.2]]) { const p = onRoad(s, e * (8.6 + o), y); pos.push(p.x, p.y, p.z); uv.push(e > 0 ? 1 - i / n : i / n, y === top && o > 1 ? 2 : clamp((y + 0.1) / 3.7)); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const k = i * 3 + j; idx.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const flat = tinted(g, '#c9a27b'); root.add(new THREE.Mesh(flat, ink({ map: mural(), glow: 2 }))); }

  // Camp
  { const s = STOP.camp, h = heading(s), g = place(new THREE.Group(), onRoad(s), -h), k = new Kit(), at = (x: number, z: number, y = 0): P3 => [x, ground(g.position.x + Math.cos(h) * x + Math.sin(-h) * z, s - z) - g.position.y + y, z];
    const tent = new THREE.BufferGeometry(), v = [[-2.4, 0, -2.1], [2.4, 0, -2.1], [2.4, 0, 2.1], [-2.4, 0, 2.1], [0, 2.9, -1.7], [0, 2.9, 1.7]], f = [[0, 4, 1], [3, 0, 4], [3, 4, 5], [1, 4, 5], [1, 5, 2]]; tent.setAttribute('position', new THREE.Float32BufferAttribute(f.flat().flatMap((i) => v[i]), 3)); tent.computeVertexNormals(); tent.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(30), 2));
    const [tx, ty, tz] = at(-6.2, -5.5); k.add(tent, '#e8662b', [tx, ty, tz], [0, 0.75, 0]).add(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-1.35, 0), new THREE.Vector2(1.35, 0), new THREE.Vector2(0, 2.1)])), '#ffd58a', [tx + Math.sin(0.75) * 1.86, ty, tz + Math.cos(0.75) * 1.86], [0, 0.75, 0], [0.8, 1, 1]);
    const [fx, fy, fz] = at(0, -3.2); for (let i = 0; i < 6; i++) k.rod([fx + Math.cos(i) * 0.75, fy + 0.04, fz + Math.sin(i) * 0.75], [fx - Math.cos(i) * 0.12, fy + 0.42, fz - Math.sin(i) * 0.12], 0.1, '#5a3a26', 6); for (let i = 0; i < 11; i++) k.add(new THREE.IcosahedronGeometry(0.24, 0), '#8f8178', [fx + Math.cos(i * 0.571) * 1.15, fy + 0.08, fz + Math.sin(i * 0.571) * 1.15], [i, i, 0]);
    const L = at(2.75, -4.1); k.rod([L[0] - 0.35, L[1] + 0.22, L[2] - 1.35], [L[0] + 0.45, L[1] + 0.22, L[2] + 1.35], 0.26, '#7a5233', 9); g.add(caster(k.mesh()));
    const flame = new Kit(); for (const [x, z, r, H, c] of [[0, -0.1, 0.4, 1.7, '#ff6a14'], [0.3, 0, 0.26, 1.15, '#ff7a1f'], [-0.32, 0, 0.27, 1.0, '#ff7a1f'], [0.05, 0.22, 0.27, 1.05, '#ffa62e'], [-0.16, 0.3, 0.17, 0.62, '#ffd24d'], [0.2, 0.32, 0.15, 0.55, '#ffd24d']] as [number, number, number, number, string][]) { const q = new THREE.LatheGeometry([[0, 0], [0.8, 0.1], [1, 0.28], [0.72, 0.55], [0.26, 0.82], [0, 1]].map(([a, b]) => new THREE.Vector2(a * r, b * H)), 9); q.translate(x, 0.12, z); flame.add(q, c, [fx, fy, fz]); } const fire = flame.mesh({ glow: 1, flap: 0.16 }); g.add(fire);
    const sit = (name: string, p: P3, turn: number) => { const m = cast.get(name)!.clone(); const o = place(new THREE.Group(), new THREE.Vector3(...p), turn); o.add(m); g.add(caster(o)); return o; };
    sit('sitter', [L[0] + 0.02, L[1] - 0.04, L[2]], Math.PI + 0.55); sit('sleeper', at(-1.95, -2.1), -0.55);
    const bike = place(new THREE.Group(), new THREE.Vector3(...at(5.9, -7.2)), 2.5); for (const n of ['bike', 'steer', 'wheelF', 'wheelR']) bike.add(cast.get(n)!.clone()); bike.rotation.z = 0; bike.rotation.x = 0.13; bike.rotation.order = 'YXZ'; g.add(caster(bike));
    const poles = [at(-9.5, -9), at(0.6, -12), at(9.5, -9.5)], pk = new Kit(); poles.forEach((p) => pk.rod([p[0], p[1] - 0.3, p[2]], [p[0], p[1] + 5.2, p[2]], 0.09, '#5a3a26', 6)); g.add(pk.mesh()); const tip = (p: P3) => new THREE.Vector3(p[0], p[1] + 5.1, p[2]); g.add(flags(tip(poles[0]), tip(poles[1]), 1.5, 15, 0.6), flags(tip(poles[1]), tip(poles[2]), 1.3, 13, 0.6));
    const sparks = instanced(tinted(new THREE.OctahedronGeometry(0.045, 0), '#ffd27a'), ink({ glow: 1 }), Array.from({ length: 26 }, () => ({ p: new THREE.Vector3(), s: 1 }))); sparks.frustumCulled = false; g.add(sparks); const M = new THREE.Matrix4();
    root.add(g); g.updateMatrixWorld(true); FIRE.set(fx, fy + 0.9, fz).applyMatrix4(g.matrixWorld);
    near(s, 160, (t) => { fire.scale.y = 1 + Math.sin(t * 9) * 0.07; for (let i = 0; i < 26; i++) { const u = (t * (0.25 + (i % 5) * 0.05) + i * 0.137) % 1; M.makeTranslation(fx + Math.sin(i * 3 + u * 5) * (0.2 + u * 0.8), fy + 0.8 + u * 4.8, fz + Math.cos(i * 2 + u * 4) * (0.2 + u * 0.7)); M.scale(new THREE.Vector3().setScalar(1.2 - u)); sparks.setMatrixAt(i, M); } sparks.instanceMatrix.needsUpdate = true; }); }

  // A few birds, two pen strokes each
  { const wing = new THREE.PlaneGeometry(0.9, 0.16).translate(0.45, 0, 0), l = new THREE.InstancedMesh(tinted(wing, '#2b2420'), ink(), 24); l.frustumCulled = false; root.add(l); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(), v = new THREE.Vector3(), o = new THREE.Vector3(1.4, 1.4, 1.4);
    ticks.push((t, s) => { for (let i = 0; i < 12; i++) { const a = t * 0.05 + i * 0.12 + (i > 7 ? 2 : 0), f = Math.sin(t * 6 + i * 1.7) * 0.5; v.set(roadX(s) + Math.sin(a) * (52 + (i % 4) * 5), roadY(s) + 25 + (i % 5) * 2.2, -s - 48 + Math.cos(a) * 46); for (const e of [0, 1]) { q.setFromEuler(E.set(0, a + (e ? Math.PI : 0), e ? -f - 0.2 : f + 0.2, 'YXZ')); if (e) q.setFromEuler(E.set(0, a + Math.PI, f + 0.2, 'YXZ')); l.setMatrixAt(i * 2 + e, M.compose(v, q, o)); } } l.instanceMatrix.needsUpdate = true; }); }

  return { tick: (t, s) => ticks.forEach((f) => f(t, s)) };
}
export const FIRE = new THREE.Vector3();
