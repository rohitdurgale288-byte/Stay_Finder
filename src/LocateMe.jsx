import React, { useState } from 'react';
import { LocateFixed } from 'lucide-react';
import { getDeviceLocation, getApproximateLocation } from './services/deviceLocation';
import { mapsConfigured } from './services/maps';

export default function LocateMe({onLocate}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [approximateBusy, setApproximateBusy] = useState(false);
  async function locate() {
    if (!window.isSecureContext) {
      setError('Location requires HTTPS or localhost. Search for an address instead.');
      return;
    }
    setBusy(true); setError('');
    try {
      const position = await getDeviceLocation(navigator.geolocation);
      onLocate(position);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function locateApproximate() {
    setApproximateBusy(true); setError('');
    try {
      const {position, label} = await getApproximateLocation();
      onLocate(position, {approximate:true, label});
    } catch (e) { setError(e.message); }
    finally { setApproximateBusy(false); }
  }
  return <div className="locate-panel">
    <button type="button" className="button primary" onClick={locate} disabled={busy || approximateBusy || !mapsConfigured}>
      <LocateFixed size={18}/> {busy ? 'Detecting location…' : 'Use my location'}
    </button>
    <p>Find apartments within 3 km. Your browser will ask permission, then your location is sent to Google Places for the search.</p>
    {!mapsConfigured && <p>Google Maps is not configured.</p>}
    {error && <p className="form-error" role="alert">{error} Check location permission for this site, or use the alternatives below.</p>}
    <div className="approximate-option">
      <button type="button" className="button secondary" onClick={locateApproximate} disabled={approximateBusy || busy || !mapsConfigured}>
        {approximateBusy ? 'Finding area…' : 'Find approximate area'}
      </button>
      <p>Sends your IP address to IPWho for an approximate area, then searches Google Places nearby.</p>
    </div>
  </div>;
}
