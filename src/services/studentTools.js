import { knownNumber } from './propertyFacts.js';

export function calculateRent(values) {
  const amount = key => knownNumber(values[key]) ? Number(values[key]) : 0;
  const monthly = ['rent','food','electricity','other'].reduce((sum, key) => sum + amount(key), 0);
  return {monthly, upfront:monthly + amount('deposit')};
}

export function matchProperties(properties, preferences) {
  const normalize = value => String(value || '').trim().toLowerCase();
  const budget = Number(preferences.budget);
  const location = normalize(preferences.location);
  const college = normalize(preferences.college);
  return properties.map(property => {
    const reasons = [];
    let score = 0;
    if (budget > 0 && knownNumber(property.price) && Number(property.price) <= budget) { score += 40; reasons.push('Within budget'); }
    if (location && normalize(property.area + ' ' + property.city).includes(location)) { score += 25; reasons.push('Preferred location'); }
    if (college && normalize(property.college).includes(college)) { score += 30; reasons.push('Near your college'); }
    if (knownNumber(property.availableRooms) && Number(property.availableRooms) > 0) { score += 5; reasons.push('Rooms available'); }
    return {property, score, reasons};
  }).filter(item => (!budget || Number(item.property.price) <= budget) && item.score > 0)
    .sort((a,b) => b.score - a.score || (b.property.rating || 0) - (a.property.rating || 0));
}

export function slotTaken(bookings, propertyId, date, time) {
  return bookings.some(b => b.propertyId === propertyId && b.date === date && b.time === time && b.status !== 'Cancelled' && b.status !== 'Declined');
}
export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
