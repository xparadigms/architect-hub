// Barcelona Pavilion: schematic study model. X runs along the plinth (0 to 53 m), Z across it (0 to 17 m).
// Dimensions are approximate. What matters is the principle: eight columns carry the roof,
// so every wall is free to stand wherever it shapes the space.
export default function build(k) {
  const { T, mat, box, add } = k;
  const P = 1; // top of the plinth
  const H = 4.1; // top of the walls / underside of the roof
  const travertine = mat('#e3d6bd', { roughness: 0.7 });
  const white = mat('#f4f2ec', { roughness: 0.6 });
  const chrome = mat('#dfe3e6', { roughness: 0.12, metalness: 1 });
  const onyx = mat('#c8873a', { roughness: 0.2, metalness: 0.05 });
  const greenMarble = mat('#3f5f4f', { roughness: 0.2 });
  const water = mat('#16242a', { roughness: 0.05, metalness: 0.4 });
  const greyGlass = k.glass('#5d666b', 0.4);
  const greenGlass = k.glass('#5d8372', 0.4);

  k.ground(600, '#bcb6a6');
  box(0, 53, 0, P, 0, 17, travertine, { walk: true });
  for (let i = 0; i < 8; i++) box(25, 30, 0, P - 0.125 * (i + 1), 17 + 0.3 * i, 17 + 0.3 * (i + 1), travertine, { walk: true });

  // Large reflecting pool on the terrace, with the long travertine wall and bench behind it
  box(4, 25, P, P + 0.02, 7.6, 16, water, { solid: false, cast: false });
  box(9, 29, P, H, 6.3, 6.6, travertine);
  box(11, 26, P, P + 0.45, 6.6, 7.2, travertine);

  // Main pavilion: a flat roof on eight cruciform chrome columns
  box(27, 52.4, H, H + 0.26, 1, 15.6, white, { solid: false });
  for (const x of [30, 36.6, 43.2, 49.8]) {
    for (const z of [4.6, 12.4]) {
      box(x - 0.08, x + 0.08, P, H, z - 0.02, z + 0.02, chrome);
      box(x - 0.02, x + 0.02, P, H, z - 0.08, z + 0.08, chrome);
    }
  }
  // Free-standing planes: none of them reaches a corner or closes a room
  box(35.5, 41.3, P, H, 8.4, 8.58, onyx);
  box(30.5, 43, P, H, 13.1, 13.14, greyGlass, { cast: false });
  box(31, 37.5, P, H, 3.4, 3.7, mat('#fbfaf5', { emissive: '#fff6e0', emissiveIntensity: 0.55 }));
  box(38.5, 46, P, H, 2.2, 2.24, greenGlass, { cast: false });

  // Small pool court enclosed by green marble, with the statue
  box(52, 52.2, P, H, 0.6, 13, greenMarble);
  box(44, 52.2, P, H, 0.6, 0.8, greenMarble);
  box(46.2, 52, P, H, 9.9, 10.1, greenMarble);
  box(46.2, 51.8, P, P + 0.02, 1, 7.2, water, { solid: false, cast: false });
  const bronze = mat('#5a4a35', { roughness: 0.4, metalness: 0.7 });
  box(50, 50.6, P, P + 0.4, 2, 2.6, travertine);
  k.cyl(50.3, 2.3, P + 0.4, P + 2.0, 0.17, bronze, {}, 12, 0.13);
  const head = new T.Mesh(new T.SphereGeometry(0.15, 12, 10), bronze);
  head.position.set(50.3, P + 2.15, 2.3);
  add(head, { solid: false });

  // Service annex at the far end, under its own small roof
  box(0.5, 10.5, H, H + 0.2, 0.5, 6.6, white, { solid: false });
  box(1, 1.2, P, H, 1, 6, travertine);
  box(1, 10, P, H, 1, 1.2, travertine);
  box(9.8, 10, P, H, 1, 4.6, travertine);
  box(1.2, 8.6, P, H, 5.9, 5.94, greyGlass, { cast: false });

  const rand = k.rng(5);
  k.trees(Array.from({ length: 26 }, (_, i) => [-6 + i * 2.6 + rand() * 1.5, 0, -4 - rand() * 9, 2.6 + rand() * 1.6]), '#4f6f47');

  return {
    radius: 42,
    speed: 1.6,
    lighting: { sun: [-0.45, 0.75, 0.6], sunI: 3.4, hemiI: 0.85, envI: 0.6, sky: ['#e9eef2', '#79a6d8'], earth: '#b5ad9a', shadow: 4096 },
    views: [
      { name: 'The whole composition', mode: 'orbit', pos: [8, 15, 42], target: [29, 2, 8], note: 'A travertine plinth carries two pools, one long wall and a thin roof. The roof covers only part of the plinth; the rest is terrace.' },
      { name: 'Arrive by the steps', mode: 'walk', pos: [27.5, 1.65, 23], target: [33, 2.6, 9], note: 'Walk up the eight steps. You cannot walk straight in: a glass plane makes you turn, and the pool is suddenly beside you.' },
      { name: 'The onyx wall', mode: 'walk', pos: [31.5, 2.65, 11], target: [40, 2.6, 8.5], note: 'The golden onyx wall stands alone in the middle and holds nothing up. The slim chrome columns do that. Walk around it: space slides past on both sides.' },
      { name: 'The small pool', mode: 'walk', pos: [43.5, 2.65, 6.5], target: [50.3, 2.2, 2.3], note: 'The route ends in a court of green marble open to the sky, with Kolbe’s figure standing in dark water.' },
    ],
  };
}
