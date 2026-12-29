import coords from '@/data/coords.json';
import { buildings, formatYear } from '@/lib/data';

// The user's Google Maps list where places from the hub are collected.
export const GOOGLE_LIST = 'https://maps.app.goo.gl/H3HMdNciUsGQEyet8';

export const mapQuery = (b) => b.map || `${b.name}, ${b.city}, ${b.country}`;
export const gmapsLink = (b) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(b))}`;

export const places = buildings.filter((b) => coords[b.id]).map((b) => ({
  id: b.id, name: b.name, city: b.city, country: b.country, yearLabel: formatYear(b.year),
  lat: coords[b.id][0], lng: coords[b.id][1], gmaps: gmapsLink(b),
}));
