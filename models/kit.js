import * as T from 'three';

// Small modelling kit shared by the study models. Units are metres, Y is up.
// Every helper adds to `group` and records which meshes can be walked on (`floors`)
// and which block movement (`solids`).
export function kit() {
  const group = new T.Group();
  const floors = [];
  const solids = [];

  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
  const glass = (color = '#9fb7c4', opacity = 0.35, o = {}) =>
    mat(color, { transparent: true, opacity, roughness: 0.08, metalness: 0.1, depthWrite: false, side: T.DoubleSide, ...o });

  function add(obj, { walk = false, solid = true, cast = true, receive = true, parent = group } = {}) {
    obj.castShadow = cast;
    obj.receiveShadow = receive;
    parent.add(obj);
    if (walk) floors.push(obj);
    if (solid) solids.push(obj);
    return obj;
  }

  // Box by extents.
  const box = (x0, x1, y0, y1, z0, z1, m, o) => {
    const mesh = new T.Mesh(new T.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), m);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return add(mesh, o);
  };

  // Vertical cylinder at (x, z) from y0 to y1.
  const cyl = (x, z, y0, y1, r, m, o = {}, seg = 24, rTop = r) => {
    const mesh = new T.Mesh(new T.CylinderGeometry(rTop, r, y1 - y0, seg), m);
    mesh.position.set(x, (y0 + y1) / 2, z);
    return add(mesh, o);
  };

  const ground = (size, color, y = 0, o = {}) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(size, size), mat(color, { roughness: 1 }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    return add(mesh, { walk: true, solid: false, cast: false, ...o });
  };

  // Deterministic random numbers so a model looks the same on every visit.
  const rng = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  // points: [x, y, z, crownRadius]
  const trees = (points, color = '#5f7f4a') => {
    if (!points.length) return;
    const crowns = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), mat(color, { roughness: 1, flatShading: true }), points.length);
    const trunks = new T.InstancedMesh(new T.CylinderGeometry(0.12, 0.16, 1, 6), mat('#5b4a3a'), points.length);
    const m = new T.Matrix4();
    points.forEach(([x, y, z, r], i) => {
      m.makeScale(r, r * 1.15, r).setPosition(x, y + r * 1.9, z);
      crowns.setMatrixAt(i, m);
      m.makeScale(r * 0.9, r * 1.4, r * 0.9).setPosition(x, y + r * 0.7, z);
      trunks.setMatrixAt(i, m);
    });
    add(crowns, { solid: false });
    add(trunks, { solid: false });
  };

  // Skin a series of horizontal outlines: rings = [{ y, pts: [[x, z], ...] }], all with the same point count.
  const loft = (rings, m, o, { uRepeat = 1, vPerMetre = 0.25 } = {}) => {
    const n = rings[0].pts.length;
    const pos = [];
    const uv = [];
    const idx = [];
    rings.forEach((ring) => {
      for (let i = 0; i <= n; i++) {
        const [x, z] = ring.pts[i % n];
        pos.push(x, ring.y, z);
        uv.push((i / n) * uRepeat, ring.y * vPerMetre);
      }
    });
    for (let r = 0; r < rings.length - 1; r++) {
      for (let i = 0; i < n; i++) {
        const a = r * (n + 1) + i;
        const b = a + n + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    const top = rings[rings.length - 1];
    const c = pos.length / 3;
    const cx = top.pts.reduce((s, p) => s + p[0], 0) / n;
    const cz = top.pts.reduce((s, p) => s + p[1], 0) / n;
    pos.push(cx, top.y, cz);
    uv.push(0, 0);
    const base = (rings.length - 1) * (n + 1);
    for (let i = 0; i < n; i++) idx.push(base + i, base + i + 1, c);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return add(new T.Mesh(g, m), o);
  };

  // Texture drawn on a canvas. `draw(ctx, w, h)` paints one repeating tile.
  const canvasTexture = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };

  return { T, group, floors, solids, mat, glass, add, box, cyl, ground, rng, trees, loft, canvasTexture };
}
