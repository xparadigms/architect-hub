// Azabudai Hills: schematic massing model. +X is roughly east, Y is up.
// It shows the planning idea, not the buildings in detail: three towers at the edges,
// a continuous planted landscape that rises over the low buildings, and a flat central green.
export default function build(k) {
  const { T, mat, add, cyl, rng, loft } = k;
  const rand = rng(11);
  const GREEN = [-20, 0];
  const SITE = [175, 115];
  // [x, z, height, radius] of each mound of the podium
  const HILLS = [[-62, -62, 22, 40], [12, -72, 28, 42], [-80, 52, 16, 32], [62, -58, 20, 32], [-28, 74, 12, 28], [72, 44, 10, 26]];
  // [x, z, side, height, tint]
  const TOWERS = [[118, -5, 62, 330, '#ffffff'], [28, 80, 44, 237, '#efe9dc'], [-128, 15, 46, 262, '#efe9dc']];

  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const heightAt = (x, z) => {
    if (Math.abs(x) > SITE[0] || Math.abs(z) > SITE[1]) return 0;
    let h = 0;
    for (const [hx, hz, H, r] of HILLS) {
      const t = Math.hypot(x - hx, z - hz) / r;
      if (t < 1) h += H * (1 - t * t) ** 2;
    }
    return h * smooth(30, 52, Math.hypot(x - GREEN[0], z - GREEN[1]));
  };
  const inTower = (x, z, pad = 4) => TOWERS.some(([tx, tz, s]) => Math.abs(x - tx) < s / 2 + pad && Math.abs(z - tz) < s / 2 + pad);

  // Streets and the landscape surface, coloured by what it is: lawn, planting or paving.
  k.ground(3000, '#b3b1ab', -0.06);
  const g = new T.PlaneGeometry(SITE[0] * 2, SITE[1] * 2, 175, 115);
  g.rotateX(-Math.PI / 2);
  const P = g.attributes.position;
  const col = [];
  const c = new T.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i);
    const z = P.getZ(i);
    const h = heightAt(x, z);
    P.setY(i, h);
    if (Math.hypot(x - GREEN[0], z - GREEN[1]) < 33) c.set('#93bb6c');
    else if (h > 0.4) c.set('#6a9654').offsetHSL(0, 0, (rand() - 0.5) * 0.06);
    else c.set('#d8d1c4');
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  add(new T.Mesh(g, mat('#ffffff', { vertexColors: true, roughness: 1 })), { solid: false });

  // Heatherwick's device: a diagonal grid of beams draped over the site like a net.
  // It exists only where the ground lifts, and each beam comes back down to land.
  const beam = mat('#ded5c6', { roughness: 0.7 });
  for (const fam of [1, -1]) {
    for (let off = -300; off <= 300; off += 14) {
      let run = [];
      const flush = () => {
        if (run.length >= 4) {
          const [x0, z0] = run[0];
          const [x1, z1] = run[run.length - 1];
          const pts = [new T.Vector3(x0 - 2, heightAt(x0, z0) - 1.2, z0 - 2 * fam), ...run.map(([x, z]) => new T.Vector3(x, heightAt(x, z) + 0.55, z)), new T.Vector3(x1 + 2, heightAt(x1, z1) - 1.2, z1 + 2 * fam)];
          add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 2, 0.5, 5), beam), { solid: false });
        }
        run = [];
      };
      for (let x = -SITE[0]; x <= SITE[0]; x += 2.5) {
        const z = fam * x + off;
        if (Math.abs(z) < SITE[1] && heightAt(x, z) > 1.1 && !inTower(x, z, 1)) run.push([x, z]);
        else flush();
      }
      flush();
    }
  }

  // Glazed volumes emerging from under each mound on the side facing the green.
  const shop = mat('#33434c', { roughness: 0.15, metalness: 0.55, emissive: '#4a3f2c', emissiveIntensity: 0.35 });
  for (const [hx, hz, H, r] of HILLS) {
    const dx = GREEN[0] - hx;
    const dz = GREEN[1] - hz;
    const len = Math.hypot(dx, dz);
    const m = new T.Mesh(new T.BoxGeometry(r * 0.95, H * 0.72, r * 0.95), shop);
    m.position.set(hx + (dx / len) * r * 0.3, H * 0.36, hz + (dz / len) * r * 0.3);
    m.rotation.y = Math.atan2(dx, dz);
    add(m);
  }

  // Towers: rounded squares that taper toward the crown (Pelli Clarke & Partners).
  const floorsTex = k.canvasTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#86a6bd';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#5c8099';
    ctx.fillRect(0, h * 0.3, w, h * 0.7);
    ctx.fillStyle = '#dfe7ec';
    ctx.fillRect(0, 0, w, 5);
    ctx.fillRect(0, 0, 3, h);
  });
  for (const [tx, tz, side, H, tint] of TOWERS) {
    const outline = (s) => Array.from({ length: 64 }, (_, i) => {
      const a = (i / 64) * Math.PI * 2;
      const sq = (v) => Math.sign(v) * Math.abs(v) ** 0.4;
      return [tx + (sq(Math.cos(a)) * side * s) / 2, tz + (sq(Math.sin(a)) * side * s) / 2];
    });
    const rings = [{ y: 0, pts: outline(1) }, { y: H * 0.68, pts: outline(1) }];
    for (let i = 1; i <= 8; i++) rings.push({ y: H * (0.68 + 0.04 * i), pts: outline(1 - 0.36 * (i / 8) ** 2) });
    loft(rings, mat(tint, { map: floorsTex, roughness: 0.22, metalness: 0.5 }), {}, { uRepeat: Math.round((side * 4) / 3), vPerMetre: 0.25 });
  }

  // Central green: lawn, a pool and trees. More trees along the paths and on the mounds.
  cyl(-6, 20, 0.02, 0.14, 8, mat('#3f6d86', { roughness: 0.1, metalness: 0.3 }), { solid: false, cast: false }, 40);
  const pts = [];
  while (pts.length < 230) {
    const x = (rand() * 2 - 1) * SITE[0];
    const z = (rand() * 2 - 1) * SITE[1];
    const h = heightAt(x, z);
    const d = Math.hypot(x - GREEN[0], z - GREEN[1]);
    if (inTower(x, z) || Math.hypot(x + 6, z - 20) < 11 || (d < 26 && rand() < 0.8) || (h > 0.5 && h < 3)) continue;
    pts.push([x, h, z, h > 3 ? 1.4 + rand() : 2.2 + rand() * 1.6]);
  }
  k.trees(pts);

  // Context: the surrounding city as plain blocks, and Tokyo Tower for orientation.
  const blocks = [];
  for (let x = -720; x <= 720; x += 46) {
    for (let z = -720; z <= 720; z += 46) {
      if ((Math.abs(x) < SITE[0] + 40 && Math.abs(z) < SITE[1] + 40) || Math.hypot(x, z) > 740 || Math.hypot(x - 300, z - 330) < 60) continue;
      blocks.push([x + rand() * 8, z + rand() * 8, 22 + rand() * 12, 6 + rand() ** 4 * 70]);
    }
  }
  const city = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat('#c9c6c0'), blocks.length);
  const m4 = new T.Matrix4();
  blocks.forEach(([x, z, w, h], i) => city.setMatrixAt(i, m4.makeScale(w, h, w).setPosition(x, h / 2, z)));
  add(city, { solid: false });
  const tt = new T.Mesh(new T.ConeGeometry(42, 333, 4), mat('#e2541f'));
  tt.position.set(300, 166, 330);
  tt.rotation.y = Math.PI / 4;
  add(tt, { solid: false });

  return {
    radius: 330,
    speed: 4,
    heightAt,
    lighting: { sun: [-0.5, 0.75, 0.5], sunI: 3.2, hemiI: 0.75, envI: 0.5, sky: ['#e3ebf1', '#6c9fd6'], earth: '#8f958a', fog: [3, 16], shadow: 4096 },
    views: [
      { name: 'Towers around a valley', mode: 'orbit', pos: [-300, 300, 340], target: [0, 50, 0], note: 'Three towers stand at the edges of the site. Stacking most of the floor area into them is what leaves the middle free. The orange spire is Tokyo Tower, for orientation.' },
      { name: 'The landscape leads', mode: 'orbit', pos: [-25, 330, 170], target: [-20, 0, -10], note: 'From above the low buildings read as hills. The diagonal lattice is the pergola grid draped over them. The pale circle is the central green, kept flat and open.' },
      { name: 'On the central green', mode: 'walk', pos: [-20, 1.65, 6], target: [118, 110, -5], note: 'Stand on the lawn and look up at Mori JP Tower, about 330 m tall. Walk in any direction: the ground starts to rise into planted terraces.' },
      { name: 'Climb a hill', mode: 'walk', pos: [8, 30, -60], target: [-20, 4, 0], note: 'You are on the roof of a building. Walk downhill toward the green and notice how the lattice comes down to meet the ground.' },
    ],
  };
}
