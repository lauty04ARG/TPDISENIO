/**
 * Calcula la distancia geodésica (Haversine) en metros entre dos coordenadas WGS84.
 */
export function calcularDistanciaMetros(lat1, lng1, lat2, lng2) {
  const R = 6371000; // Radio medio terrestre en metros
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Calcula el radio en metros a partir del diámetro.
 */
export function calcularRadio(diametro) {
  const d = Number(diametro);
  return Number.isFinite(d) && d > 0 ? Math.round(d / 2) : 0;
}

/**
 * Determina si un punto (lat, lng) está dentro de una zona circular.
 */
export function estaDentroDeZona(lat, lng, zona) {
  const radio = calcularRadio(zona.diametro);
  const dist = calcularDistanciaMetros(lat, lng, zona.lat, zona.lng);
  return { dentro: dist <= radio, distancia: dist, radio };
}
