import { money } from '../data.js';
import { monthlyCost } from './propertyFacts.js';

const suggestions = [
  'Find PGs near my college', 'Show properties under my budget',
  'Which property is best for me?', 'Compare these three properties',
  'Help me find a roommate', 'Calculate my monthly accommodation expenses',
  'Find properties with food and Wi-Fi'
];
export { suggestions };
const normalize = s => String(s || '').toLowerCase().trim();
function budgetNumbers(text) {
  return [...text.matchAll(/(?:₹|rs\.?\s*)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b)?/gi)]
    .map(m => Number(m[1].replaceAll(',','')) * (m[2] ? 1000 : 1)).filter(n => n >= 100);
}
function searchLink(criteria) {
  const params = new URLSearchParams();
  Object.entries(criteria).forEach(([key,value]) => { if (value) params.set(key,String(value)); });
  return '/explore' + (params.size ? '?' + params.toString() : '');
}
export function answerQuestion(message, {properties, profile = {}, compare = []}) {
  const q = normalize(message);
  const action = (label, to) => ({label,to});
  if (/compar/.test(q)) {
    const count = compare.filter(id => properties.some(p => p.id === id)).length;
    return count >= 2
      ? {text:'Your comparison contains ' + count + ' properties. Open the table to review their costs and distances.', actions:[action('Open comparison','/compare')]}
      : {text:'Select at least two properties using Compare on their cards. You can select up to three.', actions:[action('Explore properties','/explore')]};
  }
  if (/roommate|room mate/.test(q)) return {text:'Roommate matching and connections require a signed-in student account. You can prepare your preferences locally for now.', actions:[action('Open roommate preferences','/roommates')]};
  if (/expense|monthly cost|total cost|calculate/.test(q)) {
    const p = properties.find(p => q.includes(normalize(p.name)));
    if (p) {
      const total = monthlyCost(p);
      return {text:total == null ? p.name + ' lists rent of ' + money(p.price) + ' per month. Maintenance or electricity is not provided, so a full monthly total is unavailable.' : p.name + ' has an estimated monthly cost of ' + money(total) + ' including rent, maintenance and electricity.', actions:[action('View property','/property/' + p.id)]};
    }
    const numbers = budgetNumbers(q);
    if (numbers.length) return {text:'The amounts you entered total ' + money(numbers.reduce((a,b) => a+b,0)) + '. Include rent and any recurring charges you expect to pay.'};
    return {text:'Tell me a property name or enter your monthly rent and charges, for example “calculate 8500 + 600 + 400”.', actions:[action('Explore properties','/explore')]};
  }
  if (/find|show|property|properties|pg\b|hostel|flat|recommend|best|budget|near|food|wifi|wi-fi/.test(q)) {
    const criteria = {};
    const type = /\bpgs?\b/.test(q) ? 'PG' : /hostel/.test(q) ? 'Hostel' : /\bflats?\b/.test(q) ? 'Flat' : '';
    if (type) criteria.type = type;
    const college = [...new Set(properties.map(p => p.college).filter(Boolean))].find(c => q.includes(normalize(c)))
      || (/my college/.test(q) ? profile.college : '');
    if (college) criteria.college = college;
    const location = [...new Set(properties.flatMap(p => [p.area,p.city]).filter(Boolean))].find(l => q.includes(normalize(l)));
    if (location) criteria.location = location;
    const amounts = budgetNumbers(q);
    if (amounts.length > 1) { criteria.min = Math.min(...amounts); criteria.budget = Math.max(...amounts); }
    else if (amounts.length) criteria.budget = amounts[0];
    else if (/my budget|best for me/.test(q) && Number(profile.budget) > 0) criteria.budget = Number(profile.budget);
    const amenities = [];
    if (/food|meal/.test(q)) amenities.push('Meals');
    if (/wi.?fi|internet/.test(q)) amenities.push('Wi-Fi');
    if (/laundry/.test(q)) amenities.push('Laundry');
    if (/parking/.test(q)) amenities.push('Parking');
    if (amenities.length) criteria.amenities = amenities.join(',');
    if (/my college/.test(q) && !college) return {text:'Add your college in your student profile or tell me its name to search nearby.', actions:[action('Edit profile','/dashboard?tab=profile')]};
    if (/my budget/.test(q) && !criteria.budget) return {text:'What is your monthly budget? You can also add it to your profile.', actions:[action('Edit profile','/dashboard?tab=profile')]};
    const matches = properties.filter(p => (!type || p.type === type)
      && (!college || normalize(p.college).includes(normalize(college)))
      && (!location || [p.area,p.city].includes(location))
      && (!criteria.budget || p.price <= criteria.budget)
      && (!criteria.min || p.price >= criteria.min)
      && amenities.every(a => p.amenities?.includes(a)))
      .sort((a,b) => (b.rating || 0) - (a.rating || 0) || (a.distance ?? Infinity) - (b.distance ?? Infinity));
    if (!matches.length) return {text:'No current listings match those preferences. Try a broader location, budget or property type.'};
    return {text:'I found ' + matches.length + ' matching ' + (matches.length === 1 ? 'stay' : 'stays') + '. These are the highest rated matches from the current listings.',
      actions:[...matches.slice(0,3).map(p => action(p.name + ' · ' + money(p.price) + '/mo','/property/' + p.id)), action('See matching results',searchLink(criteria))]};
  }
  if (/save|favourite|favorite/.test(q)) return {text:'Use the heart on a property card to save it. Your saved stays appear in the student dashboard.', actions:[action('Saved properties','/dashboard?tab=saved')]};
  return {text:'I can search current listings, compare selected stays and add monthly costs. Tell me a college, location, budget or amenity to get started.'};
}
