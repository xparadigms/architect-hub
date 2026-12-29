import { buildings } from '@/data/buildings';
import { architects } from '@/data/architects';
import { movements, tracks } from '@/data/extras';
import images from '@/data/images.json';
import gallery from '@/data/gallery.json';
import { MODELS, hasModel } from '@/models/list';

export { buildings, architects, movements, tracks, MODELS, hasModel };

export const getBuilding = (id) => buildings.find((b) => b.id === id);
export const getArchitect = (id) => architects.find((a) => a.id === id);
const keyOf = (item) => `${item.works ? 'a' : 'b'}:${item.id}`;
// All photographs for an entry (see scripts/fetch-gallery.mjs).
export const galleryFor = (item) => gallery[keyOf(item)] || [];
// Lead photograph: the article's lead image, or failing that the first gallery photo.
export const imageFor = (item) => (item?.wiki && images[item.wiki]) || galleryFor(item)[0] || null;
export const buildingsBy = (architectId) => buildings.filter((b) => b.a.includes(architectId));
export const movementsFor = (kind, id) => movements.filter((m) => m[kind].includes(id));
export const tracksFor = (buildingId) => tracks.filter((t) => t.b.includes(buildingId));

export const formatYear = (y) => (y < 0 ? `${-y} BCE` : y < 1000 ? `${y} CE` : String(y));

// Slim records for client components (keeps long-form text out of the client bundle).
export const buildingCard = (b) => ({
  id: b.id, name: b.name, by: b.by.split(';')[0], year: b.year, yearLabel: formatYear(b.year),
  city: b.city, country: b.country, type: b.type, era: b.era, style: b.style, deep: !!b.deep,
  summary: b.summary, img: imageFor(b)?.thumb || null, model: hasModel(b.id), photos: galleryFor(b).length,
});
export const architectCard = (a) => ({
  id: a.id, name: a.name, kind: a.kind, life: a.life, country: a.country, base: a.base,
  tags: a.tags, tagline: a.tagline, pritzker: a.pritzker, img: imageFor(a)?.thumb || null,
  analyses: buildingsBy(a.id).length,
});
