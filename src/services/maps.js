let loading;
let initializationFailed = false;
const mapsKey = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY;
export const mapsConfigured = Boolean(mapsKey);
export function loadMaps() {
  if (initializationFailed) return Promise.reject(new Error('Google Maps could not initialize.'));
  if (window.google?.maps?.importLibrary) return Promise.resolve(window.google.maps);
  if (!mapsConfigured) return Promise.reject(new Error('Google Maps is not configured.'));
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const callback = '__stayfinderMapsReady';
      window[callback] = () => { delete window[callback]; resolve(window.google.maps); };
      window.gm_authFailure = () => {
        initializationFailed = true;
        window.dispatchEvent(new Event('stayfinder-maps-unavailable'));
      };
      const query = new URLSearchParams({key:mapsKey, callback, v:'weekly', loading:'async'});
      script.src = 'https://maps.googleapis.com/maps/api/js?' + query.toString();
      script.async = true;
      script.onerror = () => { script.remove(); delete window[callback]; reject(new Error('Google Maps could not be loaded.')); };
      document.head.appendChild(script);
    }).catch(error => { loading = undefined; throw error; });
  }
  return loading;
}
export async function searchNearby(center, category, text) {
  const maps = await loadMaps();
  const library = await maps.importLibrary('places');
  return requestNearby(library, center, category, text);
}
export function requestNearby({Place, SearchNearbyRankPreference}, center, category, text) {
  const fields = ['id','displayName','location','formattedAddress','googleMapsURI'];
  if (text?.trim()) {
    return Place.searchByText({textQuery:text.trim(), fields, locationBias:{center, radius:3000}, maxResultCount:15});
  }
  if (category === 'apartment') {
    return Place.searchNearby({fields, locationRestriction:{center, radius:3000},
      includedTypes:['apartment_building','apartment_complex','condominium_complex','housing_complex'],
      rankPreference:SearchNearbyRankPreference.DISTANCE, maxResultCount:20});
  }
  const types = {college:'university', restaurant:'restaurant', hospital:'hospital', grocery:'grocery_store', transit:'transit_station', cafe:'cafe'};
  if (!types[category]) throw new Error('Choose a place category.');
  return Place.searchNearby({fields, locationRestriction:{center, radius:3000}, includedTypes:[types[category]],
    rankPreference:SearchNearbyRankPreference.DISTANCE, maxResultCount:15});
}
export function placeToResult(place) {
  if (!place.location) return null;
  return {id:place.id, name:place.displayName, address:place.formattedAddress, url:place.googleMapsURI,
    position:{lat:place.location.lat(), lng:place.location.lng()}};
}
export async function searchPropertyAddress(query) {
  const maps = await loadMaps();
  const {Place} = await maps.importLibrary('places');
  const {places} = await Place.searchByText({textQuery:query.trim(), fields:['id','displayName','formattedAddress','location'], maxResultCount:5});
  return (places || []).map(placeToResult).filter(Boolean);
}
export async function travelEstimate(origin, destination) {
  const maps = await loadMaps();
  const {Route} = await maps.importLibrary('routes');
  const {routes} = await Route.computeRoutes({origin, destination, travelMode:'DRIVING', fields:['distanceMeters','durationMillis']});
  if (!routes?.length) return null;
  return {kilometres:routes[0].distanceMeters / 1000, minutes:Math.ceil(routes[0].durationMillis / 60000)};
}
