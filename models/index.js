// Lazy loaders, so each model's code is only downloaded when it is opened.
export const loaders = {
  'sydney-opera-house': () => import('./sydney'),
  'azabudai-hills': () => import('./azabudai'),
  'barcelona-pavilion': () => import('./barcelona'),
  'church-of-the-light': () => import('./church'),
  pantheon: () => import('./pantheon'),
};
