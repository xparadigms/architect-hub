// Buildings that have a walkable 3D study model. Safe to import on the server (no three.js here).
export const MODELS = {
  'sydney-opera-house': 'Shells, podium and monumental stair. Every shell is generated from the same 75 m sphere, as built.',
  'azabudai-hills': 'Massing of the three towers, the undulating planted podium with its lattice, and the central green.',
  'barcelona-pavilion': 'Plinth, roof, eight columns and free-standing walls. Walk the flowing plan.',
  'church-of-the-light': 'The concrete box, the wall at 15 degrees and the cross of light. Walk the entry sequence.',
  pantheon: 'Rotunda, coffered dome, oculus and portico at full size, with the moving beam of sunlight.',
};
export const hasModel = (id) => Object.hasOwn(MODELS, id);
