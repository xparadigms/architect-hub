import { buildings } from '@/data/buildings';
import { architects } from '@/data/architects';
import { movements, tracks } from '@/data/extras';
import images from '@/data/images.json';

export { buildings, architects, movements, tracks };

export const getBuilding = (id) => buildings.find((b) => b.id === id);
export const getArchitect = (id) => architects.find((a) => a.id === id);
export const imageFor = (item) => (item?.wiki && images[item.wiki]) || null;
export const buildingsBy = (architectId) => buildings.filter((b) => b.a.includes(architectId));
export const movementsFor = (kind, id) => movements.filter((m) => m[kind].includes(id));
export const tracksFor = (buildingId) => tracks.filter((t) => t.b.includes(buildingId));

export const formatYear = (y) => (y < 1000 ? `${y} CE` : String(y));

// Slim records for client components (keeps long-form text out of the client bundle).
export const buildingCard = (b) => ({
  id: b.id, name: b.name, by: b.by.split(';')[0], year: b.year, yearLabel: formatYear(b.year),
  city: b.city, country: b.country, type: b.type, era: b.era, style: b.style, deep: !!b.deep,
  summary: b.summary, img: imageFor(b)?.thumb || null,
});
export const architectCard = (a) => ({
  id: a.id, name: a.name, kind: a.kind, life: a.life, country: a.country, base: a.base,
  tags: a.tags, tagline: a.tagline, pritzker: a.pritzker, img: imageFor(a)?.thumb || null,
  analyses: buildingsBy(a.id).length,
});
