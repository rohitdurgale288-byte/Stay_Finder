import React, { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { mapsConfigured, searchPropertyAddress } from './services/maps';

export default function AddressLookup({onSelect, initial = '', locationSearch = false}) {
  const [query, setQuery] = useState(initial);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('');
  async function search() {
    if (!query.trim()) return;
    setStatus('loading'); setResults([]);
    try {
      const places = await searchPropertyAddress(query);
      setResults(places); setStatus(places.length ? 'ready' : 'empty');
    } catch { setStatus('error'); }
  }
  return <div className="address-lookup">
    <b>{locationSearch ? 'Search a location on Google Maps' : 'Find property on Google Maps'}</b>
    <p>{locationSearch ? 'Find an address, college or landmark to explore places around it.' : 'Enter the full street address and select the matching result to set its location.'}</p>
    <div className="nearby-search"><input value={query} onChange={e => {setQuery(e.target.value);setResults([]);setStatus('');}}
      onKeyDown={e => {if (e.key === 'Enter') {e.preventDefault();search();}}} placeholder={locationSearch ? 'College, address or landmark' : 'Street, locality, city'} aria-label={locationSearch ? 'Search Google Maps location' : 'Full property address'}/>
      <button type="button" className="button secondary" disabled={!mapsConfigured || status === 'loading' || !query.trim()} onClick={search}><Search size={16}/> {locationSearch ? 'Find location' : 'Find address'}</button>
    </div>
    {!mapsConfigured && <p>Google Maps is not configured.</p>}
    {status === 'loading' && <p role="status">Searching Google Maps…</p>}
    {status === 'empty' && <p role="status">No matching addresses found.</p>}
    {status === 'error' && <p role="alert">Address search could not load. Try again.</p>}
    <div className="address-results">{results.map((p,i) => <button type="button" key={p.id || i} onClick={() => {
      onSelect(p); setQuery(p.address || p.name); setResults([]); setStatus('selected');
    }}><MapPin size={16}/><span><b>{p.name}</b><small>{p.address}</small></span></button>)}</div>
    {status === 'selected' && <p role="status">{locationSearch ? 'Location selected. Nearby suggestions are shown below.' : 'Location selected. Save the listing to use nearby suggestions.'}</p>}
  </div>;
}
