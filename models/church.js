// Church of the Light: schematic study model. X runs from the rear wall (0) to the cross wall (17.7 m),
// Z across the nave (0 to 5.9 m). The interior is three 5.9 m cubes long; a free-standing wall
// cuts through it at 15 degrees and makes the entry sequence.
export default function build(k) {
  const { T, mat, box, add } = k;
  const tex = k.canvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#aeada8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8d8c87';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
    ctx.fillStyle = '#84837e';
    for (const x of [w / 6, w / 2, (5 * w) / 6]) for (const y of [h / 4, (3 * h) / 4]) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  // Concrete cast in 1.8 x 0.9 m formwork panels with the tie holes left showing.
  const concrete = (len, height) => {
    const t = tex.clone();
    t.needsUpdate = true;
    t.repeat.set(Math.max(1, Math.round(len / 1.8)), Math.max(1, Math.round(height / 0.9)));
    return mat('#ffffff', { map: t, roughness: 0.75 });
  };
  const cbox = (x0, x1, y0, y1, z0, z1, o) => box(x0, x1, y0, y1, z0, z1, concrete(Math.max(x1 - x0, z1 - z0), y1 - y0), o);
  const TOP = 5.4; // ceiling
  const LOW = -0.9; // floor at the altar

  // Ground, left open over the nave because the floor steps down below it
  const earth = mat('#9a9a8c', { roughness: 1 });
  box(-150, 150, -1.4, 0, -150, 0, earth, { walk: true, solid: false });
  box(-150, 150, -1.4, 0, 5.9, 150, earth, { walk: true, solid: false });
  box(-150, 0, -1.4, 0, 0, 5.9, earth, { walk: true, solid: false });
  box(17.7, 150, -1.4, 0, 0, 5.9, earth, { walk: true, solid: false });

  // Floor: level at the back, then six shallow steps down toward the cross
  const boards = mat('#2b2622', { roughness: 0.8 });
  box(0, 7, -0.3, 0, 0, 5.9, boards, { walk: true });
  for (let i = 0; i < 6; i++) box(7 + 1.1 * i, 7 + 1.1 * (i + 1), -0.45 - 0.15 * (i + 1), -0.15 * (i + 1), 0, 5.9, boards, { walk: true });
  box(13.6, 17.7, LOW - 0.3, LOW, 0, 5.9, boards, { walk: true });
  // Pews made from scaffolding planks
  for (let i = 0; i < 6; i++) {
    const x = 7.55 + 1.1 * i;
    const y = -0.15 * (i + 1);
    box(x - 0.2, x + 0.2, y, y + 0.75, 0.5, 2.5, boards);
    box(x - 0.2, x + 0.2, y, y + 0.75, 3.4, 5.4, boards);
  }
  box(15.6, 16.2, LOW, LOW + 1.0, 2.5, 3.4, boards);

  // The box
  cbox(-0.3, 18, TOP, TOP + 0.3, -0.3, 6.2);
  cbox(-0.3, 0, -1.2, TOP, -0.3, 6.2);
  cbox(-0.3, 18, -1.2, TOP, 5.9, 6.2);
  cbox(-0.3, 1.45, -1.2, TOP, -0.3, 0);
  cbox(6.2, 18, -1.2, TOP, -0.3, 0);
  // The end wall, in four pieces: the gaps between them are the cross
  const S = 0.1;
  const CY = 3.2;
  cbox(17.7, 18, -1.2, CY - S, 0, 2.95 - S);
  cbox(17.7, 18, -1.2, CY - S, 2.95 + S, 5.9);
  cbox(17.7, 18, CY + S, TOP, 0, 2.95 - S);
  cbox(17.7, 18, CY + S, TOP, 2.95 + S, 5.9);

  // The wall at 15 degrees: it enters through the side wall and stops short of the ceiling
  const A15 = (15 * Math.PI) / 180;
  const blade = new T.Mesh(new T.BoxGeometry(11.43, 5.22, 0.25), concrete(11.43, 5.22));
  blade.position.set(1.52, 2.61, -0.03);
  blade.rotation.y = -A15;
  add(blade);

  const rand = k.rng(3);
  k.trees([[-9, 0, 9, 2.4], [-12, 0, -10, 3], [24, 0, 12, 2.6], [34, 0, 6, 2.8], [-6, 0, 15, 2.2 + rand()]], '#55704c');
  box(-30, -18, 0, 6, 12, 24, mat('#c9c5bb'), { solid: false });
  box(30, 44, 0, 7, -22, -10, mat('#c4c0b8'), { solid: false });

  return {
    radius: 24,
    speed: 1.5,
    lighting: { sun: [0.92, 0.34, -0.16], sunI: 7, hemiI: 0.4, envI: 0.08, exposure: 1.25, sky: ['#eef3f6', '#8fb4dc'], earth: '#77756c', shadow: 4096 },
    views: [
      { name: 'A box and a blade', mode: 'orbit', pos: [27, 8, -17], target: [8, 2.5, 2], note: 'From outside it is almost nothing: a plain concrete box, and one free-standing wall slicing into it at 15 degrees.' },
      { name: 'The way in', mode: 'walk', pos: [3.6, 1.65, -3.2], target: [5.6, 1.6, 0.6], note: 'Walk forward through the opening. The angled wall is on your left, hiding the chapel. Follow it to its end and turn left around it.' },
      { name: 'The cross of light', mode: 'walk', pos: [2.4, 1.65, 3.6], target: [17.7, 2.4, 2.95], note: 'The cross is not an object. It is two slits in the end wall, and it exists only because the room is dark. Walk down the aisle: the floor steps down toward it.' },
      { name: 'Looking back', mode: 'walk', pos: [16.6, 0.75, 2.95], target: [0, 2.2, 2.2], note: 'From the altar, look back. Sunlight through the cross lies on the floor. The top of the angled wall stops short of the ceiling, so it reads as a separate plane.' },
    ],
  };
}
