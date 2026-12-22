import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Theme } from '@/lib/theme';

export interface Pose {
  x: number; y: number; // where the focus sits, in screen halves from the centre
  size: number; // wheel diameter as a share of the smaller screen side
  tilt: number; turn: number;
  open: number; // 0 is assembled, 1 is fully exploded
  focus: number; // which part is centred, from 0 to 4, or -1 for the whole wheel
  spin: number;
  shrink: number; // on phones the parts still to come stay folded away, 0 or 1
  clear: number; // how far a part travels once it has been shown
}

// Order along the axle, front to back
export const DEPTHS = [1.7, 0.85, 0, -0.85, -1.7];

export function createWheel(canvas: HTMLCanvasElement, small: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  camera.position.z = 10;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;

  const key = new THREE.DirectionalLight('#ffffff', 2.4);
  key.position.set(-3, 5, 6);
  const glow = new THREE.PointLight('#ff5a1f', 60, 30);
  glow.position.set(3.5, -2.5, 3);
  scene.add(key, glow);

  const metal = (color: string, roughness = 0.24) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, clearcoat: 0.5, clearcoatRoughness: 0.2 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#17191b', roughness: 0.72 });
  const paint = metal('#ff4f12', 0.3);
  const steel = metal('#c9ced1', 0.2);
  const dark = metal('#33383b', 0.36);

  const wheel = new THREE.Group();
  const parts = DEPTHS.map(() => new THREE.Group());
  const [disc, hub, lacing, rim, tyre] = parts;
  wheel.add(...parts);
  scene.add(wheel);

  const m = new THREE.Object3D();
  const ring = (count: number, geometry: THREE.BufferGeometry, material: THREE.Material, place: (i: number, a: number) => void) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    for (let i = 0; i < count; i++) {
      m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
      place(i, (i / count) * Math.PI * 2);
      m.updateMatrix();
      mesh.setMatrixAt(i, m.matrix);
    }
    return mesh;
  };
  const lathe = (points: [number, number][], segments = small ? 72 : 120) => {
    const g = new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), segments);
    g.rotateX(Math.PI / 2);
    return g;
  };

  // Tyre: a rounded carcass with three rows of blocks
  const body: [number, number][] = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    body.push([0.965 + Math.cos(a) * 0.145, Math.sin(a) * 0.155]);
  }
  tyre.add(new THREE.Mesh(lathe(body), rubber));
  const blocks = 40;
  const block = new RoundedBoxGeometry(0.075, 0.105, 0.115, 2, 0.016);
  tyre.add(ring(blocks, block, rubber, (_, a) => { m.position.set(Math.cos(a) * 1.115, Math.sin(a) * 1.115, 0); m.rotation.z = a; }));
  for (const side of [-1, 1]) {
    tyre.add(ring(blocks, block, rubber, (i, a) => {
      const b = a + Math.PI / blocks;
      m.position.set(Math.cos(b) * 1.075, Math.sin(b) * 1.075, side * 0.105);
      m.rotation.set(0, 0, b);
      m.rotateY(-side * 0.62);
      m.scale.set(1, 1, 0.8);
    }));
  }

  // Rim
  rim.add(new THREE.Mesh(lathe([[0.76, -0.1], [0.83, -0.115], [0.845, -0.1], [0.835, -0.07], [0.79, -0.05], [0.775, 0], [0.79, 0.05], [0.835, 0.07], [0.845, 0.1], [0.83, 0.115], [0.76, 0.1], [0.742, 0.05], [0.738, 0], [0.742, -0.05], [0.76, -0.1]]), paint));

  // Spokes, laced so they cross
  const spokes = 36;
  const from = new THREE.Vector3(), to = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  lacing.add(ring(spokes, new THREE.CylinderGeometry(0.0075, 0.0075, 1, 6), steel, (i, a) => {
    const side = i % 2 ? 1 : -1, lean = (i % 4 < 2 ? 1 : -1) * 0.62;
    from.set(Math.cos(a + lean) * 0.17, Math.sin(a + lean) * 0.17, side * 0.1);
    to.set(Math.cos(a) * 0.755, Math.sin(a) * 0.755, side * 0.018);
    m.position.copy(from).add(to).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize());
    m.scale.set(1, from.distanceTo(to), 1);
  }));
  lacing.add(ring(spokes, new THREE.CylinderGeometry(0.014, 0.014, 0.05, 8), paint, (i, a) => { m.position.set(Math.cos(a) * 0.728, Math.sin(a) * 0.728, (i % 2 ? 1 : -1) * 0.02); m.rotation.z = a + Math.PI / 2; }));

  // Hub
  hub.add(new THREE.Mesh(lathe([[0, -0.17], [0.05, -0.17], [0.06, -0.12], [0.19, -0.115], [0.2, -0.095], [0.19, -0.08], [0.1, -0.05], [0.085, 0], [0.1, 0.05], [0.19, 0.08], [0.2, 0.095], [0.19, 0.115], [0.06, 0.12], [0.05, 0.17], [0, 0.17]], 64), steel));
  hub.add(ring(6, new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6), dark, (_, a) => { m.position.set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.122); m.rotation.x = Math.PI / 2; }));
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.46, 24), paint);
  axle.rotation.x = Math.PI / 2;
  hub.add(axle);

  // Brake disc with drilled holes and a petal edge
  const shape = new THREE.Shape();
  for (let i = 0; i <= 240; i++) {
    const a = (i / 240) * Math.PI * 2, r = 0.47 + Math.cos(a * 12) * 0.012;
    if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r); else shape.moveTo(r, 0);
  }
  const hole = (x: number, y: number, r: number) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, Math.PI * 2, true); shape.holes.push(h); };
  hole(0, 0, 0.335);
  for (let i = 0; i < 24; i++) for (let k = 0; k < 2; k++) {
    const a = ((i + k * 0.45) / 24) * Math.PI * 2, r = 0.375 + k * 0.058;
    hole(Math.cos(a) * r, Math.sin(a) * r, 0.0135);
  }
  const extrude = { depth: 0.016, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1, curveSegments: small ? 8 : 14 };
  const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, extrude), steel);
  plate.position.z = 0.13;
  disc.add(plate);
  disc.add(ring(6, new RoundedBoxGeometry(0.24, 0.036, 0.022, 2, 0.01), paint, (_, a) => { m.position.set(Math.cos(a + 0.12) * 0.245, Math.sin(a + 0.12) * 0.245, 0.138); m.rotation.z = a - 0.22; }));
  disc.add(new THREE.Mesh(lathe([[0.1, 0.12], [0.15, 0.12], [0.16, 0.138], [0.15, 0.156], [0.1, 0.156], [0.1, 0.12]], 48), dark));

  const theme = (t: Theme) => {
    const night = t === 'dark';
    paint.color.set(night ? '#d99a2b' : '#ff4a0d');
    rubber.color.set(night ? '#1d2023' : '#15171a');
    glow.color.set(night ? '#e8a63c' : '#ff5a1f');
    renderer.toneMappingExposure = night ? 1.0 : 1.12;
    scene.environmentIntensity = night ? 0.62 : 0.85;
  };

  let viewW = 1, viewH = 1, screenW = 0, screenH = 0;
  let quality = 1;
  const resize = (w: number, h: number, q = quality) => {
    if (w === screenW && h === screenH && q === quality) return;
    screenW = w; screenH = h; quality = q;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75) * quality);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    viewW = viewH * camera.aspect;
  };

  const spot = new THREE.Vector3();
  const render = (p: Pose) => {
    const scale = (p.size * Math.min(viewW, viewH)) / 2.34;
    parts.forEach((part, i) => {
      // Parts already shown fly off past the camera, the ones still to come only step back
      const passed = p.focus - i;
      const away = p.focus < 0 ? 0 : passed > 0 ? Math.min(passed, 1) * p.clear : -Math.min(-passed, 1) * 0.55;
      part.position.z = (DEPTHS[i] + away) * p.open;
      part.scale.setScalar(p.focus < 0 ? 1 : Math.max(1 - Math.max(-passed, 0) * p.shrink, 0.001));
      part.rotation.z = p.spin + p.open * (i - 2) * 0.35;
    });
    wheel.rotation.set(p.tilt, p.turn, 0);
    wheel.scale.setScalar(scale);
    spot.set(0, 0, p.focus < 0 ? 0 : lerpDepth(p.focus) * p.open).multiplyScalar(scale).applyEuler(wheel.rotation);
    wheel.position.set((p.x * viewW) / 2 - spot.x, (p.y * viewH) / 2 - spot.y, -spot.z);
    renderer.render(scene, camera);
  };

  const dispose = () => {
    scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    [rubber, paint, steel, dark].forEach((x) => x.dispose());
    pmrem.dispose();
    renderer.dispose();
  };
  return { theme, resize, render, dispose };
}

function lerpDepth(f: number) {
  const i = Math.min(Math.floor(f), DEPTHS.length - 2);
  return DEPTHS[i] + (DEPTHS[i + 1] - DEPTHS[i]) * (f - i);
}
