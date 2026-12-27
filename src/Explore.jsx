import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Columns3, Sparkles, Map } from 'lucide-react';
import { useStore } from './store';
import { PropertyCard, SearchBar, Empty } from './components';
import { money } from './data';
import { filterListings } from './services/listingSearch';

export default function Explore() {
  const { properties, compare } = useStore();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState('recommended');
  const get = key => params.get(key) || '';
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  }
  const amenities = get('amenities').split(',').filter(Boolean);
  function toggleAmenity(a) { update('amenities', (amenities.includes(a) ? amenities.filter(x => x !== a) : [...amenities, a]).join(',')); }
  const results = filterListings(properties, params).sort((a,b) => sort === 'low' ? a.price-b.price : sort === 'high' ? b.price-a.price : sort === 'rating' ? b.rating-a.rating : 0);
  return <main className="container page">
    <div className="page-heading"><div className="eyebrow">PROPERTY DISCOVERY</div><h1>Explore properties</h1><p>Find a student stay that fits your campus life.</p></div>
    <SearchBar key={[get('location'),get('college'),get('type'),get('budget')].join('|')} initial={{location:get('location'),college:get('college'),type:get('type'),budget:get('budget')}}/>
    <div className="results-toolbar"><div><h2>{results.length} properties</h2><span className="muted">Available stays matching your search</span></div>
      <div className="toolbar-actions"><button className="button secondary mobile-filter" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={17}/> Filters</button>
        <Link className="button secondary" to={'/map' + (params.size ? '?' + params.toString() : '')}><Map size={17}/> Map & nearby stays</Link>
        <label className="sort-label">Sort by <select value={sort} onChange={e => setSort(e.target.value)}><option value="recommended">Recommended</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Highest rated</option></select></label>
      </div>
    </div>
    <div className="explore-layout">
      <aside className={'filters ' + (filtersOpen ? 'filters-open' : '')}>
        <div className="filter-heading"><h3><SlidersHorizontal size={18}/> Filters</h3><button className="plain-link" onClick={() => setParams({})}>Clear all</button></div>
        <label className="field-label">Maximum rent<select value={get('budget')} onChange={e => update('budget',e.target.value)}><option value="">Any rent</option>{[8000,10000,15000,20000].map(n => <option value={n} key={n}>{money(n)}</option>)}</select></label>
        <label className="field-label">Minimum rent<input type="number" min="0" placeholder="No minimum" value={get('min')} onChange={e => update('min',e.target.value)}/></label>
        <label className="field-label">Property type<select value={get('type')} onChange={e => update('type',e.target.value)}><option value="">Any type</option>{['PG','Hostel','Flat'].map(x => <option key={x}>{x}</option>)}</select></label>
        <label className="field-label">Furnishing<select value={get('furnished')} onChange={e => update('furnished',e.target.value)}><option value="">Any</option><option value="yes">Furnished</option><option value="no">Unfurnished</option></select></label>
        <label className="field-label">Room sharing<select value={get('sharing')} onChange={e => update('sharing',e.target.value)}><option value="">Any sharing</option>{['Single','Double','Triple'].map(x => <option key={x}>{x}</option>)}</select></label>
        <label className="field-label">Distance from college<select value={get('distance')} onChange={e => update('distance',e.target.value)}><option value="">Any distance</option>{[1,2,3,5].map(x => <option value={x} key={x}>Within {x} km</option>)}</select></label>
        <div className="filter-group"><b>Amenities</b>{['Wi-Fi','Meals','Laundry','AC','Kitchen','Parking'].map(a => <label className="check-label" key={a}><input type="checkbox" checked={amenities.includes(a)} onChange={() => toggleAmenity(a)}/>{a}</label>)}</div>
        <button className="button secondary mobile-filter" onClick={() => setFiltersOpen(false)}><X size={16}/> Close filters</button>
      </aside>
      <div>{results.length ? <div className="property-grid explore-grid">{results.map(p => <PropertyCard key={p.id} property={p}/>)}</div> : <Empty title="No matching stays">Try changing your location, budget or filters.</Empty>}</div>
    </div>
    <div className="inline-recommend"><Sparkles size={20}/><span>Need a shortlist tailored to you?</span><Link to="/recommendations" className="plain-link">Get recommendations →</Link></div>
    {compare.length > 0 && <div className="compare-tray"><Columns3 size={19}/><span>{compare.length} of 3 selected</span><Link className="button primary" to="/compare">Compare stays</Link></div>}
  </main>;
}
