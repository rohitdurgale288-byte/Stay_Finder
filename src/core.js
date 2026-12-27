// src/data.js
var initialProperties = [
  { id: "1", name: "The Urban Nest PG", area: "Koramangala", city: "Bengaluru", college: "Christ University", price: 8500, deposit: 17e3, distance: 1.2, rating: 4.8, reviews: 124, type: "PG", sharing: "Double", furnished: true, amenities: ["Wi-Fi", "Meals", "Laundry", "AC"], image: "/images/room-1.jpg", owner: "Aarav Mehta", verified: true },
  { id: "2", name: "Maple House Residences", area: "Indiranagar", city: "Bengaluru", college: "MIT Bengaluru", price: 12e3, deposit: 24e3, distance: 2.1, rating: 4.7, reviews: 86, type: "Flat", sharing: "Single", furnished: true, amenities: ["Wi-Fi", "Kitchen", "Parking", "AC"], image: "/images/room-2.jpg", owner: "Neha Rao", verified: true },
  { id: "3", name: "Campus Corner Hostel", area: "HSR Layout", city: "Bengaluru", college: "NIFT Bengaluru", price: 6500, deposit: 1e4, distance: 0.8, rating: 4.6, reviews: 98, type: "Hostel", sharing: "Triple", furnished: true, amenities: ["Wi-Fi", "Meals", "Laundry"], image: "/images/room-3.jpg", owner: "Riya Shah", verified: true },
  { id: "4", name: "The Ivy Student House", area: "Kothrud", city: "Pune", college: "MIT World Peace University", price: 9500, deposit: 19e3, distance: 1.5, rating: 4.9, reviews: 63, type: "PG", sharing: "Double", furnished: true, amenities: ["Wi-Fi", "Meals", "AC"], image: "/images/room-4.jpg", owner: "Dev Patil", verified: true },
  { id: "5", name: "Northside Shared Living", area: "Vijay Nagar", city: "Indore", college: "IPS Academy", price: 7500, deposit: 12e3, distance: 2.4, rating: 4.5, reviews: 42, type: "Flat", sharing: "Double", furnished: false, amenities: ["Wi-Fi", "Kitchen", "Parking"], image: "/images/room-5.jpg", owner: "Kabir Jain", verified: true },
  { id: "6", name: "Garden View Rooms", area: "Hauz Khas", city: "New Delhi", college: "IIT Delhi", price: 10500, deposit: 21e3, distance: 1.8, rating: 4.7, reviews: 57, type: "PG", sharing: "Single", furnished: true, amenities: ["Wi-Fi", "Meals", "Laundry", "AC"], image: "/images/room-6.jpg", owner: "Ananya Sen", verified: true }
];
var cities = [
  { name: "Bengaluru", areas: "Koramangala, HSR Layout", image: "/images/room-1.jpg" },
  { name: "Pune", areas: "Kothrud, Viman Nagar", image: "/images/room-4.jpg" },
  { name: "New Delhi", areas: "Hauz Khas, North Campus", image: "/images/room-6.jpg" },
  { name: "Indore", areas: "Vijay Nagar, Bhawarkua", image: "/images/room-5.jpg" }
];
var roommates = [
  { name: "Ananya Sharma", initials: "AS", college: "Christ University", location: "Koramangala", budget: "\u20B98,000 \u2013 \u20B912,000", sharing: "Double", score: 96, color: "lavender" },
  { name: "Rahul Verma", initials: "RV", college: "NIFT Bengaluru", location: "HSR Layout", budget: "\u20B96,000 \u2013 \u20B99,000", sharing: "Triple", score: 89, color: "peach" },
  { name: "Meera Kulkarni", initials: "MK", college: "MIT World Peace University", location: "Kothrud", budget: "\u20B98,000 \u2013 \u20B911,000", sharing: "Double", score: 85, color: "mint" }
];
var money = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");

// src/services/comparisonSelection.js
function toggleSelection(ids, id) {
  const unique = [...new Set(ids)].slice(0, 3);
  if (unique.includes(id)) return unique.filter((value) => value !== id);
  return unique.length < 3 ? [...unique, id] : unique;
}

// src/services/deviceLocation.js
function getDeviceLocation(geolocation, deadlineMs = 25e3) {
  return new Promise((resolve, reject) => {
    if (!geolocation) {
      reject(new Error("Location detection is unavailable in this browser."));
      return;
    }
    let finished = false;
    const finish = (callback, value) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      callback(value);
    };
    const timer = setTimeout(() => finish(reject, new Error("Location request timed out. Allow location access and retry, or search for an address.")), deadlineMs);
    const request = (highAccuracy) => {
      try {
        geolocation.getCurrentPosition(
          (position) => {
            if (finished) return;
            const { latitude: lat, longitude: lng } = position.coords;
            if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
              finish(reject, new Error("The browser returned an invalid location."));
              return;
            }
            finish(resolve, { lat, lng });
          },
          (error) => {
            if (finished) return;
            if (highAccuracy && (error.code === 2 || error.code === 3)) {
              request(false);
              return;
            }
            const messages = {
              1: "Location permission was denied. You can search for an address instead.",
              2: "Your location could not be determined. Try again or search for an address.",
              3: "Location detection timed out. Try again or search for an address."
            };
            finish(reject, new Error(messages[error.code] || "Location detection failed."));
          },
          { enableHighAccuracy: highAccuracy, timeout: highAccuracy ? 8e3 : 12e3, maximumAge: highAccuracy ? 0 : 6e4 }
        );
      } catch (error) {
        finish(reject, error);
      }
    };
    request(true);
  });
}
async function getApproximateLocation(fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1e4);
  try {
    const response = await fetchImpl("https://ipwho.is/?fields=success,city,region,country,latitude,longitude", {
      signal: controller.signal,
      referrerPolicy: "no-referrer"
    });
    if (!response.ok) throw new Error();
    const data = await response.json();
    const { latitude: lat, longitude: lng } = data;
    if (!data.success || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) throw new Error();
    return { position: { lat, lng }, label: [data.city || data.region, data.country].filter(Boolean).join(", ") || "network area" };
  } catch {
    throw new Error("Approximate area is unavailable. Search for your city or address instead.");
  } finally {
    clearTimeout(timer);
  }
}

// src/services/listingSearch.js
function filterListings(properties, params) {
  const get = (key) => params.get(key) || "";
  const amenities = get("amenities").split(",").filter(Boolean);
  return properties.filter((p) => {
    const loc = get("location").trim().toLowerCase();
    return (!loc || (p.area + " " + p.city).toLowerCase().includes(loc)) && (!get("college") || (p.college || "").toLowerCase().includes(get("college").toLowerCase())) && (!get("type") || p.type === get("type")) && (!get("budget") || p.price <= Number(get("budget"))) && (!get("min") || p.price >= Number(get("min"))) && (!get("sharing") || p.sharing === get("sharing")) && (!get("furnished") || p.furnished === (get("furnished") === "yes")) && (!get("distance") || p.distance != null && p.distance <= Number(get("distance"))) && amenities.every((a) => p.amenities?.includes(a));
  });
}

// src/services/maps.js
var loading;
var initializationFailed = false;
var mapsKey = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY;
var mapsConfigured = Boolean(mapsKey);
function loadMaps() {
  if (initializationFailed) return Promise.reject(new Error("Google Maps could not initialize."));
  if (window.google?.maps?.importLibrary) return Promise.resolve(window.google.maps);
  if (!mapsConfigured) return Promise.reject(new Error("Google Maps is not configured."));
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const callback = "__stayfinderMapsReady";
      window[callback] = () => {
        delete window[callback];
        resolve(window.google.maps);
      };
      window.gm_authFailure = () => {
        initializationFailed = true;
        window.dispatchEvent(new Event("stayfinder-maps-unavailable"));
      };
      const query = new URLSearchParams({ key: mapsKey, callback, v: "weekly", loading: "async" });
      script.src = "https://maps.googleapis.com/maps/api/js?" + query.toString();
      script.async = true;
      script.onerror = () => {
        script.remove();
        delete window[callback];
        reject(new Error("Google Maps could not be loaded."));
      };
      document.head.appendChild(script);
    }).catch((error) => {
      loading = void 0;
      throw error;
    });
  }
  return loading;
}
async function searchNearby(center, category, text) {
  const maps = await loadMaps();
  const library = await maps.importLibrary("places");
  return requestNearby(library, center, category, text);
}
function requestNearby({ Place, SearchNearbyRankPreference }, center, category, text) {
  const fields = ["id", "displayName", "location", "formattedAddress", "googleMapsURI"];
  if (text?.trim()) {
    return Place.searchByText({ textQuery: text.trim(), fields, locationBias: { center, radius: 3e3 }, maxResultCount: 15 });
  }
  if (category === "apartment") {
    return Place.searchNearby({
      fields,
      locationRestriction: { center, radius: 3e3 },
      includedTypes: ["apartment_building", "apartment_complex", "condominium_complex", "housing_complex"],
      rankPreference: SearchNearbyRankPreference.DISTANCE,
      maxResultCount: 20
    });
  }
  const types = { college: "university", restaurant: "restaurant", hospital: "hospital", grocery: "grocery_store", transit: "transit_station", cafe: "cafe" };
  if (!types[category]) throw new Error("Choose a place category.");
  return Place.searchNearby({
    fields,
    locationRestriction: { center, radius: 3e3 },
    includedTypes: [types[category]],
    rankPreference: SearchNearbyRankPreference.DISTANCE,
    maxResultCount: 15
  });
}
function placeToResult(place) {
  if (!place.location) return null;
  return {
    id: place.id,
    name: place.displayName,
    address: place.formattedAddress,
    url: place.googleMapsURI,
    position: { lat: place.location.lat(), lng: place.location.lng() }
  };
}
async function searchPropertyAddress(query) {
  const maps = await loadMaps();
  const { Place } = await maps.importLibrary("places");
  const { places } = await Place.searchByText({ textQuery: query.trim(), fields: ["id", "displayName", "formattedAddress", "location"], maxResultCount: 5 });
  return (places || []).map(placeToResult).filter(Boolean);
}
async function travelEstimate(origin, destination) {
  const maps = await loadMaps();
  const { Route } = await maps.importLibrary("routes");
  const { routes } = await Route.computeRoutes({ origin, destination, travelMode: "DRIVING", fields: ["distanceMeters", "durationMillis"] });
  if (!routes?.length) return null;
  return { kilometres: routes[0].distanceMeters / 1e3, minutes: Math.ceil(routes[0].durationMillis / 6e4) };
}

// src/services/propertyFacts.js
var facilities = ["Wi-Fi", "Meals", "Laundry", "Parking", "CCTV", "AC", "Housekeeping", "Attached bathroom"];
var knownNumber = (value) => value !== "" && value != null && Number.isFinite(Number(value)) && Number(value) >= 0;
function monthlyCost(p) {
  if (!knownNumber(p.price) || !knownNumber(p.maintenance) || !knownNumber(p.electricity)) return null;
  return Number(p.price) + Number(p.maintenance) + Number(p.electricity);
}
function coordinates(p) {
  if (p.latitude === "" || p.latitude == null || p.longitude === "" || p.longitude == null) return null;
  const lat = Number(p.latitude), lng = Number(p.longitude);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
function distanceKm(a, b) {
  if (!a || !b) return null;
  const rad = (n) => n * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(Math.min(1, h)), Math.sqrt(Math.max(0, 1 - h)));
}
function nearbyFlats(properties, center, radiusKm = 3) {
  if (!center) return [];
  return properties.filter((p) => p.type === "Flat" && coordinates(p)).map((p) => ({ property: p, distance: distanceKm(center, coordinates(p)) })).filter((item) => item.distance <= radiusKm).sort((a, b) => a.distance - b.distance);
}
function bestValues(items, getter, direction = "min") {
  const values = items.map(getter).filter(knownNumber).map(Number);
  if (!values.length) return /* @__PURE__ */ new Set();
  const best = direction === "max" ? Math.max(...values) : Math.min(...values);
  return new Set(items.filter((p) => knownNumber(getter(p)) && Number(getter(p)) === best).map((p) => p.id));
}
function roomTypes(p) {
  return Array.isArray(p.roomTypes) ? p.roomTypes : p.sharing ? [p.sharing] : [];
}

// src/services/roommateMatch.js
var norm = (value) => String(value || "").trim().toLowerCase();
function matchRoommates(a, b) {
  const factors = [];
  function exact(label, key, weight) {
    if (!norm(a[key]) || !norm(b[key])) return;
    const match = norm(a[key]) === norm(b[key]);
    factors.push({ label, weight, fraction: match ? 1 : 0, explanation: match ? "Same preference" : "Different preferences" });
  }
  exact("Location", "location", 25);
  if ([a.minBudget, a.maxBudget, b.minBudget, b.maxBudget].every((v) => v !== "" && v != null && Number.isFinite(Number(v)))) {
    const low = Math.max(Number(a.minBudget), Number(b.minBudget));
    const high = Math.min(Number(a.maxBudget), Number(b.maxBudget));
    const overlap = high >= low;
    factors.push({ label: "Budget", weight: 25, fraction: overlap ? 1 : 0, explanation: overlap ? "Budget ranges overlap" : "Budget ranges do not overlap" });
  }
  if (norm(a.college) && norm(b.college) && norm(a.college) === norm(b.college) && [a.collegeDistanceKm, b.collegeDistanceKm].every((v) => v !== "" && v != null && Number.isFinite(Number(v)) && Number(v) >= 0)) {
    const difference = Math.abs(Number(a.collegeDistanceKm) - Number(b.collegeDistanceKm));
    factors.push({
      label: "College proximity",
      weight: 15,
      fraction: Math.max(0, 1 - difference / 5),
      explanation: difference.toFixed(1) + " km difference in preferred distance to the same college"
    });
  } else exact("College", "college", 15);
  exact("Room sharing", "sharing", 15);
  const lifestyle = ["food", "sleep", "study", "cleanliness", "smokeFree"].filter((key) => norm(a[key]) && norm(b[key]));
  if (lifestyle.length) {
    const same = lifestyle.filter((key) => norm(a[key]) === norm(b[key]));
    factors.push({
      label: "Lifestyle",
      weight: 20,
      fraction: same.length / lifestyle.length,
      explanation: same.length + " of " + lifestyle.length + " shared preferences match"
    });
  }
  const total = factors.reduce((sum, f) => sum + f.weight, 0);
  return { score: total ? Math.round(factors.reduce((sum, f) => sum + f.weight * f.fraction, 0) / total * 100) : null, factors };
}

// src/services/sharedCollection.js
import { useEffect, useRef, useState } from "react";
var equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
var browserDemo = import.meta.env?.VITE_STAYFINDER_MODE === "browser";
function mergeCollection(base, local, remote) {
  const before = new Map(base.map((item) => [item.id, item]));
  const after = new Map(local.map((item) => [item.id, item]));
  const removed = new Set(base.filter((item) => !after.has(item.id)).map((item) => item.id));
  const merged = remote.filter((item) => !removed.has(item.id)).map((item) => after.has(item.id) && before.has(item.id) && !equal(before.get(item.id), after.get(item.id)) ? after.get(item.id) : item);
  const present = new Set(merged.map((item) => item.id));
  const added = local.filter((item) => !before.has(item.id) && !present.has(item.id));
  const prepend = added.length && local[0]?.id === added[0].id;
  return prepend ? [...added, ...merged] : [...merged, ...added];
}
function useBrowserCollection(name, fallback) {
  const key = "sf-browser-demo-" + name;
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }, [key, value]);
  useEffect(() => {
    const update = (event) => {
      if (event.key !== key || !event.newValue) return;
      try {
        setValue(JSON.parse(event.newValue));
      } catch {
      }
    };
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, [key]);
  return [value, setValue, "ready"];
}
function useSharedCollection(name, fallback) {
  return browserDemo ? useBrowserCollection(name, fallback) : useRemoteCollection(name, fallback);
}
function useRemoteCollection(name, fallback) {
  const [value, setValue] = useState(fallback);
  const [status, setStatus] = useState("loading");
  const current = useRef(value);
  const baseline = useRef(null);
  const busy = useRef(false);
  const active = useRef(true);
  const sync = useRef(null);
  current.current = value;
  useEffect(() => {
    active.current = true;
    async function exchange() {
      if (busy.current) return;
      busy.current = true;
      try {
        const url = "/api/shared/" + name;
        const base = baseline.current;
        const local = current.current;
        const dirty = base && !equal(base.items, local);
        const response = await fetch(url, dirty ? {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ revision: base.revision, items: local })
        } : {});
        const remote = await response.json();
        if (!active.current) return;
        if (response.status === 409 && base) {
          const merged = mergeCollection(base.items, current.current, remote.items);
          baseline.current = remote;
          current.current = merged;
          setValue(merged);
        } else {
          if (!response.ok || !Array.isArray(remote.items)) throw new Error("HTTP " + response.status + ", collection " + Array.isArray(remote.items));
          if (!base || !dirty && equal(current.current, local)) {
            baseline.current = remote;
            if (!equal(current.current, remote.items)) {
              current.current = remote.items;
              setValue(remote.items);
            }
          } else if (dirty) {
            baseline.current = remote;
          }
        }
        setStatus("ready");
      } catch (error) {
        if (active.current) setStatus("offline:" + name + ":" + error.message);
      } finally {
        busy.current = false;
      }
    }
    sync.current = exchange;
    exchange();
    const timer = setInterval(exchange, 5e3);
    return () => {
      active.current = false;
      clearInterval(timer);
      sync.current = null;
    };
  }, [name]);
  useEffect(() => {
    if (baseline.current) sync.current?.();
  }, [value]);
  return [value, setValue, status];
}

// src/services/stayAssistant.js
var suggestions = [
  "Find PGs near my college",
  "Show properties under my budget",
  "Which property is best for me?",
  "Compare these three properties",
  "Help me find a roommate",
  "Calculate my monthly accommodation expenses",
  "Find properties with food and Wi-Fi"
];
var normalize = (s) => String(s || "").toLowerCase().trim();
function budgetNumbers(text) {
  return [...text.matchAll(/(?:₹|rs\.?\s*)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b)?/gi)].map((m) => Number(m[1].replaceAll(",", "")) * (m[2] ? 1e3 : 1)).filter((n) => n >= 100);
}
function searchLink(criteria) {
  const params = new URLSearchParams();
  Object.entries(criteria).forEach(([key, value]) => {
    if (value) params.set(key, String(value));
  });
  return "/explore" + (params.size ? "?" + params.toString() : "");
}
function answerQuestion(message, { properties, profile = {}, compare = [] }) {
  const q = normalize(message);
  const action = (label, to) => ({ label, to });
  if (/compar/.test(q)) {
    const count = compare.filter((id) => properties.some((p) => p.id === id)).length;
    return count >= 2 ? { text: "Your comparison contains " + count + " properties. Open the table to review their costs and distances.", actions: [action("Open comparison", "/compare")] } : { text: "Select at least two properties using Compare on their cards. You can select up to three.", actions: [action("Explore properties", "/explore")] };
  }
  if (/roommate|room mate/.test(q)) return { text: "Roommate matching and connections require a signed-in student account. You can prepare your preferences locally for now.", actions: [action("Open roommate preferences", "/roommates")] };
  if (/expense|monthly cost|total cost|calculate/.test(q)) {
    const p = properties.find((p2) => q.includes(normalize(p2.name)));
    if (p) {
      const total = monthlyCost(p);
      return { text: total == null ? p.name + " lists rent of " + money(p.price) + " per month. Maintenance or electricity is not provided, so a full monthly total is unavailable." : p.name + " has an estimated monthly cost of " + money(total) + " including rent, maintenance and electricity.", actions: [action("View property", "/property/" + p.id)] };
    }
    const numbers = budgetNumbers(q);
    if (numbers.length) return { text: "The amounts you entered total " + money(numbers.reduce((a, b) => a + b, 0)) + ". Include rent and any recurring charges you expect to pay." };
    return { text: "Tell me a property name or enter your monthly rent and charges, for example \u201Ccalculate 8500 + 600 + 400\u201D.", actions: [action("Explore properties", "/explore")] };
  }
  if (/find|show|property|properties|pg\b|hostel|flat|recommend|best|budget|near|food|wifi|wi-fi/.test(q)) {
    const criteria = {};
    const type = /\bpgs?\b/.test(q) ? "PG" : /hostel/.test(q) ? "Hostel" : /\bflats?\b/.test(q) ? "Flat" : "";
    if (type) criteria.type = type;
    const college = [...new Set(properties.map((p) => p.college).filter(Boolean))].find((c) => q.includes(normalize(c))) || (/my college/.test(q) ? profile.college : "");
    if (college) criteria.college = college;
    const location = [...new Set(properties.flatMap((p) => [p.area, p.city]).filter(Boolean))].find((l) => q.includes(normalize(l)));
    if (location) criteria.location = location;
    const amounts = budgetNumbers(q);
    if (amounts.length > 1) {
      criteria.min = Math.min(...amounts);
      criteria.budget = Math.max(...amounts);
    } else if (amounts.length) criteria.budget = amounts[0];
    else if (/my budget|best for me/.test(q) && Number(profile.budget) > 0) criteria.budget = Number(profile.budget);
    const amenities = [];
    if (/food|meal/.test(q)) amenities.push("Meals");
    if (/wi.?fi|internet/.test(q)) amenities.push("Wi-Fi");
    if (/laundry/.test(q)) amenities.push("Laundry");
    if (/parking/.test(q)) amenities.push("Parking");
    if (amenities.length) criteria.amenities = amenities.join(",");
    if (/my college/.test(q) && !college) return { text: "Add your college in your student profile or tell me its name to search nearby.", actions: [action("Edit profile", "/dashboard?tab=profile")] };
    if (/my budget/.test(q) && !criteria.budget) return { text: "What is your monthly budget? You can also add it to your profile.", actions: [action("Edit profile", "/dashboard?tab=profile")] };
    const matches = properties.filter((p) => (!type || p.type === type) && (!college || normalize(p.college).includes(normalize(college))) && (!location || [p.area, p.city].includes(location)) && (!criteria.budget || p.price <= criteria.budget) && (!criteria.min || p.price >= criteria.min) && amenities.every((a) => p.amenities?.includes(a))).sort((a, b) => (b.rating || 0) - (a.rating || 0) || (a.distance ?? Infinity) - (b.distance ?? Infinity));
    if (!matches.length) return { text: "No current listings match those preferences. Try a broader location, budget or property type." };
    return {
      text: "I found " + matches.length + " matching " + (matches.length === 1 ? "stay" : "stays") + ". These are the highest rated matches from the current listings.",
      actions: [...matches.slice(0, 3).map((p) => action(p.name + " \xB7 " + money(p.price) + "/mo", "/property/" + p.id)), action("See matching results", searchLink(criteria))]
    };
  }
  if (/save|favourite|favorite/.test(q)) return { text: "Use the heart on a property card to save it. Your saved stays appear in the student dashboard.", actions: [action("Saved properties", "/dashboard?tab=saved")] };
  return { text: "I can search current listings, compare selected stays and add monthly costs. Tell me a college, location, budget or amenity to get started." };
}

// src/services/studentTools.js
function calculateRent(values) {
  const amount = (key) => knownNumber(values[key]) ? Number(values[key]) : 0;
  const monthly = ["rent", "food", "electricity", "other"].reduce((sum, key) => sum + amount(key), 0);
  return { monthly, upfront: monthly + amount("deposit") };
}
function matchProperties(properties, preferences) {
  const normalize2 = (value) => String(value || "").trim().toLowerCase();
  const budget = Number(preferences.budget);
  const location = normalize2(preferences.location);
  const college = normalize2(preferences.college);
  return properties.map((property) => {
    const reasons = [];
    let score = 0;
    if (budget > 0 && knownNumber(property.price) && Number(property.price) <= budget) {
      score += 40;
      reasons.push("Within budget");
    }
    if (location && normalize2(property.area + " " + property.city).includes(location)) {
      score += 25;
      reasons.push("Preferred location");
    }
    if (college && normalize2(property.college).includes(college)) {
      score += 30;
      reasons.push("Near your college");
    }
    if (knownNumber(property.availableRooms) && Number(property.availableRooms) > 0) {
      score += 5;
      reasons.push("Rooms available");
    }
    return { property, score, reasons };
  }).filter((item) => (!budget || Number(item.property.price) <= budget) && item.score > 0).sort((a, b) => b.score - a.score || (b.property.rating || 0) - (a.property.rating || 0));
}
function slotTaken(bookings, propertyId, date, time) {
  return bookings.some((b) => b.propertyId === propertyId && b.date === date && b.time === time && b.status !== "Cancelled" && b.status !== "Declined");
}
function localDate(date = /* @__PURE__ */ new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
export {
  answerQuestion,
  bestValues,
  browserDemo,
  calculateRent,
  cities,
  coordinates,
  distanceKm,
  facilities,
  filterListings,
  getApproximateLocation,
  getDeviceLocation,
  initialProperties,
  knownNumber,
  loadMaps,
  localDate,
  mapsConfigured,
  matchProperties,
  matchRoommates,
  mergeCollection,
  money,
  monthlyCost,
  nearbyFlats,
  placeToResult,
  requestNearby,
  roomTypes,
  roommates,
  searchNearby,
  searchPropertyAddress,
  slotTaken,
  suggestions,
  toggleSelection,
  travelEstimate,
  useSharedCollection
};
