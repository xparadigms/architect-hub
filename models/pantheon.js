// Pantheon, Rome: schematic study model at full size. The rotunda is centred on the origin,
// the portico faces +Z. Inside, the height to the oculus equals the diameter (43.3 m):
// the room would exactly contain a sphere.
const RI = 21.65; // inner radius
const RO = 27.7; // outer radius of the drum
const GAP = 0.165; // half-angle of the doorway

export default function build(k) {
  const { T, mat, box, cyl, add } = k;
  const concrete = mat('#b7ab98', { side: T.DoubleSide, shadowSide: T.BackSide, roughness: 0.9 });
  const brick = mat('#b49a7c', { roughness: 0.95 });
  const granite = mat('#938d88', { roughness: 0.6 });
  const marble = mat('#d6cbb8', { roughness: 0.5 });
  const lathe = (pts, m, phiStart = 0, phiLen = Math.PI * 2, o) =>
    add(new T.Mesh(new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 96, phiStart, phiLen), m), o);

  k.ground(900, '#a9a295', -0.6);

  // Lower drum with the doorway left open; upper drum and dome as one solid of revolution
  lathe([[RI, -0.6], [RI, 12], [RO, 12], [RO, -0.6], [RI, -0.6]], concrete, GAP, Math.PI * 2 - GAP * 2);
  for (const s of [1, -1]) {
    const jamb = new T.Mesh(new T.BoxGeometry(0.2, 12.6, RO - RI), concrete);
    jamb.position.set(((RI + RO) / 2) * Math.sin(GAP * s), 5.7, ((RI + RO) / 2) * Math.cos(GAP * s));
    jamb.rotation.y = GAP * s;
    add(jamb);
  }
  const shell = [[RI, 12], [RI, RI]];
  const aMax = Math.acos(4.1 / RI);
  for (let i = 1; i <= 24; i++) shell.push([RI * Math.cos((aMax * i) / 24), RI + RI * Math.sin((aMax * i) / 24)]);
  shell.push([4.1, 44.6], [9, 44.2], [15, 42], [20, 38.6], [22, 37], [22, 35.5], [24, 35.5], [24, 34], [26, 34], [26, 32.5], [RO, 32.5], [RO, 12], [RI, 12]);
  lathe(shell, concrete);

  // Coffers: five rings of 28, painted onto the inner face of the dome
  const coffers = k.canvasTexture(2800, 700, (ctx, w, h) => {
    ctx.fillStyle = '#b3a794';
    ctx.fillRect(0, 0, w, h);
    const shades = ['#9d917f', '#8a7e6d', '#776c5d', '#665c50'];
    for (let c = 0; c < 28; c++) for (let r = 0; r < 5; r++) {
      shades.forEach((s, i) => {
        ctx.fillStyle = s;
        const inset = 9 + i * 9;
        ctx.fillRect(c * 100 + inset, 200 + r * 100 + inset, 100 - inset * 2, 100 - inset * 2);
      });
    }
  });
  const inner = new T.Mesh(new T.SphereGeometry(RI - 0.12, 112, 28, 0, Math.PI * 2, 0.19, Math.PI / 2 - 0.19), mat('#ffffff', { map: coffers, side: T.BackSide, roughness: 0.95 }));
  inner.position.y = RI;
  add(inner, { solid: false, cast: false });

  // Floor in coloured marble squares and circles
  const paving = k.canvasTexture(1024, 1024, (ctx, w) => {
    ctx.fillStyle = '#cdbfa8';
    ctx.fillRect(0, 0, w, w);
    const s = w / 8;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#a98763' : '#8b9097';
      if ((i + j) % 2) ctx.fillRect(i * s + s * 0.2, j * s + s * 0.2, s * 0.6, s * 0.6);
      else {
        ctx.beginPath();
        ctx.arc(i * s + s / 2, j * s + s / 2, s * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  paving.wrapS = paving.wrapT = T.ClampToEdgeWrapping;
  const floor = new T.Mesh(new T.CircleGeometry(RI, 96), mat('#ffffff', { map: paving, roughness: 0.35 }));
  floor.rotation.x = -Math.PI / 2;
  add(floor, { walk: true, solid: false, cast: false });

  // Interior order: paired columns in front of seven recesses, under a continuous entablature
  const giallo = mat('#c9a673', { roughness: 0.4 });
  for (let n = 1; n <= 7; n++) {
    for (const off of [-0.13, 0.13]) {
      const a = (n * Math.PI) / 4 + off;
      cyl(20.6 * Math.sin(a), 20.6 * Math.cos(a), 0, 10.4, 0.55, giallo, {}, 16, 0.48);
    }
  }
  lathe([[RI, 10.4], [20.1, 10.4], [20.1, 12], [RI, 12]], marble, GAP, Math.PI * 2 - GAP * 2, { solid: false });

  // Portico: sixteen granite columns, entablature and pediment, joined to the drum by a block
  box(-18, 18, -0.6, 0, 24, 45, marble, { walk: true });
  box(-4, 4, -0.6, 0, 21.4, 24, marble, { walk: true });
  for (let i = 0; i < 3; i++) box(-18, 18, -0.6, -0.2 * (i + 1), 45 + 0.5 * i, 45.5 + 0.5 * i, marble, { walk: true });
  for (let i = 0; i < 8; i++) cyl(-15.4 + 4.4 * i, 42.7, 0, 12.5, 0.75, granite, {}, 20, 0.65);
  for (const z of [38.3, 33.9]) for (const x of [-15.4, -6.6, 6.6, 15.4]) cyl(x, z, 0, 12.5, 0.75, granite, {}, 20, 0.65);
  box(-17, 17, 12.5, 14.5, 30.5, 43.8, marble, { solid: false });
  const tri = new T.Shape([new T.Vector2(-17.6, 0), new T.Vector2(17.6, 0), new T.Vector2(0, 7.2)]);
  const pediment = new T.Mesh(new T.ExtrudeGeometry(tri, { depth: 13.6, bevelEnabled: false }), marble);
  pediment.position.set(0, 14.5, 30.4);
  add(pediment, { solid: false });
  box(-17, -4, -0.6, 30, 24.5, 30.5, brick);
  box(4, 17, -0.6, 30, 24.5, 30.5, brick);
  box(-4, 4, 12, 30, 24.5, 30.5, brick, { solid: false });

  // The beam of light from the oculus, drawn as a faint shaft along the sun's direction
  const sunDir = new T.Vector3(0.16, 0.9, 0.4).normalize();
  const len = 52;
  const shaft = new T.Mesh(
    new T.CylinderGeometry(4.1, 4.1, len, 40, 1, true),
    new T.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.09, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }),
  );
  shaft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), sunDir);
  shaft.position.set(0, 43.8, 0).addScaledVector(sunDir, -len / 2);
  add(shaft, { solid: false, cast: false, receive: false });

  return {
    radius: 62,
    speed: 2.4,
    lighting: { sun: sunDir.toArray(), sunI: 5, hemiI: 0.4, envI: 0.14, exposure: 1.15, normalBias: 0.3, sky: ['#e8eef3', '#6d9fd8'], earth: '#8d8679', shadow: 4096 },
    toggles: [{ label: 'Show the shaft of sunlight', object: shaft }],
    views: [
      { name: 'Portico and drum', mode: 'orbit', pos: [46, 30, 98], target: [0, 16, 12], note: 'Two buildings joined: a Greek temple front and a Roman concrete drum. The stepped rings at the base of the dome add weight where the dome pushes outward.' },
      { name: 'Through the portico', mode: 'walk', pos: [0, 1.05, 52], target: [0, 7, 30], note: 'Walk forward between the granite columns, each a single 12 m shaft, and through the door. The portico hides what is behind it.' },
      { name: 'Under the oculus', mode: 'walk', pos: [0, 1.65, 9], target: [0, 34, -6], note: 'One room, one light source. The coffers get smaller toward the top and stop before the oculus. Drag to look around: the dome’s height equals its width.' },
      { name: 'The sunbeam', mode: 'walk', pos: [12, 1.65, 12], target: [-6, 3, -16], note: 'The disc of sunlight moves across the floor and walls through the day, like a sundial. The oculus has no glass; rain falls in and drains through the floor.' },
    ],
  };
}
