import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Columns3, Trash2, Trophy, MapPin } from 'lucide-react';
import { useStore } from './store';
import { Empty } from './components';
import { money } from './data';
import { facilities, knownNumber, monthlyCost, coordinates, bestValues, roomTypes } from './services/propertyFacts';

export default function Compare() {
  const { properties, compare, setCompare, toggleCompare, setHistory, setNotice } = useStore();
  const [differences, setDifferences] = useState(false);
  const items = compare.map(id => properties.find(p => p.id === id)).filter(Boolean).slice(0,3);
  const lowestCost = bestValues(items, monthlyCost);
  const lowestRent = bestValues(items, p => p.price);
  const shortest = bestValues(items, p => p.distance);
  const highest = bestValues(items, p => p.rating > 0 ? p.rating : null, 'max');
  const amount = value => knownNumber(value) ? money(value) : 'Not provided';
  const rows = [
    ['Property type', p => p.type], ['Location', p => p.area + ', ' + p.city],
    ['Monthly rent', p => amount(p.price), lowestRent, 'Lowest rent'],
    ['Security deposit', p => amount(p.deposit)], ['Maintenance', p => amount(p.maintenance)],
    ['Electricity', p => amount(p.electricity)],
    ['Estimated monthly cost', p => amount(monthlyCost(p)), lowestCost, 'Lowest cost'],
    ['Room types', p => roomTypes(p).join(', ') || 'Not provided'],
    ['Available rooms', p => knownNumber(p.availableRooms) ? String(p.availableRooms) : 'Not provided'],
    ...facilities.map(f => [f === 'Meals' ? 'Food' : f, p => p.amenities?.includes(f) ? 'Listed' : 'Not listed']),
    ['College', p => p.college || 'Not provided'],
    ['Distance to listed college', p => knownNumber(p.distance) ? p.distance + ' km' : 'Not provided', shortest, 'Shortest distance', true],
    ['Nearby facilities', p => p.nearbyFacilities?.join(', ') || 'Not provided'],
    ['Map location', p => coordinates(p) ? 'Available' : 'Not provided'],
    ['Rating', p => p.rating > 0 ? p.rating + ' / 5' : 'No ratings', highest, 'Highest rating'],
    ['Reviews', p => String(p.reviews || 0)], ['Owner verification', p => p.verified ? 'Verified listing' : 'Unverified']
  ];
  function save() {
    setHistory(old => [{ ids: items.map(p => p.id), date: new Date().toLocaleDateString() }, ...old].slice(0, 10));
    setNotice('Comparison saved to your dashboard');
  }
  function clear() { setCompare([]); setNotice('Comparison cleared'); }
  const visibleRows = rows.filter(([, value, , , collegeDistance]) => {
    if (!differences) return true;
    const values = items.map(p => collegeDistance ? p.college + ': ' + value(p) : value(p));
    return new Set(values).size > 1;
  });
  return <main className="container page"><div className="page-heading"><div className="eyebrow">SHORTLIST</div><h1>Compare properties</h1><p>Review up to three stays side by side.</p></div>
    {!items.length ? <Empty title="No properties selected">Add properties from Explore to compare them here.</Empty> : <>
      <div className="compare-controls"><label className="check-label"><input type="checkbox" checked={differences} onChange={e => setDifferences(e.target.checked)}/> Show differences only</label>
        <button className="button secondary" onClick={clear}><Trash2 size={16}/> Clear comparison</button></div>
      <div className="compare-table-wrap"><table className="compare-table"><thead><tr><th><Columns3 size={22}/> Property</th>{items.map(p => <th key={p.id}><div className="compare-photo"><img src={p.image} alt=""/><button onClick={() => toggleCompare(p.id)} aria-label={'Remove ' + p.name}><X size={16}/></button></div><Link to={'/property/' + p.id}>{p.name}</Link>
        {coordinates(p) && <Link className="compare-map-link" to={'/map?property=' + encodeURIComponent(p.id)}><MapPin size={14}/> View map</Link>}</th>)}</tr></thead>
      <tbody>{visibleRows.map(([label, value, winners, badge, collegeDistance]) => <tr key={label}><th scope="row">{label}</th>{items.map(p => {
        const sameCollege = !collegeDistance || items.every(x => x.college === p.college);
        const highlight = items.length > 1 && winners?.has(p.id) && sameCollege;
        return <td key={p.id} className={highlight ? 'best-cell' : ''}>{value(p)}{highlight && <span className="best-badge"><Trophy size={13}/> {badge}</span>}</td>;
      })}</tr>)}</tbody></table></div>
      {items.some(p => monthlyCost(p) == null) && <p className="muted compare-note">Monthly cost includes rent, maintenance and electricity when all three amounts are provided.</p>}
      <div className="action-row"><Link className="button secondary" to="/explore">Add properties</Link><button className="button primary" disabled={items.length < 2} onClick={save}>Save comparison</button></div>
    </>}
  </main>;
}
