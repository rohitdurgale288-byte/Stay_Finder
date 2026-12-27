export function getDeviceLocation(geolocation, deadlineMs = 25000) {
  return new Promise((resolve, reject) => {
    if (!geolocation) {
      reject(new Error('Location detection is unavailable in this browser.'));
      return;
    }
    let finished = false;
    const finish = (callback, value) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      callback(value);
    };
    // Browser timeouts exclude time spent waiting for permission.
    const timer = setTimeout(() => finish(reject, new Error('Location request timed out. Allow location access and retry, or search for an address.')), deadlineMs);
    const request = highAccuracy => { try { geolocation.getCurrentPosition(
      position => {
        if (finished) return;
        const {latitude:lat, longitude:lng} = position.coords;
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
          finish(reject, new Error('The browser returned an invalid location.')); return;
        }
        finish(resolve, {lat,lng});
      },
      error => {
        if (finished) return;
        if (highAccuracy && (error.code === 2 || error.code === 3)) { request(false); return; }
        const messages = {1:'Location permission was denied. You can search for an address instead.',
          2:'Your location could not be determined. Try again or search for an address.',
          3:'Location detection timed out. Try again or search for an address.'};
        finish(reject, new Error(messages[error.code] || 'Location detection failed.'));
      },
      {enableHighAccuracy:highAccuracy, timeout:highAccuracy ? 8000 : 12000, maximumAge:highAccuracy ? 0 : 60000}
    ); } catch (error) { finish(reject, error); } };
    request(true);
  });
}

export async function getApproximateLocation(fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetchImpl('https://ipwho.is/?fields=success,city,region,country,latitude,longitude', {
      signal:controller.signal, referrerPolicy:'no-referrer'
    });
    if (!response.ok) throw new Error();
    const data = await response.json();
    const {latitude:lat, longitude:lng} = data;
    if (!data.success || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) throw new Error();
    return {position:{lat,lng}, label:[data.city || data.region, data.country].filter(Boolean).join(', ') || 'network area'};
  } catch {
    throw new Error('Approximate area is unavailable. Search for your city or address instead.');
  } finally { clearTimeout(timer); }
}
