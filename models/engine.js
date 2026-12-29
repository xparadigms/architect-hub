import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { kit } from './kit';
import { loaders } from './index';

const EYE = 1.65; // eye height in metres
const KEYS = {
  KeyW: 'fwd', ArrowUp: 'fwd', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', KeyD: 'right',
  ArrowLeft: 'turnL', KeyQ: 'turnL', ArrowRight: 'turnR', KeyE: 'turnR', ShiftLeft: 'run', ShiftRight: 'run',
};

// Builds the scene for one model inside `host` and returns a small control API.
// Two ways to move: orbit (drag to rotate, scroll to zoom) and walk (first person at eye height,
// following floors, stairs and slopes, and stopped by walls).
export async function createViewer(host, id, onChange = () => {}) {
  const build = (await loaders[id]()).default;
  const k = kit();
  const model = build(k);
  const R = model.radius;
  const L = { sun: [0.5, 0.8, 0.4], sunI: 3, hemiI: 0.6, envI: 0.35, exposure: 1, sky: ['#e6edf3', '#6f9fd4'], earth: '#8a8f7a', fog: null, shadow: 2048, ...model.lighting };

  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = L.exposure;
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(58, 1, 0.15, R * 32);
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = L.envI;
  if (L.fog) scene.fog = new T.Fog(L.sky[0], R * L.fog[0], R * L.fog[1]);

  // Sky: a simple gradient dome.
  scene.add(new T.Mesh(
    new T.SphereGeometry(R * 24, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(L.sky[1]) }, bottom: { value: new T.Color(L.sky[0]) } },
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 v; void main(){ float t = pow(clamp(v.y, 0.0, 1.0), 0.5); gl_FragColor = vec4(mix(bottom, top, t), 1.0); \n#include <colorspace_fragment>\n }',
    }),
  ));

  scene.add(new T.HemisphereLight(new T.Color(L.sky[1]), new T.Color(L.earth), L.hemiI));
  const sun = new T.DirectionalLight('#fff3df', L.sunI);
  sun.position.copy(new T.Vector3(...L.sun).normalize().multiplyScalar(R * 3));
  sun.castShadow = true;
  sun.shadow.mapSize.set(L.shadow, L.shadow);
  Object.assign(sun.shadow.camera, { left: -R * 1.2, right: R * 1.2, top: R * 1.2, bottom: -R * 1.2, near: R * 0.2, far: R * 6 });
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = L.normalBias ?? R * 0.0012;
  scene.add(sun, sun.target);
  scene.add(k.group);

  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true;
  orbit.maxPolarAngle = Math.PI / 2 - 0.03;
  orbit.minDistance = R * 0.05;
  orbit.maxDistance = R * 7;

  // Walk state
  let mode = 'orbit';
  const feet = new T.Vector3(); // feet.y is the true floor height under the walker
  let eyeY = 0; // smoothed, so stairs feel like a ramp
  let yaw = 0;
  let pitch = 0;
  const pressed = new Set();
  const ray = new T.Raycaster();
  const DOWN = new T.Vector3(0, -1, 0);
  const speed = model.speed || 1.6;

  const groundAt = (x, z, fromY) => {
    if (model.heightAt) return model.heightAt(x, z);
    ray.set(new T.Vector3(x, fromY + 1.2, z), DOWN);
    ray.far = 60;
    const hit = ray.intersectObjects(k.floors, false)[0];
    return hit ? hit.point.y : null;
  };
  const blocked = (dx, dz) => {
    const len = Math.hypot(dx, dz);
    if (!len) return false;
    const dir = new T.Vector3(dx / len, 0, dz / len);
    for (const h of [0.45, 1.3]) {
      ray.set(new T.Vector3(feet.x, feet.y + h, feet.z), dir);
      ray.far = len + 0.4;
      if (ray.intersectObjects(k.solids, false).length) return true;
    }
    return false;
  };
  const tryMove = (dx, dz) => {
    if (blocked(dx, dz)) return false;
    const y = groundAt(feet.x + dx, feet.z + dz, feet.y);
    // Nothing to stand on, a ledge too high to step up, or a drop too big to step down (treated as a balustrade).
    if (y === null || y > feet.y + 0.45 || y < feet.y - 1.2) return false;
    feet.x += dx;
    feet.z += dz;
    feet.y = y;
    return true;
  };
  const placeCamera = () => {
    const cp = Math.cos(pitch);
    camera.position.set(feet.x, eyeY, feet.z);
    camera.lookAt(feet.x + Math.sin(yaw) * cp, eyeY + Math.sin(pitch), feet.z + Math.cos(yaw) * cp);
  };

  function goTo(i) {
    const v = model.views[i];
    mode = v.mode;
    orbit.enabled = mode === 'orbit';
    pressed.clear();
    if (mode === 'orbit') {
      camera.position.set(...v.pos);
      orbit.target.set(...v.target);
      orbit.update();
    } else {
      feet.set(v.pos[0], v.pos[1] - EYE, v.pos[2]);
      const y = groundAt(feet.x, feet.z, feet.y);
      if (y !== null) feet.y = y;
      eyeY = feet.y + EYE;
      const d = new T.Vector3(...v.target).sub(new T.Vector3(feet.x, feet.y + EYE, feet.z));
      yaw = Math.atan2(d.x, d.z);
      pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
      placeCamera();
    }
    onChange({ mode, view: i });
  }
  function setMode(next) {
    const i = model.views.findIndex((v) => v.mode === next);
    if (i >= 0) goTo(i);
  }

  // Input: drag to look around in walk mode; keys and on-screen buttons to move.
  const el = renderer.domElement;
  let drag = null;
  const onDown = (e) => {
    host.focus({ preventScroll: true });
    if (mode !== 'walk') return;
    drag = { x: e.clientX, y: e.clientY };
    el.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag || mode !== 'walk') return;
    yaw += (e.clientX - drag.x) * 0.0045;
    pitch = Math.max(-1.35, Math.min(1.35, pitch + (e.clientY - drag.y) * 0.0045));
    drag = { x: e.clientX, y: e.clientY };
  };
  const onUp = () => (drag = null);
  const onKey = (e) => {
    const action = KEYS[e.code];
    if (!action || mode !== 'walk' || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    if (e.type === 'keydown') pressed.add(action);
    else pressed.delete(action);
  };
  const onBlur = () => pressed.clear();
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
  host.addEventListener('keydown', onKey);
  host.addEventListener('keyup', onKey);
  host.addEventListener('blur', onBlur);

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let raf = 0;
  let active = true;
  let last = performance.now();
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!active) return;
    if (mode === 'walk') {
      const has = (a) => (pressed.has(a) ? 1 : 0);
      yaw += (has('turnL') - has('turnR')) * 1.7 * dt;
      const f = has('fwd') - has('back');
      const s = has('right') - has('left');
      if (f || s) {
        const dist = speed * (pressed.has('run') ? 2.5 : 1) * dt;
        // Move in short increments so a slow frame cannot skip over a stair tread or through a thin wall.
        const n = Math.ceil(dist / 0.2);
        const step = dist / n / Math.hypot(f, s);
        const dx = (Math.sin(yaw) * f - Math.cos(yaw) * s) * step;
        const dz = (Math.cos(yaw) * f + Math.sin(yaw) * s) * step;
        // Slide along walls instead of stopping dead.
        for (let i = 0; i < n; i++) if (!tryMove(dx, dz) && !tryMove(dx, 0) && !tryMove(0, dz)) break;
      }
      eyeY += (feet.y + EYE - eyeY) * Math.min(1, dt * 10);
      placeCamera();
    } else {
      orbit.update();
    }
    renderer.render(scene, camera);
  };

  goTo(0);
  raf = requestAnimationFrame(frame);

  return {
    views: model.views.map(({ name, note, mode: m }) => ({ name, note, mode: m })),
    toggles: (model.toggles || []).map(({ label, object }) => ({ label, on: object.visible })),
    goTo,
    setMode,
    setToggle(i, on) {
      model.toggles[i].object.visible = on;
    },
    press(action, down) {
      if (down) pressed.add(action);
      else pressed.delete(action);
    },
    setActive(on) {
      active = on;
      last = performance.now();
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      host.removeEventListener('keydown', onKey);
      host.removeEventListener('keyup', onKey);
      host.removeEventListener('blur', onBlur);
      orbit.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [].concat(o.material || [])) {
          m.map?.dispose();
          m.dispose();
        }
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      el.remove();
    },
  };
}
