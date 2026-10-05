const MAPS_SEARCH = "https://www.google.com/maps/search/?api=1&query=";

export function mapsSearchUrl(query: string) {
  return `${MAPS_SEARCH}${encodeURIComponent(query)}`;
}

/** Prefer an explicit Maps URL. Otherwise search by place name. */
export function mapsLink(mapsUrl: string, location: string, title: string) {
  const explicit = mapsUrl.trim();
  if (/^https?:\/\//i.test(explicit)) return explicit;
  const query = explicit || location.trim() || title.trim();
  if (!query) return null;
  return mapsSearchUrl(query);
}
