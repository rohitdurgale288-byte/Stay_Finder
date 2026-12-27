export function filterListings(properties, params) {
  const get = key => params.get(key) || '';
  const amenities = get('amenities').split(',').filter(Boolean);
  return properties.filter(p => {
    const loc = get('location').trim().toLowerCase();
    return (!loc || (p.area + ' ' + p.city).toLowerCase().includes(loc))
      && (!get('college') || (p.college || '').toLowerCase().includes(get('college').toLowerCase()))
      && (!get('type') || p.type === get('type'))
      && (!get('budget') || p.price <= Number(get('budget')))
      && (!get('min') || p.price >= Number(get('min')))
      && (!get('sharing') || p.sharing === get('sharing'))
      && (!get('furnished') || p.furnished === (get('furnished') === 'yes'))
      && (!get('distance') || (p.distance != null && p.distance <= Number(get('distance'))))
      && amenities.every(a => p.amenities?.includes(a));
  });
}
