import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, AlertCircle } from 'lucide-react';
import { useStore } from './store';
import { coordinates, nearbyFlats } from './services/propertyFacts';
import { filterListings } from './services/listingSearch';
import { loadMaps, mapsConfigured, travelEstimate } from './services/maps';
import { money } from './data';
import NearbySuggestions from './NearbySuggestions';
import AddressLookup from './AddressLookup';
import LocateMe from './LocateMe';

export default function PropertyMap() {
  const { properties } = useStore();
  const [params, setParams] = useSearchParams();
  const [map, setMap] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(params.get('property') || '');
  const [searchCenter, setSearchCenter] = useState(null);
  const [places, setPlaces] = useState([]);
  const [routeResult, setRouteResult] = useState('');
  const [routeBusy, setRouteBusy] = useState(false);
  const host = useRef(null);
  const markerClass = useRef(null);
  const markers = useRef([]);
  const nearbyMarkers = useRef([]);
  const mapSection = useRef(null);
  const info = useRef(null);
  const list = useMemo(() => filterListings(properties, params), [properties, params]);
  const mapped = list.filter(p => coordinates(p));
  const active = mapped.find(p => p.id === selected);
  const activeCoords = active ? coordinates(active) : searchCenter?.position || null;
  const lat = activeCoords?.lat, lng = activeCoords?.lng;
  const localFlats = searchCenter?.id === 'device' ? nearbyFlats(list, searchCenter.position) : [];
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key,value); else next.delete(key);
    next.delete('property'); setParams(next, {replace:true});
  }
  useEffect(() => {
    if (!mapsConfigured) return;
    let cancelled = false;
    const unavailable = () => { if (!cancelled) setError('Google Maps could not initialize. Check the Maps project configuration.'); };
    window.addEventListener('stayfinder-maps-unavailable', unavailable);
    loadMaps().then(async maps => {
      const [{Map}, {AdvancedMarkerElement}] = await Promise.all([maps.importLibrary('maps'), maps.importLibrary('marker')]);
      if (cancelled || !host.current) return;
      markerClass.current = AdvancedMarkerElement;
      info.current = new maps.InfoWindow();
      setMap(new Map(host.current, {center:{lat:22.5,lng:79}, zoom:5, mapId:import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID'}));
    }).catch(() => { if (!cancelled) setError('Map could not be loaded. Check the Google Maps configuration and connection.'); });
    return () => { cancelled = true; window.removeEventListener('stayfinder-maps-unavailable', unavailable); };
  }, []);
  useEffect(() => {
    if (!map) return;
    const maps = window.google.maps;
    const bounds = new maps.LatLngBounds();
    markers.current.forEach(marker => { marker.map = null; });
    markers.current = mapped.map(p => {
      const position = coordinates(p);
      bounds.extend(position);
      const marker = new markerClass.current({map, position, title:p.name});
      marker.addListener('click', () => {
        setSelected(p.id); setSearchCenter(null); setPlaces([]);
        const content = document.createElement('div');
        const title = document.createElement('strong'); title.textContent = p.name;
        const price = document.createElement('p'); price.textContent = money(p.price) + ' / month';
        const link = document.createElement('a'); link.href = '/property/' + encodeURIComponent(p.id); link.textContent = 'View property';
        content.append(title, price, link); info.current.setContent(content); info.current.open({map, anchor:marker});
      });
      return marker;
    });
    if (mapped.length && !mapped.some(p => p.id === params.get('property'))) {
      if (mapped.length === 1) { map.setCenter(coordinates(mapped[0])); map.setZoom(14); }
      else map.fitBounds(bounds);
    }
    if (mapped.some(p => p.id === params.get('property'))) { map.setCenter(coordinates(mapped.find(p => p.id === params.get('property')))); map.setZoom(15); }
    return () => { markers.current.forEach(marker => { marker.map = null; }); info.current?.close(); };
  }, [map, list]);
  useEffect(() => { setPlaces([]); setRouteResult(''); }, [selected, searchCenter]);
  useEffect(() => {
    if (!map || !searchCenter || !markerClass.current) return;
    map.setCenter(searchCenter.position); map.setZoom(15);
    const marker = new markerClass.current({map, position:searchCenter.position, title:searchCenter.name});
    return () => { marker.map = null; };
  }, [map, searchCenter]);
  useEffect(() => {
    if (!map || !markerClass.current) return;
    const openPlace = (place, marker) => {
      const content = document.createElement('div');
      const title = document.createElement('strong'); title.textContent = place.name;
      const address = document.createElement('p'); address.textContent = place.address || 'Address unavailable';
      content.append(title, address);
      if (place.url) {
        const link = document.createElement('a'); link.href = place.url; link.target = '_blank'; link.rel = 'noreferrer'; link.textContent = 'Open in Google Maps'; content.append(link);
      }
      info.current.setContent(content); info.current.open({map, anchor:marker});
    };
    nearbyMarkers.current = places.map((place, index) => {
      const pin = document.createElement('div');
      pin.className = 'nearby-map-pin'; pin.textContent = String(index + 1);
      const marker = new markerClass.current({map, position:place.position, title:place.name, content:pin, gmpClickable:true});
      marker.addListener('click', () => openPlace(place, marker));
      return {marker, open:() => openPlace(place, marker)};
    });
    if (places.length && lat != null) {
      const bounds = new window.google.maps.LatLngBounds();
      bounds.extend({lat,lng});
      places.forEach(place => bounds.extend(place.position));
      map.fitBounds(bounds);
    }
    return () => { nearbyMarkers.current.forEach(({marker}) => { marker.map = null; }); nearbyMarkers.current = []; info.current?.close(); };
  }, [map, places, lat, lng]);
  function focusPlace(index) {
    const item = nearbyMarkers.current[index];
    if (!map || !item) return;
    map.panTo(places[index].position); map.setZoom(16); item.open();
    mapSection.current?.scrollIntoView({behavior:'smooth', block:'center'});
  }
  async function estimate(place) {
    setRouteBusy(true); setRouteResult('');
    try {
      const route = await travelEstimate({lat,lng}, place.position);
      setRouteResult(route && Number.isFinite(route.kilometres) ? place.name + ': ' + route.kilometres.toFixed(1) + ' km by car' + (Number.isFinite(route.minutes) ? ' · ' + route.minutes + ' min' : '') : 'No driving route found.');
    } catch { setRouteResult('Travel estimate unavailable. Check the Routes API configuration.'); }
    finally { setRouteBusy(false); }
  }
  return <main className="container page">
    <div className="page-heading"><div className="eyebrow">LOCATION EXPLORER</div><h1>Property map</h1><p>Explore stays and nearby places using listing coordinates.</p></div>
    <LocateMe onLocate={(position, info) => {
      setSelected(''); setSearchCenter({id:'device', name:info?.approximate ? 'Approximate area: ' + info.label : 'Your location', position});
    }}/>
    <AddressLookup locationSearch onSelect={place => {setSelected('');setSearchCenter(place);}}/>
    <div className="map-filters form-panel">
      {[['location','Location'],['college','College']].map(([key,label]) => <label className="field-label" key={key}>{label}<input value={params.get(key) || ''} onChange={e => update(key,e.target.value)} placeholder={'Search ' + label.toLowerCase()}/></label>)}
      <label className="field-label">Maximum rent<select value={params.get('budget') || ''} onChange={e => update('budget',e.target.value)}><option value="">Any rent</option>{[8000,10000,15000,20000].map(n => <option key={n} value={n}>{money(n)}</option>)}</select></label>
      <label className="field-label">Property type<select value={params.get('type') || ''} onChange={e => update('type',e.target.value)}><option value="">Any type</option>{['PG','Hostel','Flat'].map(t => <option key={t}>{t}</option>)}</select></label>
      <label className="field-label">College distance<select value={params.get('distance') || ''} onChange={e => update('distance',e.target.value)}><option value="">Any distance</option>{[1,2,3,5].map(n => <option key={n} value={n}>Within {n} km</option>)}</select></label>
      <button className="button secondary" onClick={() => setParams({})}>Clear filters</button>
    </div>
    <div className="map-layout"><div ref={mapSection}>
      {!mapsConfigured || error ? <div className="map-placeholder"><AlertCircle size={25}/><h3>Map unavailable</h3><p>{error || 'Configure the Google Maps browser key to load the map.'}</p></div> : null}
      {mapsConfigured && !error && <div className="map-canvas" ref={host}/>}
      <p className="muted map-caption">{mapped.length} listings mapped · {list.length - mapped.length} without coordinates{activeCoords ? ` · ${places.length} nearby places shown` : ' · Select a location to find nearby places'}</p>
      {activeCoords && <>
        <p className="nearby-location-label"><MapPin size={16}/> {active?.name || searchCenter?.name}</p>
        <NearbySuggestions key={active?.id || searchCenter?.id || 'location'} position={activeCoords}
          initialCategory="apartment" onFocusPlace={focusPlace}
          onPlacesChange={setPlaces} onEstimate={estimate} routeBusy={routeBusy}/>
        {routeResult && <p role="status" className="muted">{routeResult}</p>}
      </>}
    </div><aside className="map-list"><h2>Matching stays</h2>{list.length ? list.map(p => <div className={'map-list-item ' + (selected === p.id ? 'active' : '')} key={p.id}>
      <button disabled={!coordinates(p)} onClick={() => {setSearchCenter(null);setSelected(p.id); if (map && coordinates(p)) {map.setCenter(coordinates(p));map.setZoom(15);}}}><MapPin size={17}/><span><b>{p.name}</b><small>{coordinates(p) ? p.area + ', ' + p.city : 'Coordinates not provided'}</small></span></button>
      <Link to={'/property/' + p.id}>{money(p.price)} / mo →</Link>
    </div>) : <p className="muted">No matching properties.</p>}</aside></div>
    {activeCoords && <>
      {searchCenter?.id === 'device' && <section className="nearby-panel form-panel">
        <h2>Nearby StayFinder flats</h2>
        {localFlats.length ? <div className="nearby-results">{localFlats.map(({property:p,distance}) => <div className="list-item" key={p.id}>
          <div><b>{p.name}</b><p>{money(p.price)} / month · {distance.toFixed(1)} km straight line</p></div>
          <Link className="plain-link" to={'/property/' + p.id}>View stay</Link>
        </div>)}</div> : <p className="muted">No StayFinder flats with recorded coordinates match the current filters within 3 km.</p>}
      </section>}
    </>}
    <Link className="back-link" to={'/explore' + (params.size ? '?' + params.toString() : '')}>← Back to results</Link>
  </main>;
}
