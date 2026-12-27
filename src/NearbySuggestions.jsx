import React, { useEffect, useState } from 'react';
import { MapPin, Navigation, Search, ExternalLink } from 'lucide-react';
import { mapsConfigured, placeToResult, searchNearby } from './services/maps';
import { distanceKm } from './services/propertyFacts';

const categories = [
  ['apartment','Apartments'], ['restaurant','Restaurants'], ['cafe','Cafés'], ['grocery','Groceries'],
  ['college','Colleges'], ['hospital','Hospitals'], ['transit','Transport']
];
export default function NearbySuggestions({position, onPlacesChange, onFocusPlace, onEstimate, routeBusy = false, initialCategory = 'restaurant'}) {
  const [category, setCategory] = useState(initialCategory);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('loading');
  const {lat, lng} = position;
  useEffect(() => {
    if (!mapsConfigured) { setStatus('unavailable'); return; }
    let cancelled = false;
    setStatus('loading'); setResults([]); onPlacesChange?.([]);
    searchNearby({lat,lng}, category, query).then(({places}) => {
      if (cancelled) return;
      const nearby = (places || []).map(placeToResult).filter(Boolean)
        .map(p => ({...p, distance:distanceKm({lat,lng},p.position)}))
        .filter(p => p.distance <= 3).sort((a,b) => a.distance - b.distance);
      setResults(nearby); onPlacesChange?.(nearby); setStatus(nearby.length ? 'ready' : 'empty');
    }).catch(() => { if (!cancelled) setStatus('error'); });
    return () => { cancelled = true; };
  }, [lat,lng,category,query,onPlacesChange]);
  function changeCategory(value) { setCategory(value); setQuery(''); setDraft(''); }
  return <section className="nearby-panel form-panel">
    <div className="nearby-heading"><div><h2>{category === 'apartment' ? 'Nearby apartments' : 'Explore nearby'}</h2>
      <p>Live Google Maps suggestions within 3 km of the selected location.</p></div></div>
    <div className="nearby-tabs" aria-label="Place categories">{categories.map(([value,label]) => <button key={value} type="button" className={category === value ? 'active' : ''} onClick={() => changeCategory(value)}>{label}</button>)}</div>
    <form className="nearby-search" onSubmit={e => {e.preventDefault();setQuery(draft.trim());}}>
      <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Search a specific place or type" aria-label="Search nearby places"/>
      <button className="button secondary" disabled={!mapsConfigured}><Search size={16}/> Search</button>
      {query && <button type="button" className="plain-link" onClick={() => {setQuery('');setDraft('');}}>Reset</button>}
    </form>
    {status === 'loading' && <div className="nearby-loading" role="status">Finding nearby places on Google Maps…</div>}
    {status === 'unavailable' && <p role="status">Google Maps is not configured.</p>}
    {status === 'error' && <p role="alert">Google Places could not load results. Check the Maps configuration and try again.</p>}
    {status === 'empty' && <p role="status">No matching places found within 3 km. Try another search.</p>}
    {status === 'ready' && <div className="nearby-cards">{results.map((place,i) => <article className="nearby-place" key={place.id || i}>
      <div className="nearby-place-icon">{onFocusPlace ? <b>{i + 1}</b> : <MapPin size={18}/>}</div><div className="nearby-place-content"><b>{place.name}</b>
        {place.address && <p>{place.address}</p>}<small>{place.distance.toFixed(1)} km straight line</small>
        <div className="nearby-place-actions">{onFocusPlace && <button type="button" onClick={() => onFocusPlace(i)}><MapPin size={14}/> Show on map</button>}{place.url && <a href={place.url} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Google Maps</a>}
          {onEstimate && <button disabled={routeBusy} onClick={() => onEstimate(place)}><Navigation size={14}/> Estimate drive</button>}</div>
      </div>
    </article>)}</div>}
    {category === 'apartment' && <p className="maps-attribution">Google Maps places may include residential buildings. Contact the property to confirm rent and availability.</p>}
    <p className="maps-attribution">Google Maps</p>
  </section>;
}
