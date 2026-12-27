export const facilities = ['Wi-Fi', 'Meals', 'Laundry', 'Parking', 'CCTV', 'AC', 'Housekeeping', 'Attached bathroom'];
export const knownNumber = value => value !== '' && value != null && Number.isFinite(Number(value)) && Number(value) >= 0;
export function monthlyCost(p) {
  if (!knownNumber(p.price) || !knownNumber(p.maintenance) || !knownNumber(p.electricity)) return null;
  return Number(p.price) + Number(p.maintenance) + Number(p.electricity);
}
export function coordinates(p) {
  if (p.latitude === '' || p.latitude == null || p.longitude === '' || p.longitude == null) return null;
  const lat = Number(p.latitude), lng = Number(p.longitude);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? {lat, lng} : null;
}
export function distanceKm(a, b) {
  if (!a || !b) return null;
  const rad = n => n * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(Math.min(1, h)), Math.sqrt(Math.max(0, 1 - h)));
}
export function nearbyFlats(properties, center, radiusKm = 3) {
  if (!center) return [];
  return properties.filter(p => p.type === 'Flat' && coordinates(p))
    .map(p => ({property:p, distance:distanceKm(center, coordinates(p))}))
    .filter(item => item.distance <= radiusKm).sort((a,b) => a.distance - b.distance);
}
export function bestValues(items, getter, direction = 'min') {
  const values = items.map(getter).filter(knownNumber).map(Number);
  if (!values.length) return new Set();
  const best = direction === 'max' ? Math.max(...values) : Math.min(...values);
  return new Set(items.filter(p => knownNumber(getter(p)) && Number(getter(p)) === best).map(p => p.id));
}
export function roomTypes(p) { return Array.isArray(p.roomTypes) ? p.roomTypes : p.sharing ? [p.sharing] : []; }
