const norm = value => String(value || '').trim().toLowerCase();
export function matchRoommates(a, b) {
  const factors = [];
  function exact(label, key, weight) {
    if (!norm(a[key]) || !norm(b[key])) return;
    const match = norm(a[key]) === norm(b[key]);
    factors.push({label, weight, fraction:match ? 1 : 0, explanation:match ? 'Same preference' : 'Different preferences'});
  }
  exact('Location','location',25);
  if ([a.minBudget,a.maxBudget,b.minBudget,b.maxBudget].every(v => v !== '' && v != null && Number.isFinite(Number(v)))) {
    const low = Math.max(Number(a.minBudget), Number(b.minBudget));
    const high = Math.min(Number(a.maxBudget), Number(b.maxBudget));
    const overlap = high >= low;
    factors.push({label:'Budget', weight:25, fraction:overlap ? 1 : 0, explanation:overlap ? 'Budget ranges overlap' : 'Budget ranges do not overlap'});
  }
  if (norm(a.college) && norm(b.college) && norm(a.college) === norm(b.college)
      && [a.collegeDistanceKm,b.collegeDistanceKm].every(v => v !== '' && v != null && Number.isFinite(Number(v)) && Number(v) >= 0)) {
    const difference = Math.abs(Number(a.collegeDistanceKm) - Number(b.collegeDistanceKm));
    factors.push({label:'College proximity', weight:15, fraction:Math.max(0,1 - difference / 5),
      explanation:difference.toFixed(1) + ' km difference in preferred distance to the same college'});
  } else exact('College','college',15);
  exact('Room sharing','sharing',15);
  const lifestyle = ['food','sleep','study','cleanliness','smokeFree'].filter(key => norm(a[key]) && norm(b[key]));
  if (lifestyle.length) {
    const same = lifestyle.filter(key => norm(a[key]) === norm(b[key]));
    factors.push({label:'Lifestyle', weight:20, fraction:same.length / lifestyle.length,
      explanation:same.length + ' of ' + lifestyle.length + ' shared preferences match'});
  }
  const total = factors.reduce((sum,f) => sum + f.weight, 0);
  return {score:total ? Math.round(factors.reduce((sum,f) => sum + f.weight * f.fraction, 0) / total * 100) : null, factors};
}
