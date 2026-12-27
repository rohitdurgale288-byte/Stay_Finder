export function toggleSelection(ids, id) {
  const unique = [...new Set(ids)].slice(0,3);
  if (unique.includes(id)) return unique.filter(value => value !== id);
  return unique.length < 3 ? [...unique,id] : unique;
}
