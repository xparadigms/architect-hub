// Sydney Opera House: schematic study model. +X is north (the harbour end), Y is up.
// The point of the model is the "spherical solution": every shell half below is a triangle
// cut from a sphere of the same 75 m radius, with ribs fanning from the foot to the ridge.
const R = 75;

export default function build(k) {
  const { T, mat, box, add, group } = k;
  const tile = mat('#f3f0e6', { roughness: 0.38, side: T.DoubleSide });
  const granite = mat('#c7a893', { roughness: 0.9 });
  const paving = mat('#b5a496');
  const glassM = k.glass('#4a382c', 0.6);
  const ribM = new T.LineBasicMaterial({ color: '#a49c8c', transparent: true, opacity: 0.55 });

  // Harbour, forecourt and land
  const sea = new T.Mesh(new T.PlaneGeometry(7000, 7000), mat('#2c5d78', { roughness: 0.12, metalness: 0.25 }));
  sea.rotation.x = -Math.PI / 2;
  add(sea, { solid: false, cast: false });
  box(-900, -330, -4, 3, -600, 600, mat('#7a8d68'), { walk: true });
  box(-330, -100, -4, 3, -66, 66, paving, { walk: true });
  box(-100, 100, -4, 3, -68, 68, paving, { walk: true });
  // Podium and the monumental stair (40 risers of 250 mm)
  box(-85, 92, 3, 13, -56, 56, granite, { walk: true });
  for (let i = 0; i < 39; i++) box(-85 - 0.6 * (i + 1), -85 - 0.6 * i, 3, 13 - 0.25 * (i + 1), -46, 46, granite, { walk: true });

  // One shell = two mirrored spherical triangles meeting at a ridge.
  // u: position of the feet along the hall axis; dir: +1 mouth faces north, -1 south;
  // w: half-width at the feet; h: apex height; lean: how far the apex overhangs; L, hr: where the ridge ends behind.
  function shell(parent, { u, dir, w, h, lean, L, hr }) {
    const F = new T.Vector3(u, 0, w);
    const A = new T.Vector3(u + dir * lean, h, 0);
    const B = new T.Vector3(u - dir * L, hr, 0);
    // Centre of the 75 m sphere through F, A and B (the one that lies beyond the ridge plane).
    const ab = A.clone().sub(F);
    const ac = B.clone().sub(F);
    const n = ab.clone().cross(ac);
    const O = F.clone().add(
      n.clone().cross(ab).multiplyScalar(ac.lengthSq()).add(ac.clone().cross(n).multiplyScalar(ab.lengthSq())).divideScalar(2 * n.lengthSq()),
    );
    const d = Math.sqrt(Math.max(0, R * R - O.distanceToSquared(F)));
    n.normalize();
    let C = O.clone().addScaledVector(n, d);
    const C2 = O.clone().addScaledVector(n, -d);
    if (C2.z < C.z) C = C2;

    // The ridge is the arc where that sphere meets the vertical plane z = 0.
    const rho = Math.sqrt(R * R - C.z * C.z);
    const a0 = Math.atan2(A.y - C.y, A.x - C.x);
    let da = Math.atan2(B.y - C.y, B.x - C.x) - a0;
    if (da > Math.PI) da -= 2 * Math.PI;
    if (da < -Math.PI) da += 2 * Math.PI;

    const N = 22;
    const M = 14;
    const pos = [];
    const idx = [];
    const ribs = [];
    const p = new T.Vector3();
    for (const side of [1, -1]) {
      const base = pos.length / 3;
      for (let i = 0; i <= N; i++) {
        const a = a0 + (da * i) / N;
        const q = new T.Vector3(C.x + rho * Math.cos(a), C.y + rho * Math.sin(a), 0);
        let prev = null;
        for (let j = 0; j <= M; j++) {
          p.copy(F).lerp(q, j / M).sub(C).normalize();
          const v = [C.x + p.x * R, C.y + p.y * R, (C.z + p.z * R) * side];
          pos.push(...v);
          const out = [C.x + p.x * (R + 0.08), C.y + p.y * (R + 0.08), (C.z + p.z * (R + 0.08)) * side];
          if (prev && i % 2 === 0) ribs.push(...prev, ...out);
          prev = out;
        }
      }
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < M; j++) {
          const a = base + i * (M + 1) + j;
          const b = a + M + 1;
          idx.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    add(new T.Mesh(g, tile), { parent, solid: false });

    const rg = new T.BufferGeometry();
    rg.setAttribute('position', new T.Float32BufferAttribute(ribs, 3));
    parent.add(new T.LineSegments(rg, ribM));

    // Glass wall closing the mouth
    const gg = new T.BufferGeometry();
    gg.setAttribute('position', new T.Float32BufferAttribute([F.x, 0, w, A.x, A.y, 0, F.x, 0, -w], 3));
    gg.computeVertexNormals();
    add(new T.Mesh(gg, glassM), { parent, cast: false, solid: false });
    return C;
  }

  const SHELLS = [
    { u: -40, dir: -1, w: 17, h: 38, lean: 7, L: 30, hr: 12 },
    { u: 14, dir: 1, w: 20, h: 54, lean: 9, L: 26, hr: 12 },
    { u: 42, dir: 1, w: 16, h: 40, lean: 8, L: 30, hr: 8 },
    { u: 64, dir: 1, w: 12, h: 27, lean: 6, L: 24, hr: 5 },
  ];
  const hall = (x, z, rot, scale, shells) => {
    const g = new T.Group();
    g.position.set(x, 13, z);
    g.rotation.y = rot;
    g.scale.setScalar(scale);
    group.add(g);
    return [g, shells.map((s) => shell(g, s))];
  };
  const [concert, centres] = hall(5, -26, 0.06, 1, SHELLS); // Concert Hall (west)
  hall(5, 26, -0.06, 0.88, SHELLS); // Opera Theatre (east)
  hall(-62, -40, 0.45, 0.36, SHELLS.slice(0, 2)); // restaurant

  // The sphere the main shell is cut from, as a toggle.
  const sphere = new T.Mesh(new T.SphereGeometry(R, 40, 28), new T.MeshBasicMaterial({ color: '#b4532a', wireframe: true, transparent: true, opacity: 0.35 }));
  sphere.position.copy(centres[1]);
  sphere.visible = false;
  concert.add(sphere);

  return {
    radius: 230,
    speed: 3.2,
    lighting: { sun: [0.55, 0.8, -0.45], sunI: 3.2, hemiI: 0.75, envI: 0.45, sky: ['#dde9f2', '#5f97d6'], earth: '#6d8796', shadow: 4096 },
    toggles: [{ label: 'Show the 75 m sphere the main shell is cut from', object: sphere }],
    views: [
      { name: 'From the harbour', mode: 'orbit', pos: [175, 42, 165], target: [10, 26, 0], note: 'Seen from the water the building is all roof. Two rows of shells sit side by side on one podium, so each hall has a foyer facing the harbour.' },
      { name: 'The fifth façade', mode: 'orbit', pos: [-70, 210, -150], target: [0, 10, 0], note: 'From above (as from the Harbour Bridge) the roofs are the elevation. Notice how the heavy rectangular podium and the light shells are two separate ideas.' },
      { name: 'Climb the stair', mode: 'walk', pos: [-128, 4.65, 0], target: [0, 30, 0], note: 'Walk forward up the monumental stair. Utzon borrowed the idea from Mayan platforms: you leave the city below and arrive on a plateau under the shells.' },
      { name: 'Under the shells', mode: 'walk', pos: [-52, 14.65, 0], target: [20, 40, -26], note: 'On the podium, between the two halls. Each shell half fans out from a single foot. Turn on the sphere to see that the curvature is the same everywhere.' },
    ],
  };
}
