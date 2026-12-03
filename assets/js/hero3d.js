/* BEAR Active Wear — escena 3D de la portada (three.js) */
import * as THREE from "three";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";

const canvas = document.getElementById("hero3d");
const hero = document.getElementById("hero");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (e) {
  document.body.classList.add("no-webgl");
}

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 6, 6); scene.add(key);
  const glow = new THREE.PointLight(0xd9b8c8, 18, 14, 1.6); glow.position.set(3, 1, 4); scene.add(glow);

  const world = new THREE.Group(); scene.add(world);

  /* ---------- Logo oso-corazón como tubo 3D ---------- */
  // Coordenadas trazadas del logotipo (rejilla de 48 unidades de ancho).
  const half = [];
  for (let a = 8; a <= 228; a += 4) {               // oreja izquierda (gancho)
    const r = (a * Math.PI) / 180;
    half.push([7.5 + 7.5 * Math.cos(r), 7 - 7 * Math.sin(r)]);
  }
  half.push([2.6, 19], [2.6, 26]);                   // lado
  for (let i = 1; i <= 12; i++) half.push([2.6 + (21.4 * i) / 12, 26 + (24 * i) / 12]); // diagonal hasta la punta
  const full = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [48 - x, y])];
  const pts = full.map(([x, y]) => new THREE.Vector3((x - 24) / 24, (25 - y) / 24, 0));

  class Polyline extends THREE.Curve {
    constructor(p) { super(); this.p = p; this.acc = [0]; for (let i = 1; i < p.length; i++) this.acc.push(this.acc[i - 1] + p[i].distanceTo(p[i - 1])); this.len = this.acc.at(-1); }
    getPoint(t, out = new THREE.Vector3()) {
      const d = t * this.len; let i = 1; while (i < this.acc.length - 1 && this.acc[i] < d) i++;
      const s = (d - this.acc[i - 1]) / (this.acc[i] - this.acc[i - 1] || 1);
      return out.copy(this.p[i - 1]).lerp(this.p[i], s);
    }
  }
  const R = 0.058;
  const logoMat = new THREE.MeshPhysicalMaterial({ color: 0xf6f2ef, roughness: 0.18, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
  const logo = new THREE.Group();
  logo.add(new THREE.Mesh(new THREE.TubeGeometry(new Polyline(pts), 600, R, 28, false), logoMat));
  [pts[0], pts.at(-1)].forEach((p) => { const cap = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16), logoMat); cap.position.copy(p); logo.add(cap); });
  world.add(logo);

  /* ---------- Figuras flotantes en los colores de los leggings ---------- */
  const COLORS = { vino: 0x5c2234, caramelo: 0xa9561f, marino: 0x2a3d66, lila: 0xb7a6dc, negro: 0x2a2628, crema: 0xe9e1db };
  const mat = (c, rough = 0.32) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.35, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.5 });
  const geo = {
    pill: new THREE.CapsuleGeometry(0.28, 0.75, 10, 24),
    ring: new THREE.TorusGeometry(0.42, 0.13, 24, 64),
    ball: new THREE.SphereGeometry(0.36, 40, 32),
    small: new THREE.SphereGeometry(0.17, 32, 24),
  };
  const defs = [
    ["pill", "lila", [1.55, 0.95, -0.6]], ["ring", "caramelo", [-1.15, -1.0, -1.2]], ["ball", "vino", [1.35, -1.05, 0.6]],
    ["pill", "marino", [-0.95, 1.3, -1.6]], ["small", "lila", [0.55, -1.55, 1.2]], ["ring", "negro", [1.9, -0.1, -1.8]],
    ["small", "caramelo", [-1.3, 0.2, 0.8]], ["ball", "crema", [-1.6, 2.1, -3.5]], ["small", "vino", [2.4, 1.7, -2.5]],
  ];
  const floaters = defs.map(([g, c, p], i) => {
    const m = new THREE.Mesh(geo[g], mat(COLORS[c], c === "negro" ? 0.15 : 0.32));
    m.userData = { base: new THREE.Vector3(...p), ph: i * 1.7, sp: 0.5 + (i % 4) * 0.15, rot: new THREE.Vector3(Math.random() * 0.4, Math.random() * 0.5, Math.random() * 0.3) };
    m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    world.add(m); return m;
  });

  /* ---------- Layout responsivo ---------- */
  let mobile = false;
  function layout() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    mobile = w < 760;
    if (mobile) { world.position.set(0.15, 2.45, 0); world.scale.setScalar(0.72); }
    else { const a = w / h; world.position.set(Math.min(4.8, a * 2.45), 0.05, 0); world.scale.setScalar(a < 1.3 ? 1.15 : 1.35); }
  }
  addEventListener("resize", layout); layout();

  /* ---------- Interacción ---------- */
  const P = window.BEAR_POINTER || { x: innerWidth / 2, y: innerHeight / 2 };
  const look = { x: 0, y: 0 };
  let spinTarget = 0, spinAngle = 0, smoothY = 0;
  canvas.addEventListener("pointerdown", () => { spinTarget += Math.PI * 2; });

  const clock = new THREE.Clock();
  let intro = 0, running = false, visible = true;
  function frame() {
    const t = clock.getElapsedTime();
    intro = Math.min(1, intro + 0.012);
    const e = 1 - Math.pow(1 - intro, 3);

    const nx = (P.x / innerWidth) * 2 - 1, ny = (P.y / innerHeight) * 2 - 1;
    look.x += (nx - look.x) * 0.045; look.y += (ny - look.y) * 0.045;

    const scrollP = Math.min(1, scrollY / (hero.offsetHeight || 1));
    spinAngle += (spinTarget - spinAngle) * 0.05;
    smoothY += (Math.sin(t * 0.45) * 0.35 + look.x * 0.7 - smoothY) * 0.06;
    logo.rotation.y = smoothY + spinAngle + (1 - e) * -2.4;
    logo.rotation.x = look.y * 0.35 + scrollP * 0.9;
    logo.position.y = Math.sin(t * 0.9) * 0.06;
    logo.scale.setScalar(0.6 + 0.4 * e);

    floaters.forEach((m) => {
      const u = m.userData;
      m.position.set(u.base.x + Math.cos(t * u.sp * 0.6 + u.ph) * 0.08, u.base.y + Math.sin(t * u.sp + u.ph) * 0.14 + scrollP * u.base.z * -0.3, u.base.z);
      m.rotation.x += u.rot.x * 0.01; m.rotation.y += u.rot.y * 0.01; m.rotation.z += u.rot.z * 0.01;
      m.scale.setScalar(e);
      m.visible = !(mobile && u.base.y < -0.5);
    });

    camera.position.x = look.x * 0.9; camera.position.y = -look.y * 0.6 + scrollP * 1.2;
    camera.lookAt(world.position.x * 0.35, world.position.y * 0.35, 0);
    glow.position.set(world.position.x + look.x * 3, world.position.y - look.y * 2, 4);

    renderer.render(scene, camera);
    if (running) requestAnimationFrame(frame);
  }
  function start() { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(frame); } }
  function stop() { running = false; }

  if (reduce) { intro = 1; frame(); }
  else {
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }).observe(hero);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    start();
  }
}
