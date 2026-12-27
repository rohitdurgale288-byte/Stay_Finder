// src/main.jsx
import React17 from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate, useLocation as useLocation2 } from "react-router-dom";

// src/store.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { initialProperties } from "./core.js";
import { toggleSelection } from "./core.js";
import { useSharedCollection } from "./core.js";
var Store = createContext(null);
function useStored(key, fallback, sync = true) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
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
    if (!sync) return;
    const update = (event) => {
      if (event.key !== key || !event.newValue) return;
      try {
        setValue(JSON.parse(event.newValue));
      } catch {
      }
    };
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, [key, sync]);
  return [value, setValue];
}
function StoreProvider({ children }) {
  const [role, setRole] = useStored("sf-account-type", "student", false);
  const [properties, setProperties, propertyStatus] = useSharedCollection("properties", initialProperties);
  const [saved, setSaved] = useStored("sf-saved", []);
  const [recent, setRecent] = useStored("sf-recent", []);
  const [compare, setCompare] = useStored("sf-compare", []);
  const [history, setHistory] = useStored("sf-history", []);
  const [profile, setProfile] = useStored("sf-profile", { name: "", college: "", budget: "" });
  const [ownerProfile, setOwnerProfile] = useStored("sf-owner-profile", { name: "", email: "", phone: "", ownership: "" });
  const [enquiries, setEnquiries, enquiryStatus] = useSharedCollection("enquiries", []);
  const [bookings, setBookings, bookingStatus] = useSharedCollection("bookings", []);
  const [messages, setMessages, messageStatus] = useSharedCollection("messages", []);
  const [activity, setActivity, activityStatus] = useSharedCollection("activity", []);
  const statuses = [propertyStatus, enquiryStatus, bookingStatus, messageStatus, activityStatus];
  const offline = statuses.find((status) => status.startsWith("offline:"));
  const sharedStatus = offline ? "offline" : statuses.includes("loading") ? "loading" : "ready";
  const [connections, setConnections] = useStored("sf-connections", []);
  const [roommatePreferences, setRoommatePreferences] = useStored("sf-roommate-preferences", {});
  const [notice, setNotice] = useState("");
  function recordActivity(propertyId, type) {
    setActivity((old) => [...old, { id: Date.now() + "-" + Math.random().toString(36).slice(2), propertyId, type, date: Date.now() }]);
  }
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);
  function toggleSaved(id) {
    setSaved((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
    if (!saved.includes(id)) recordActivity(id, "save");
    setNotice(saved.includes(id) ? "Removed from saved properties" : "Property saved");
  }
  function toggleCompare(id) {
    if (compare.includes(id)) setCompare((old) => toggleSelection(old, id));
    else if (compare.length < 3) {
      setCompare((old) => toggleSelection(old, id));
      setNotice("Added to comparison");
    } else setNotice("Compare up to 3 properties at a time");
  }
  function viewed(id) {
    setRecent((old) => [id, ...old.filter((x) => x !== id)].slice(0, 12));
    recordActivity(id, "view");
  }
  if (sharedStatus !== "ready") return <main className="container page" role="status">
    <h1>{sharedStatus === "loading" ? "Loading StayFinder" : "Shared service unavailable"}</h1>
    <p>{sharedStatus === "loading" ? "Connecting to the database\u2026" : "The app will retry automatically. " + offline}</p>
  </main>;
  return <Store.Provider value={{ role, setRole, sharedStatus, properties, setProperties, saved, toggleSaved, recent, viewed, compare, toggleCompare, setCompare, history, setHistory, profile, setProfile, ownerProfile, setOwnerProfile, enquiries, setEnquiries, bookings, setBookings, messages, setMessages, activity, connections, setConnections, roommatePreferences, setRoommatePreferences, notice, setNotice }}>{children}</Store.Provider>;
}
var useStore = () => useContext(Store);

// src/components.jsx
import React2, { useState as useState2 } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { House, Heart, Menu, X, MapPin, Star, BadgeCheck, Wifi, Utensils, WashingMachine, Snowflake, CookingPot, ParkingCircle, ArrowUpRight, Columns3, Search, GraduationCap, Building2, Wallet, ChevronDown } from "lucide-react";
import { money } from "./core.js";
import { knownNumber } from "./core.js";
function Brand() {
  return <Link className="brand" to="/" aria-label="StayFinder home"><span className="brand-mark"><House size={23} strokeWidth={2.6} /></span><span>Stay<span className="brand-blue">Finder</span></span></Link>;
}
function Navbar() {
  const [open, setOpen] = useState2(false);
  const { saved, profile, compare, role, ownerProfile } = useStore();
  const owner = role === "owner";
  const close = () => setOpen(false);
  return <header className="topbar"><div className="nav-inner">
    <Brand />
    <nav className={open ? "nav-links open" : "nav-links"} aria-label="Main navigation">
      <NavLink to="/" end onClick={close}>Home</NavLink>
      <NavLink to="/explore" onClick={close}>Explore</NavLink>
      <NavLink to="/map" onClick={close}>Map</NavLink>
      <NavLink to="/roommates" onClick={close}>Roommates</NavLink>
      {owner && <NavLink to="/owner" onClick={close}>Owner Dashboard</NavLink>}
      <NavLink className="mobile-nav-link" to={owner ? "/owner" : "/dashboard"} onClick={close}>{owner ? "Owner Dashboard" : "Student Dashboard"}</NavLink>
      {!owner && <NavLink className="mobile-nav-link" to="/recommendations" onClick={close}>Recommendations</NavLink>}
    </nav>
    <div className="nav-actions">{compare.length > 0 && <Link className="saved-nav" to="/compare" aria-label="Compare properties"><Columns3 size={19} /><span className="count">{compare.length}</span></Link>}{!owner && <Link className="saved-nav" to="/dashboard?tab=saved" aria-label="Saved properties"><Heart size={21} />{saved.length > 0 && <span className="count">{saved.length}</span>}</Link>}
      <Link className="button primary nav-cta" to={owner ? "/owner" : "/dashboard"}>{(owner ? ownerProfile.name : profile.name)?.split(" ")[0] || (owner ? "Owner Dashboard" : "Student Dashboard")} <ArrowUpRight size={16} /></Link>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
    </div>
  </div></header>;
}
var icons = { "Wi-Fi": Wifi, Meals: Utensils, Laundry: WashingMachine, AC: Snowflake, Kitchen: CookingPot, Parking: ParkingCircle };
function Amenity({ name }) {
  const Icon = icons[name] || Wifi;
  return <span className="amenity"><Icon size={15} />{name}</span>;
}
function PropertyCard({ property: p }) {
  const { saved, toggleSaved, compare, toggleCompare } = useStore();
  return <article className="property-card">
    <div className="card-image">
      <Link to={"/property/" + p.id} aria-label={"View " + p.name}><img src={p.image} alt={"Interior of " + p.name} loading="lazy" /></Link>
      <span className="type-badge">{p.type}</span>
      <button className={"heart-btn " + (saved.includes(p.id) ? "is-saved" : "")} onClick={() => toggleSaved(p.id)} aria-label={saved.includes(p.id) ? "Remove from saved" : "Save property"}><Heart size={19} fill={saved.includes(p.id) ? "currentColor" : "none"} /></button>
    </div>
    <div className="card-body">
      <div className="card-title-row"><Link className="card-title" to={"/property/" + p.id}>{p.name}</Link><span className="rating"><Star size={15} fill="currentColor" />{p.rating || "New"}</span></div>
      <div className="location"><MapPin size={15} />{p.area}, {p.city}</div>
      {knownNumber(p.availableRooms) && <span className="availability-badge">{Number(p.availableRooms)} rooms available</span>}
      <div className="amenities">{p.amenities.slice(0, 3).map((a) => <Amenity key={a} name={a} />)}</div>
      <div className="card-bottom"><div className="price">{money(p.price)}<span> / month</span></div>
        <button className={"compare-btn " + (compare.includes(p.id) ? "selected" : "")} onClick={() => toggleCompare(p.id)} aria-label="Toggle comparison"><Columns3 size={16} />{compare.includes(p.id) ? "Added" : "Compare"}</button>
      </div>
    </div>
  </article>;
}
function SearchBar({ initial = {} }) {
  const navigate = useNavigate();
  const [location, setLocation] = useState2(initial.location || "");
  const [college, setCollege] = useState2(initial.college || "");
  const [type, setType] = useState2(initial.type || "");
  const [budget, setBudget] = useState2(initial.budget || "");
  function submit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries({ location, college, type, budget }).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    navigate("/explore" + (params.size ? "?" + params.toString() : ""));
  }
  return <form className="search-panel" onSubmit={submit}>
    <label className="search-field"><MapPin /><span><b>Location</b><input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or locality" /></span></label>
    <label className="search-field"><GraduationCap /><span><b>College</b><input value={college} onChange={(e) => setCollege(e.target.value)} placeholder="Enter college name" /></span></label>
    <label className="search-field select-field"><Building2 /><span><b>Property type</b><select value={type} onChange={(e) => setType(e.target.value)}><option value="">Any type</option>{["PG", "Hostel", "Flat"].map((x) => <option key={x}>{x}</option>)}</select></span><ChevronDown className="field-chevron" /></label>
    <label className="search-field select-field"><Wallet /><span><b>Budget</b><select value={budget} onChange={(e) => setBudget(e.target.value)}><option value="">Any budget</option>{[8e3, 1e4, 15e3, 2e4].map((x) => <option key={x} value={x}>Up to {money(x)}</option>)}</select></span><ChevronDown className="field-chevron" /></label>
    <button className="button primary search-button"><Search size={19} /> Search</button>
  </form>;
}
function SectionHead({ eyebrow, title, children }) {
  return <div className="section-head"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2></div>{children}</div>;
}
function Empty({ title = "Nothing here yet", children }) {
  return <div className="empty"><h3>{title}</h3><p>{children}</p><Link className="button primary" to="/explore">Explore properties</Link></div>;
}
function Footer() {
  const { role } = useStore();
  return <footer><div className="container footer-inner"><div><Brand /><p>Find a place that feels like home.</p></div><div className="footer-links"><Link to="/explore">Explore</Link><Link to="/roommates">Roommates</Link>{role === "owner" && <Link to="/owner">For owners</Link>}<Link to={role === "owner" ? "/owner" : "/dashboard"}>Dashboard</Link></div></div><div className="container copyright">© 2026 StayFinder. Made for students.</div></footer>;
}
function AccountType() {
  const { role, setRole } = useStore();
  const navigate = useNavigate();
  return <label className="field-label">Account type<select value={role} onChange={(e) => {
    const next = e.target.value;
    setRole(next);
    navigate(next === "owner" ? "/owner" : "/dashboard");
  }}><option value="student">Student</option><option value="owner">Property owner</option></select></label>;
}
function Verified() {
  return <span className="verified"><BadgeCheck size={16} /> Verified listing</span>;
}

// src/Home.jsx
import React3 from "react";
import { Link as Link2, useNavigate as useNavigate2 } from "react-router-dom";
import { ArrowRight, BadgeCheck as BadgeCheck2, MapPin as MapPin2, GraduationCap as GraduationCap2, Search as Search2, Star as Star2, Quote, ShieldCheck, House as House2, Sparkles } from "lucide-react";
import { cities } from "./core.js";
function Home() {
  const { properties } = useStore();
  const navigate = useNavigate2();
  return <>
    <section className="hero">
      <div className="container hero-content">
        <h1>Find Your Perfect<br /><span>Student Stay.</span></h1>
        <p>Discover verified PGs, hostels and flats near your college.<br className="desktop-break" /> Your next home is just a search away.</p>
      </div>
    </section>
    <div className="container search-wrap"><SearchBar /></div>
    <div className="container trust-line">
      <span><BadgeCheck2 size={17} /> Verified listings</span><i />
      <span><GraduationCap2 size={18} /> Near top colleges</span><i />
      <span><ShieldCheck size={17} /> Student friendly stays</span>
    </div>
    <section className="container home-section featured">
      <SectionHead eyebrow="CURATED FOR STUDENTS" title="Featured properties">
        <Link2 className="text-link" to="/explore">View all properties <ArrowRight size={17} /></Link2>
      </SectionHead>
      <div className="property-grid">{properties.slice(0, 3).map((p) => <PropertyCard key={p.id} property={p} />)}</div>
    </section>
    <section className="soft-section"><div className="container home-section">
      <SectionHead eyebrow="EXPLORE BY CITY" title="Popular student locations" />
      <div className="city-grid">{cities.map((city) => <button className="city-card" key={city.name} onClick={() => navigate("/explore?location=" + encodeURIComponent(city.name))}>
        <img src={city.image} alt="" loading="lazy" /><span className="city-info"><b>{city.name}</b><small><MapPin2 size={13} /> {city.areas}</small></span><ArrowRight className="city-arrow" size={19} />
      </button>)}</div>
    </div></section>
    <section className="container home-section">
      <SectionHead eyebrow="SIMPLE & STRESS FREE" title="How StayFinder works" />
      <div className="steps-grid">{[
    [Search2, "01", "Search your area", "Enter your college or preferred locality and set your budget."],
    [House2, "02", "Explore your options", "Compare verified stays, amenities and distances in one place."],
    [BadgeCheck2, "03", "Connect with owners", "Save your favourites and contact an owner when you\u2019re ready."]
  ].map(([Icon, n, title, desc]) => <div className="step" key={n}><div className="step-icon"><Icon size={23} /></div><span className="step-num">{n}</span><h3>{title}</h3><p>{desc}</p></div>)}</div>
    </section>
    <section className="soft-section"><div className="container home-section">
      <SectionHead eyebrow="STUDENT STORIES" title="What students say" />
      <div className="steps-grid">{[
    ["Ananya S.", "Christ University", "Found a comfortable PG close to campus. The distance filters made my search so much easier."],
    ["Rahul V.", "NIFT Bengaluru", "Being able to compare rent and amenities helped me shortlist my room quickly."],
    ["Meera K.", "MIT World Peace University", "I saved a few places and connected with the owners in no time."]
  ].map(([name, college, quote]) => <div className="testimonial" key={name}><Quote size={23} /><div className="stars">{Array.from({ length: 5 }, (_, i) => <Star2 key={i} size={15} fill="currentColor" />)}</div><p>“{quote}”</p><b>{name}</b><small>{college}</small></div>)}</div>
    </div></section>
    <section className="container home-section"><div className="recommend-banner"><div><div className="eyebrow"><Sparkles size={15} /> PERSONALIZED PICKS</div><h2>Need help choosing?</h2><p>Get recommendations based on your budget and college.</p></div><Link2 className="button primary" to="/recommendations">Find my matches <ArrowRight size={17} /></Link2></div></section>
  </>;
}

// src/Explore.jsx
import React4, { useState as useState3 } from "react";
import { Link as Link3, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X as X2, Columns3 as Columns32, Sparkles as Sparkles2, Map } from "lucide-react";
import { money as money2 } from "./core.js";
import { filterListings } from "./core.js";
function Explore() {
  const { properties, compare } = useStore();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState3(false);
  const [sort, setSort] = useState3("recommended");
  const get = (key) => params.get(key) || "";
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const amenities = get("amenities").split(",").filter(Boolean);
  function toggleAmenity(a) {
    update("amenities", (amenities.includes(a) ? amenities.filter((x) => x !== a) : [...amenities, a]).join(","));
  }
  const results = filterListings(properties, params).sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : sort === "rating" ? b.rating - a.rating : 0);
  return <main className="container page">
    <div className="page-heading"><div className="eyebrow">PROPERTY DISCOVERY</div><h1>Explore properties</h1><p>Find a student stay that fits your campus life.</p></div>
    <SearchBar key={[get("location"), get("college"), get("type"), get("budget")].join("|")} initial={{ location: get("location"), college: get("college"), type: get("type"), budget: get("budget") }} />
    <div className="results-toolbar"><div><h2>{results.length} properties</h2><span className="muted">Available stays matching your search</span></div>
      <div className="toolbar-actions"><button className="button secondary mobile-filter" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={17} /> Filters</button>
        <Link3 className="button secondary" to={"/map" + (params.size ? "?" + params.toString() : "")}><Map size={17} /> Map & nearby stays</Link3>
        <label className="sort-label">Sort by <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="recommended">Recommended</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Highest rated</option></select></label>
      </div>
    </div>
    <div className="explore-layout">
      <aside className={"filters " + (filtersOpen ? "filters-open" : "")}>
        <div className="filter-heading"><h3><SlidersHorizontal size={18} /> Filters</h3><button className="plain-link" onClick={() => setParams({})}>Clear all</button></div>
        <label className="field-label">Maximum rent<select value={get("budget")} onChange={(e) => update("budget", e.target.value)}><option value="">Any rent</option>{[8e3, 1e4, 15e3, 2e4].map((n) => <option value={n} key={n}>{money2(n)}</option>)}</select></label>
        <label className="field-label">Minimum rent<input type="number" min="0" placeholder="No minimum" value={get("min")} onChange={(e) => update("min", e.target.value)} /></label>
        <label className="field-label">Property type<select value={get("type")} onChange={(e) => update("type", e.target.value)}><option value="">Any type</option>{["PG", "Hostel", "Flat"].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field-label">Furnishing<select value={get("furnished")} onChange={(e) => update("furnished", e.target.value)}><option value="">Any</option><option value="yes">Furnished</option><option value="no">Unfurnished</option></select></label>
        <label className="field-label">Room sharing<select value={get("sharing")} onChange={(e) => update("sharing", e.target.value)}><option value="">Any sharing</option>{["Single", "Double", "Triple"].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field-label">Distance from college<select value={get("distance")} onChange={(e) => update("distance", e.target.value)}><option value="">Any distance</option>{[1, 2, 3, 5].map((x) => <option value={x} key={x}>Within {x} km</option>)}</select></label>
        <div className="filter-group"><b>Amenities</b>{["Wi-Fi", "Meals", "Laundry", "AC", "Kitchen", "Parking"].map((a) => <label className="check-label" key={a}><input type="checkbox" checked={amenities.includes(a)} onChange={() => toggleAmenity(a)} />{a}</label>)}</div>
        <button className="button secondary mobile-filter" onClick={() => setFiltersOpen(false)}><X2 size={16} /> Close filters</button>
      </aside>
      <div>{results.length ? <div className="property-grid explore-grid">{results.map((p) => <PropertyCard key={p.id} property={p} />)}</div> : <Empty title="No matching stays">Try changing your location, budget or filters.</Empty>}</div>
    </div>
    <div className="inline-recommend"><Sparkles2 size={20} /><span>Need a shortlist tailored to you?</span><Link3 to="/recommendations" className="plain-link">Get recommendations →</Link3></div>
    {compare.length > 0 && <div className="compare-tray"><Columns32 size={19} /><span>{compare.length} of 3 selected</span><Link3 className="button primary" to="/compare">Compare stays</Link3></div>}
  </main>;
}

// src/Property.jsx
import React7, { useEffect as useEffect3, useState as useState6 } from "react";
import { Link as Link5, useParams } from "react-router-dom";
import { ArrowLeft, Heart as Heart2, MapPin as MapPin4, Star as Star3, Columns3 as Columns33, MessageCircle as MessageCircle2, GraduationCap as GraduationCap3, X as X3 } from "lucide-react";
import { money as money4 } from "./core.js";
import { coordinates } from "./core.js";

// src/NearbySuggestions.jsx
import React5, { useEffect as useEffect2, useState as useState4 } from "react";
import { MapPin as MapPin3, Navigation, Search as Search3, ExternalLink } from "lucide-react";
import { mapsConfigured, placeToResult, searchNearby } from "./core.js";
import { distanceKm } from "./core.js";
var categories = [
  ["apartment", "Apartments"],
  ["restaurant", "Restaurants"],
  ["cafe", "Caf\xE9s"],
  ["grocery", "Groceries"],
  ["college", "Colleges"],
  ["hospital", "Hospitals"],
  ["transit", "Transport"]
];
function NearbySuggestions({ position, onPlacesChange, onFocusPlace, onEstimate, routeBusy = false, initialCategory = "restaurant" }) {
  const [category, setCategory] = useState4(initialCategory);
  const [draft, setDraft] = useState4("");
  const [query, setQuery] = useState4("");
  const [results, setResults] = useState4([]);
  const [status, setStatus] = useState4("loading");
  const { lat, lng } = position;
  useEffect2(() => {
    if (!mapsConfigured) {
      setStatus("unavailable");
      return;
    }
    let cancelled = false;
    setStatus("loading");
    setResults([]);
    onPlacesChange?.([]);
    searchNearby({ lat, lng }, category, query).then(({ places }) => {
      if (cancelled) return;
      const nearby = (places || []).map(placeToResult).filter(Boolean).map((p) => ({ ...p, distance: distanceKm({ lat, lng }, p.position) })).filter((p) => p.distance <= 3).sort((a, b) => a.distance - b.distance);
      setResults(nearby);
      onPlacesChange?.(nearby);
      setStatus(nearby.length ? "ready" : "empty");
    }).catch(() => {
      if (!cancelled) setStatus("error");
    });
    return () => {
      cancelled = true;
    };
  }, [lat, lng, category, query, onPlacesChange]);
  function changeCategory(value) {
    setCategory(value);
    setQuery("");
    setDraft("");
  }
  return <section className="nearby-panel form-panel">
    <div className="nearby-heading"><div><h2>{category === "apartment" ? "Nearby apartments" : "Explore nearby"}</h2>
      <p>Live Google Maps suggestions within 3 km of the selected location.</p></div></div>
    <div className="nearby-tabs" aria-label="Place categories">{categories.map(([value, label]) => <button key={value} type="button" className={category === value ? "active" : ""} onClick={() => changeCategory(value)}>{label}</button>)}</div>
    <form className="nearby-search" onSubmit={(e) => {
    e.preventDefault();
    setQuery(draft.trim());
  }}>
      <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search a specific place or type" aria-label="Search nearby places" />
      <button className="button secondary" disabled={!mapsConfigured}><Search3 size={16} /> Search</button>
      {query && <button type="button" className="plain-link" onClick={() => {
    setQuery("");
    setDraft("");
  }}>Reset</button>}
    </form>
    {status === "loading" && <div className="nearby-loading" role="status">Finding nearby places on Google Maps…</div>}
    {status === "unavailable" && <p role="status">Google Maps is not configured.</p>}
    {status === "error" && <p role="alert">Google Places could not load results. Check the Maps configuration and try again.</p>}
    {status === "empty" && <p role="status">No matching places found within 3 km. Try another search.</p>}
    {status === "ready" && <div className="nearby-cards">{results.map((place, i) => <article className="nearby-place" key={place.id || i}>
      <div className="nearby-place-icon">{onFocusPlace ? <b>{i + 1}</b> : <MapPin3 size={18} />}</div><div className="nearby-place-content"><b>{place.name}</b>
        {place.address && <p>{place.address}</p>}<small>{place.distance.toFixed(1)} km straight line</small>
        <div className="nearby-place-actions">{onFocusPlace && <button type="button" onClick={() => onFocusPlace(i)}><MapPin3 size={14} /> Show on map</button>}{place.url && <a href={place.url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Google Maps</a>}
          {onEstimate && <button disabled={routeBusy} onClick={() => onEstimate(place)}><Navigation size={14} /> Estimate drive</button>}</div>
      </div>
    </article>)}</div>}
    {category === "apartment" && <p className="maps-attribution">Google Maps places may include residential buildings. Contact the property to confirm rent and availability.</p>}
    <p className="maps-attribution">Google Maps</p>
  </section>;
}

// src/StudentTools.jsx
import React6, { useState as useState5 } from "react";
import { Link as Link4 } from "react-router-dom";
import { CalendarDays, Calculator, MessageCircle, Send, BarChart3 } from "lucide-react";
import { money as money3 } from "./core.js";
import { knownNumber as knownNumber2 } from "./core.js";
import { calculateRent, localDate, slotTaken } from "./core.js";
function Availability({ property }) {
  const known = knownNumber2(property.availableRooms);
  return <span className={"availability-badge " + (known && Number(property.availableRooms) > 0 ? "available" : "")}>
    {known ? Number(property.availableRooms) + " rooms available" : "Availability not provided"}
  </span>;
}
function RentCalculator({ property }) {
  const [values, setValues] = useState5({
    rent: property.price ?? "",
    deposit: property.deposit ?? "",
    food: "",
    electricity: property.electricity ?? "",
    other: property.maintenance ?? ""
  });
  const totals = calculateRent(values);
  return <section className="form-panel tools-panel">
    <h2><Calculator size={21} /> Rent calculator</h2>
    <p className="muted">Adjust the estimates to plan your monthly and move-in costs.</p>
    <div className="form-grid">{[["rent", "Monthly rent"], ["deposit", "Security deposit \xB7 one-time"], ["food", "Monthly food"], ["electricity", "Monthly electricity"], ["other", "Other monthly costs"]].map(
    ([key, label]) => <label className="field-label" key={key}>{label} (₹)<input type="number" min="0" value={values[key]} placeholder="Enter amount" onChange={(e) => setValues((old) => ({ ...old, [key]: e.target.value }))} /></label>
  )}</div>
    <div className="tool-totals"><span>Estimated monthly <b>{money3(totals.monthly)}</b></span><span>First month + deposit <b>{money3(totals.upfront)}</b></span></div>
    <small className="muted">Blank costs are treated as zero in this estimate.</small>
  </section>;
}
function VisitBooking({ property }) {
  const { bookings, setBookings, profile, setNotice } = useStore();
  const [date, setDate] = useState5("");
  const [time, setTime] = useState5("");
  const [name, setName] = useState5(profile.name || "");
  const [error, setError] = useState5("");
  function submit(e) {
    e.preventDefault();
    if (/* @__PURE__ */ new Date(date + "T" + time) <= /* @__PURE__ */ new Date()) {
      setError("Choose a future visit time.");
      return;
    }
    if (slotTaken(bookings, property.id, date, time)) {
      setError("This time is already requested. Choose another time.");
      return;
    }
    setBookings((old) => [{ id: Date.now(), propertyId: property.id, name: name.trim(), date, time, status: "Pending" }, ...old]);
    setError("");
    setDate("");
    setTime("");
    setNotice("Visit request saved");
  }
  return <section className="form-panel tools-panel">
    <h2><CalendarDays size={21} /> Book a visit</h2>
    <form onSubmit={submit}><div className="form-grid">
      <label className="field-label">Your name<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field-label">Visit date<input type="date" required min={localDate()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <label className="field-label">Visit time<input type="time" required value={time} onChange={(e) => setTime(e.target.value)} /></label>
    </div>{error && <p className="form-error" role="alert">{error}</p>}
    <button className="button primary">Request visit</button></form>
  </section>;
}
function PropertyChat({ property }) {
  const { messages, setMessages, profile, role, ownerProfile } = useStore();
  const [draft, setDraft] = useState5("");
  const thread = messages.filter((m) => m.propertyId === property.id);
  function send(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setMessages((old) => [...old, {
      id: Date.now(),
      propertyId: property.id,
      side: role === "owner" ? "owner" : "student",
      name: role === "owner" ? ownerProfile.name || "Owner" : profile.name || "Student",
      text: draft.trim()
    }]);
    setDraft("");
  }
  return <section className="form-panel tools-panel"><h2><MessageCircle size={21} /> Property chat</h2>
    <div className="chat-thread">{thread.length ? thread.map((m) => <div className={"chat-bubble " + (m.side === role ? "mine" : "")} key={m.id}>
      <small>{m.name} · {m.side}</small><p>{m.text}</p>
    </div>) : <p className="muted">Start a conversation about this property.</p>}</div>
    <form className="nearby-search" onSubmit={send}><input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a message" aria-label="Message" required />
      <button className="button primary" aria-label="Send message"><Send size={17} /> Send</button></form>
  </section>;
}
function VisitList({ owner = false }) {
  const { bookings, setBookings, properties } = useStore();
  return <div className="stack">{bookings.length ? bookings.map((b) => <div className="list-item" key={b.id}>
    <div className="list-grow"><b>{properties.find((p) => p.id === b.propertyId)?.name || "Removed property"}</b>
      <p>{b.name} · {b.date} at {b.time} · {b.status}</p></div>
    {owner && b.status === "Pending" && ["Confirmed", "Declined"].map((status) => <button className="button secondary" key={status} onClick={() => setBookings((old) => old.map((x) => x.id === b.id ? { ...x, status } : x))}>{status === "Confirmed" ? "Confirm" : "Decline"}</button>)}
    {!owner && ["Pending", "Confirmed"].includes(b.status) && <button className="button secondary" onClick={() => setBookings((old) => old.map((x) => x.id === b.id ? { ...x, status: "Cancelled" } : x))}>Cancel</button>}
  </div>) : <p className="muted">No visit requests yet.</p>}</div>;
}
function ChatList() {
  const { messages, properties } = useStore();
  const ids = [...new Set(messages.map((m) => m.propertyId))];
  return <div className="stack">{ids.length ? ids.map((id) => <div className="list-item" key={id}>
    <div className="list-grow"><b>{properties.find((p) => p.id === id)?.name || "Removed property"}</b><p>{messages.filter((m) => m.propertyId === id).at(-1)?.text}</p></div>
    <Link4 className="button secondary" to={"/property/" + encodeURIComponent(id) + "#property-chat"}>Open chat</Link4>
  </div>) : <p className="muted">No conversations yet.</p>}</div>;
}
function OwnerAnalytics() {
  const { properties, activity, bookings, enquiries } = useStore();
  const stats = [
    ["Views", activity.filter((a) => a.type === "view").length],
    ["Saves", activity.filter((a) => a.type === "save").length],
    ["Enquiries", enquiries.length],
    ["Visit requests", bookings.length]
  ];
  return <section className="tools-panel"><h2><BarChart3 size={21} /> Listing analytics</h2>
    <p className="muted">Activity recorded on this device.</p>
    <div className="overview-stats">{stats.map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div>
    <div className="stack">{properties.map((p) => <div className="list-item" key={p.id}><div><b>{p.name}</b>
      <p>{activity.filter((a) => a.propertyId === p.id && a.type === "view").length} views · {activity.filter((a) => a.propertyId === p.id && a.type === "save").length} saves</p></div></div>)}</div>
  </section>;
}

// src/Property.jsx
function Property() {
  const { id } = useParams();
  const { properties, saved, toggleSaved, compare, toggleCompare, viewed, setEnquiries, setNotice, profile, role } = useStore();
  const p = properties.find((x) => x.id === id);
  const [photo, setPhoto] = useState6(0);
  const [contact, setContact] = useState6(false);
  useEffect3(() => {
    if (p) viewed(id);
    setPhoto(0);
  }, [id]);
  useEffect3(() => {
    if (window.location.hash !== "#property-chat") return;
    const frame = requestAnimationFrame(() => document.getElementById("property-chat")?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [id]);
  if (!p) return <main className="container page"><Empty title="Property not found">This listing may have been removed.</Empty></main>;
  const photos = [p.image, ...["/images/hero.jpg", "/images/room-2.jpg", "/images/room-6.jpg"].filter((x) => x !== p.image)];
  function send(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setEnquiries((old) => [{ id: Date.now(), propertyId: p.id, property: p.name, name: form.get("name"), message: form.get("message") }, ...old]);
    setContact(false);
    setNotice("Enquiry saved to the owner dashboard");
  }
  return <main className="container page">
    <Link5 className="back-link" to="/explore"><ArrowLeft size={17} /> Back to properties</Link5>
    <div className="detail-heading"><div><div className="eyebrow">{p.type} · {p.sharing} sharing</div><h1>{p.name}</h1><div className="location"><MapPin4 size={17} />{p.area}, {p.city}</div></div>{p.verified && <Verified />}</div>
    <div className="gallery"><img className="gallery-main" src={photos[photo]} alt={p.name} /><div className="gallery-thumbs">{photos.map((src, i) => <button key={src} className={photo === i ? "active" : ""} onClick={() => setPhoto(i)} aria-label={"View photo " + (i + 1)}><img src={src} alt="" /></button>)}</div></div>
    <div className="detail-layout"><div className="detail-sections">
      <section><h2>About this stay</h2><p>A student accommodation in {p.area}, {p.city}, with {p.sharing.toLowerCase()} sharing rooms and convenient access to {p.college}.</p></section>
      <section><h2>Room details</h2><div className="detail-facts"><span>Room type <b>{p.sharing} sharing</b></span><span>Furnishing <b>{p.furnished ? "Furnished" : "Unfurnished"}</b></span><span>Security deposit <b>{money4(p.deposit)}</b></span></div><Availability property={p} /></section>
      <section><h2>Amenities</h2><div className="amenities large">{p.amenities.map((a) => <Amenity key={a} name={a} />)}</div></section>
      <section><h2>Nearby college</h2><div className="college-line"><GraduationCap3 size={22} /><b>{p.college}</b><span>{p.distance} km away</span></div></section>
      <section><h2>Reviews & ratings</h2><div className="rating"><Star3 size={18} fill="currentColor" /> {p.rating || "New"} · {p.reviews} reviews</div><p>Student ratings for this listing.</p></section>
    </div><aside className="contact-panel"><div className="price">{money4(p.price)}<span> / month</span></div><p>Listed by <b>{p.owner}</b></p>
      <button className="button primary full" onClick={() => setContact(true)}><MessageCircle2 size={18} /> Contact owner</button>
      <a className="button secondary full" href="#property-chat"><MessageCircle2 size={18} /> Open chat</a>
      <button className="button secondary full" onClick={() => toggleSaved(id)}><Heart2 size={18} fill={saved.includes(id) ? "currentColor" : "none"} />{saved.includes(id) ? "Saved" : "Save property"}</button>
      <button className="button secondary full" onClick={() => toggleCompare(id)}><Columns33 size={18} />{compare.includes(id) ? "Remove from compare" : "Add to compare"}</button>
      {coordinates(p) && <Link5 className="button secondary full" to={"/map?property=" + encodeURIComponent(id)}><MapPin4 size={18} /> View on map</Link5>}
      {compare.length > 0 && <Link5 className="plain-link" to="/compare">View comparison →</Link5>}
    </aside></div>
    <RentCalculator key={"rent-" + p.id} property={p} />
    {role !== "owner" && <VisitBooking key={"visit-" + p.id} property={p} />}
    <div id="property-chat"><PropertyChat key={"chat-" + p.id} property={p} /></div>
    {coordinates(p) && <NearbySuggestions key={p.id} position={coordinates(p)} />}
    {!coordinates(p) && <div className="inline-recommend"><MapPin4 size={18} /><span>Nearby suggestions are available once the owner adds the property’s location.</span></div>}
    {contact && <div className="modal-backdrop" onClick={() => setContact(false)}><div className="modal" role="dialog" aria-modal="true" aria-label="Contact owner" onClick={(e) => e.stopPropagation()}>
      <button className="modal-close" onClick={() => setContact(false)} aria-label="Close"><X3 size={20} /></button><h2>Contact {p.owner}</h2><p>Send an enquiry about {p.name}.</p>
      <form onSubmit={send}><label className="field-label">Your name<input name="name" required defaultValue={profile.name || ""} placeholder="Student name" /></label><label className="field-label">Message<textarea name="message" required defaultValue="I’m interested in this property. Is it available?" /></label><button className="button primary full">Send enquiry</button></form>
    </div></div>}
  </main>;
}

// src/Compare.jsx
import React8, { useState as useState7 } from "react";
import { Link as Link6 } from "react-router-dom";
import { X as X4, Columns3 as Columns34, Trash2, Trophy, MapPin as MapPin5 } from "lucide-react";
import { money as money5 } from "./core.js";
import { facilities, knownNumber as knownNumber3, monthlyCost, coordinates as coordinates2, bestValues, roomTypes } from "./core.js";
function Compare() {
  const { properties, compare, setCompare, toggleCompare, setHistory, setNotice } = useStore();
  const [differences, setDifferences] = useState7(false);
  const items = compare.map((id) => properties.find((p) => p.id === id)).filter(Boolean).slice(0, 3);
  const lowestCost = bestValues(items, monthlyCost);
  const lowestRent = bestValues(items, (p) => p.price);
  const shortest = bestValues(items, (p) => p.distance);
  const highest = bestValues(items, (p) => p.rating > 0 ? p.rating : null, "max");
  const amount = (value) => knownNumber3(value) ? money5(value) : "Not provided";
  const rows = [
    ["Property type", (p) => p.type],
    ["Location", (p) => p.area + ", " + p.city],
    ["Monthly rent", (p) => amount(p.price), lowestRent, "Lowest rent"],
    ["Security deposit", (p) => amount(p.deposit)],
    ["Maintenance", (p) => amount(p.maintenance)],
    ["Electricity", (p) => amount(p.electricity)],
    ["Estimated monthly cost", (p) => amount(monthlyCost(p)), lowestCost, "Lowest cost"],
    ["Room types", (p) => roomTypes(p).join(", ") || "Not provided"],
    ["Available rooms", (p) => knownNumber3(p.availableRooms) ? String(p.availableRooms) : "Not provided"],
    ...facilities.map((f) => [f === "Meals" ? "Food" : f, (p) => p.amenities?.includes(f) ? "Listed" : "Not listed"]),
    ["College", (p) => p.college || "Not provided"],
    ["Distance to listed college", (p) => knownNumber3(p.distance) ? p.distance + " km" : "Not provided", shortest, "Shortest distance", true],
    ["Nearby facilities", (p) => p.nearbyFacilities?.join(", ") || "Not provided"],
    ["Map location", (p) => coordinates2(p) ? "Available" : "Not provided"],
    ["Rating", (p) => p.rating > 0 ? p.rating + " / 5" : "No ratings", highest, "Highest rating"],
    ["Reviews", (p) => String(p.reviews || 0)],
    ["Owner verification", (p) => p.verified ? "Verified listing" : "Unverified"]
  ];
  function save() {
    setHistory((old) => [{ ids: items.map((p) => p.id), date: (/* @__PURE__ */ new Date()).toLocaleDateString() }, ...old].slice(0, 10));
    setNotice("Comparison saved to your dashboard");
  }
  function clear() {
    setCompare([]);
    setNotice("Comparison cleared");
  }
  const visibleRows = rows.filter(([, value, , , collegeDistance]) => {
    if (!differences) return true;
    const values = items.map((p) => collegeDistance ? p.college + ": " + value(p) : value(p));
    return new Set(values).size > 1;
  });
  return <main className="container page"><div className="page-heading"><div className="eyebrow">SHORTLIST</div><h1>Compare properties</h1><p>Review up to three stays side by side.</p></div>
    {!items.length ? <Empty title="No properties selected">Add properties from Explore to compare them here.</Empty> : <>
      <div className="compare-controls"><label className="check-label"><input type="checkbox" checked={differences} onChange={(e) => setDifferences(e.target.checked)} /> Show differences only</label>
        <button className="button secondary" onClick={clear}><Trash2 size={16} /> Clear comparison</button></div>
      <div className="compare-table-wrap"><table className="compare-table"><thead><tr><th><Columns34 size={22} /> Property</th>{items.map((p) => <th key={p.id}><div className="compare-photo"><img src={p.image} alt="" /><button onClick={() => toggleCompare(p.id)} aria-label={"Remove " + p.name}><X4 size={16} /></button></div><Link6 to={"/property/" + p.id}>{p.name}</Link6>
        {coordinates2(p) && <Link6 className="compare-map-link" to={"/map?property=" + encodeURIComponent(p.id)}><MapPin5 size={14} /> View map</Link6>}</th>)}</tr></thead>
      <tbody>{visibleRows.map(([label, value, winners, badge, collegeDistance]) => <tr key={label}><th scope="row">{label}</th>{items.map((p) => {
    const sameCollege = !collegeDistance || items.every((x) => x.college === p.college);
    const highlight = items.length > 1 && winners?.has(p.id) && sameCollege;
    return <td key={p.id} className={highlight ? "best-cell" : ""}>{value(p)}{highlight && <span className="best-badge"><Trophy size={13} /> {badge}</span>}</td>;
  })}</tr>)}</tbody></table></div>
      {items.some((p) => monthlyCost(p) == null) && <p className="muted compare-note">Monthly cost includes rent, maintenance and electricity when all three amounts are provided.</p>}
      <div className="action-row"><Link6 className="button secondary" to="/explore">Add properties</Link6><button className="button primary" disabled={items.length < 2} onClick={save}>Save comparison</button></div>
    </>}
  </main>;
}

// src/Dashboards.jsx
import React11, { useState as useState10 } from "react";
import { Link as Link7, useSearchParams as useSearchParams2 } from "react-router-dom";
import { Heart as Heart3, Clock, Columns3 as Columns35, User as User2, Building2 as Building22, Plus, Pencil, Trash2 as Trash22, MessageCircle as MessageCircle3, X as X5, LayoutDashboard, Sparkles as Sparkles3, ArrowRight as ArrowRight2, GraduationCap as GraduationCap4, CalendarDays as CalendarDays2, BarChart3 as BarChart32 } from "lucide-react";
import { money as money6 } from "./core.js";

// src/StudentProfile.jsx
import React9, { useRef, useState as useState8 } from "react";
import { Camera, User, Save } from "lucide-react";
function ProfileAvatar({ profile, size = "normal" }) {
  return <span className={"profile-avatar " + size}>
    {profile.picture ? <img src={profile.picture} alt="Profile" /> : profile.name ? profile.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() : <User size={22} />}
  </span>;
}
function profileCompletion(profile) {
  const fields = ["name", "email", "phone", "college", "budget", "picture"];
  return Math.round(fields.filter((key) => String(profile[key] || "").trim()).length / fields.length * 100);
}
function readPicture(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const scale = Math.min(1, 400 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
function StudentProfile({ owner = false }) {
  const store = useStore();
  const profile = owner ? store.ownerProfile : store.profile;
  const setProfile = owner ? store.setOwnerProfile : store.setProfile;
  const { setNotice } = store;
  const [draft, setDraft] = useState8(profile);
  const [error, setError] = useState8("");
  const inputRef = useRef(null);
  const change = (key, value) => setDraft((old) => ({ ...old, [key]: value }));
  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setError("Choose an image smaller than 5 MB.");
      e.target.value = "";
      return;
    }
    try {
      const picture = await readPicture(file);
      change("picture", picture);
      setError("");
    } catch {
      setError("This image could not be opened. Try another file.");
    }
    e.target.value = "";
  }
  function save(e) {
    e.preventDefault();
    setProfile({ ...draft, name: draft.name.trim(), email: (draft.email || "").trim(), phone: (draft.phone || "").trim(), college: (draft.college || "").trim() });
    setNotice("Profile updated");
  }
  return <form className="form-panel profile-form" onSubmit={save}>
    <div className="profile-upload"><ProfileAvatar profile={draft} size="large" /><div>
      <button type="button" className="button secondary" onClick={() => inputRef.current?.click()}><Camera size={17} /> Upload photo</button>
      <input ref={inputRef} type="file" accept="image/*" className="visually-hidden" onChange={upload} />
      {draft.picture && <button type="button" className="plain-link remove-photo" onClick={() => change("picture", "")}>Remove photo</button>}
      <p>Image up to 5 MB</p>
    </div></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="form-grid">
      <label className="field-label">Full name<input required value={draft.name || ""} onChange={(e) => change("name", e.target.value)} /></label>
      <label className="field-label">Email address<input type="email" value={draft.email || ""} onChange={(e) => change("email", e.target.value)} /></label>
      <label className="field-label">Phone number<input type="tel" value={draft.phone || ""} onChange={(e) => change("phone", e.target.value)} /></label>
      {owner ? <label className="field-label">Property ownership details<textarea value={draft.ownership || ""} onChange={(e) => change("ownership", e.target.value)} placeholder="Describe the properties you manage" /></label> : <>
        <label className="field-label">College name<input value={draft.college || ""} onChange={(e) => change("college", e.target.value)} /></label>
        <label className="field-label">Monthly budget (₹)<input type="number" min="0" value={draft.budget || ""} onChange={(e) => change("budget", e.target.value)} /></label>
      </>}
    </div>
    <button className="button primary"><Save size={16} /> Save profile</button>
  </form>;
}

// src/Dashboards.jsx
import { facilities as facilities2, roomTypes as roomTypes2 } from "./core.js";

// src/AddressLookup.jsx
import React10, { useState as useState9 } from "react";
import { Search as Search4, MapPin as MapPin6 } from "lucide-react";
import { mapsConfigured as mapsConfigured2, searchPropertyAddress } from "./core.js";
function AddressLookup({ onSelect, initial = "", locationSearch = false }) {
  const [query, setQuery] = useState9(initial);
  const [results, setResults] = useState9([]);
  const [status, setStatus] = useState9("");
  async function search() {
    if (!query.trim()) return;
    setStatus("loading");
    setResults([]);
    try {
      const places = await searchPropertyAddress(query);
      setResults(places);
      setStatus(places.length ? "ready" : "empty");
    } catch {
      setStatus("error");
    }
  }
  return <div className="address-lookup">
    <b>{locationSearch ? "Search a location on Google Maps" : "Find property on Google Maps"}</b>
    <p>{locationSearch ? "Find an address, college or landmark to explore places around it." : "Enter the full street address and select the matching result to set its location."}</p>
    <div className="nearby-search"><input
    value={query}
    onChange={(e) => {
      setQuery(e.target.value);
      setResults([]);
      setStatus("");
    }}
    onKeyDown={(e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        search();
      }
    }}
    placeholder={locationSearch ? "College, address or landmark" : "Street, locality, city"}
    aria-label={locationSearch ? "Search Google Maps location" : "Full property address"}
  />
      <button type="button" className="button secondary" disabled={!mapsConfigured2 || status === "loading" || !query.trim()} onClick={search}><Search4 size={16} /> {locationSearch ? "Find location" : "Find address"}</button>
    </div>
    {!mapsConfigured2 && <p>Google Maps is not configured.</p>}
    {status === "loading" && <p role="status">Searching Google Maps…</p>}
    {status === "empty" && <p role="status">No matching addresses found.</p>}
    {status === "error" && <p role="alert">Address search could not load. Try again.</p>}
    <div className="address-results">{results.map((p, i) => <button type="button" key={p.id || i} onClick={() => {
    onSelect(p);
    setQuery(p.address || p.name);
    setResults([]);
    setStatus("selected");
  }}><MapPin6 size={16} /><span><b>{p.name}</b><small>{p.address}</small></span></button>)}</div>
    {status === "selected" && <p role="status">{locationSearch ? "Location selected. Nearby suggestions are shown below." : "Location selected. Save the listing to use nearby suggestions."}</p>}
  </div>;
}

// src/Dashboards.jsx
function Dashboard() {
  const { properties, saved, recent, history, setCompare, profile, connections, enquiries, toggleCompare, compare } = useStore();
  const [params, setParams] = useSearchParams2();
  const tab = params.get("tab") || "overview";
  const tabs = [[LayoutDashboard, "overview", "Overview"], [Heart3, "saved", "Saved properties"], [Clock, "recent", "Recently viewed"], [Columns35, "history", "Comparisons"], [CalendarDays2, "visits", "My visits"], [MessageCircle3, "chat", "Messages"], [MessageCircle3, "connections", "Connections"], [User2, "profile", "My profile"]];
  const ids = tab === "recent" ? recent : saved;
  const items = ids.map((id) => properties.find((p) => p.id === id)).filter(Boolean);
  const recentItems = recent.map((id) => properties.find((p) => p.id === id)).filter(Boolean);
  const recommendations = properties.filter((p) => !profile.budget || p.price <= Number(profile.budget)).sort((a, b) => Number(b.college.toLowerCase() === (profile.college || "").toLowerCase()) - Number(a.college.toLowerCase() === (profile.college || "").toLowerCase()) || b.rating - a.rating || a.distance - b.distance).slice(0, 3);
  const completion = profileCompletion(profile);
  function compareSaved() {
    const selection = items.filter((p) => compare.includes(p.id)).map((p) => p.id);
    setCompare(selection);
  }
  return <main className="container page">
    <div className="page-heading"><div className="eyebrow">STUDENT SPACE</div><h1>Student dashboard</h1><p>Your saved stays, activity and preferences in one place.</p></div>
    <div className="dashboard-layout"><aside className="side-tabs">{tabs.map(([Icon, key, label]) => <button className={tab === key ? "active" : ""} key={key} onClick={() => setParams({ tab: key })}><Icon size={18} />{label}</button>)}</aside>
      <div>{tab !== "overview" && <h2 className="subheading">{tabs.find((t) => t[1] === tab)?.[2] || "Saved properties"}</h2>}
        {tab === "overview" && <div className="student-overview">
          <div className="welcome-panel"><div className="welcome-person"><ProfileAvatar profile={profile} size="large" /><div><div className="welcome-label">YOUR STUDENT SPACE</div><h2>Welcome{profile.name ? ", " + profile.name.split(" ")[0] : " to StayFinder"}</h2><p>{profile.college || "Add your college to personalize your dashboard."}</p></div></div>
            <button className="button secondary" onClick={() => setParams({ tab: "profile" })}><User2 size={16} /> Edit profile</button>
          </div>
          <div className="overview-stats">
            <div className="stat-card"><span><User2 size={18} /> Profile completion</span><b>{completion}%</b><div className="progress-track"><i style={{ width: completion + "%" }} /></div></div>
            <button className="stat-card" onClick={() => setParams({ tab: "saved" })}><span><Heart3 size={18} /> Saved properties</span><b>{saved.filter((id) => properties.some((p) => p.id === id)).length}</b></button>
            <div className="stat-card"><span><MessageCircle3 size={18} /> Property enquiries</span><b>{enquiries.length}</b></div>
          </div>
          <div className="overview-section"><div className="overview-title"><h3><Clock size={19} /> Recently viewed</h3><button className="plain-link" onClick={() => setParams({ tab: "recent" })}>View all <ArrowRight2 size={15} /></button></div>
            {recentItems.length ? <div className="property-grid overview-grid">{recentItems.slice(0, 3).map((p) => <PropertyCard key={p.id} property={p} />)}</div> : <div className="inline-empty">Your recently viewed properties will appear here. <Link7 className="plain-link" to="/explore">Explore stays <ArrowRight2 size={15} /></Link7></div>}
          </div>
          <div className="overview-section"><div className="overview-title"><h3><Sparkles3 size={19} /> Recommended for you</h3><Link7 className="plain-link" to="/recommendations">Customize <ArrowRight2 size={15} /></Link7></div>
            {profile.college && <p className="muted recommendation-note"><GraduationCap4 size={16} /> Prioritizing stays near {profile.college}</p>}
            {recommendations.length ? <div className="property-grid overview-grid">{recommendations.map((p) => <PropertyCard key={p.id} property={p} />)}</div> : <div className="inline-empty">No stays fit your current budget. Update your profile to see more options.</div>}
          </div>
        </div>}
        {(tab === "saved" || tab === "recent") && (items.length ? <>
          {tab === "saved" && <div className="saved-actions"><span className="muted">Use Compare on a card to select up to three stays.</span><Link7 className="button primary" to="/compare" onClick={compareSaved}><Columns35 size={16} /> Compare selected</Link7></div>}
          <div className="property-grid explore-grid">{items.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
        </> : <Empty title={tab === "saved" ? "No saved properties yet" : "No recently viewed properties"}>Explore stays to build your shortlist.</Empty>)}
        {tab === "history" && (history.length ? <div className="stack">{history.map((h, i) => <div className="list-item" key={i}><div><b>{h.ids.map((id) => properties.find((p) => p.id === id)?.name).filter(Boolean).join(" vs ")}</b><p>{h.date}</p></div><Link7 className="button secondary" to="/compare" onClick={() => setCompare(h.ids.filter((id) => properties.some((p) => p.id === id)))}>Open</Link7></div>)}</div> : <Empty title="No saved comparisons">Compare properties and save a comparison to see it here.</Empty>)}
        {tab === "connections" && (connections.length ? <div className="stack">{connections.map((c, i) => <div className="list-item" key={i}><div><b>{c.name}</b><p>{c.message}</p></div></div>)}</div> : <Empty title="No connection requests">Requests from Roommate Finder will appear here.</Empty>)}
        {tab === "profile" && <><div className="form-panel"><AccountType /></div><StudentProfile /></>}
        {tab === "visits" && <VisitList />}
        {tab === "chat" && <ChatList />}
      </div>
    </div>
  </main>;
}
var blank = { name: "", area: "", city: "", college: "", price: "", deposit: "", distance: "", maintenance: "", electricity: "", availableRooms: "", latitude: "", longitude: "", type: "PG", sharing: "Double", furnished: true, amenities: ["Wi-Fi"], owner: "", image: "/images/room-1.jpg" };
function OwnerDashboard() {
  const { properties, setProperties, enquiries, setNotice, ownerProfile } = useStore();
  const [tab, setTab] = useState10("listings");
  const [form, setForm] = useState10(null);
  const [deleting, setDeleting] = useState10(null);
  const change = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  function save(e) {
    e.preventDefault();
    if (!roomTypes2(form).length) {
      setNotice("Select at least one available room type");
      return;
    }
    if ((form.latitude === "" || form.latitude == null) !== (form.longitude === "" || form.longitude == null)) {
      setNotice("Enter both latitude and longitude, or leave both empty");
      return;
    }
    const record = { ...form, id: form.id || "owner-" + Date.now(), price: Number(form.price), deposit: Number(form.deposit), distance: Number(form.distance), rating: form.rating || 0, reviews: form.reviews || 0, verified: form.verified || false };
    setProperties((old) => form.id ? old.map((p) => p.id === form.id ? record : p) : [record, ...old]);
    setNotice(form.id ? "Listing updated" : "Property added");
    setForm(null);
    setTab("listings");
  }
  function remove() {
    setProperties((old) => old.filter((p) => p.id !== deleting));
    setDeleting(null);
    setNotice("Listing deleted");
  }
  return <main className="container page"><div className="page-heading"><div className="eyebrow">OWNER SPACE</div><h1>Owner dashboard</h1><p>{ownerProfile.name ? "Welcome, " + ownerProfile.name + ". Manage your listings and enquiries." : "Manage property listings and student enquiries."}</p></div>
    <div className="dashboard-layout"><aside className="side-tabs">
      {[[Building22, "listings", "Manage listings"], [Plus, "add", "Add property"], [CalendarDays2, "visits", "Visit requests"], [MessageCircle3, "chat", "Messages"], [MessageCircle3, "enquiries", "Enquiries"], [BarChart32, "analytics", "Analytics"], [User2, "profile", "Owner profile"]].map(([Icon, key, label]) => <button key={key} className={tab === key ? "active" : ""} onClick={() => {
    setTab(key);
    setForm(key === "add" ? { ...blank, owner: ownerProfile.name || "" } : null);
  }}><Icon size={18} />{label}</button>)}
    </aside><div>
      {tab === "profile" && !form && <><h2 className="subheading">Owner profile</h2><div className="form-panel"><AccountType /></div><StudentProfile owner /></>}
      {form && <><h2 className="subheading">{form.id ? "Edit property" : "Add a property"}</h2><form className="form-panel" onSubmit={save}>
        <div className="form-grid">{[["name", "Property name"], ["owner", "Owner name"], ["area", "Locality"], ["city", "City"], ["college", "Nearby college"]].map(([k, label]) => <label className="field-label" key={k}>{label}<input required value={form[k]} onChange={(e) => change(k, e.target.value)} /></label>)}
          {[["price", "Monthly rent (\u20B9)"], ["deposit", "Security deposit (\u20B9)"], ["distance", "College distance (km)"]].map(([k, label]) => <label className="field-label" key={k}>{label}<input type="number" min="0" step={k === "distance" ? "0.1" : "1"} required value={form[k]} onChange={(e) => change(k, e.target.value)} /></label>)}
          <label className="field-label">Property type<select value={form.type} onChange={(e) => change("type", e.target.value)}>{["PG", "Hostel", "Flat"].map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="field-label">Sharing<select value={form.sharing} onChange={(e) => change("sharing", e.target.value)}>{["Single", "Double", "Triple"].map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="field-label">Furnishing<select value={form.furnished ? "yes" : "no"} onChange={(e) => change("furnished", e.target.value === "yes")}><option value="yes">Furnished</option><option value="no">Unfurnished</option></select></label>
          <label className="field-label">Property photo<select value={form.image} onChange={(e) => change("image", e.target.value)}>{Array.from({ length: 6 }, (_, i) => <option key={i} value={"/images/room-" + (i + 1) + ".jpg"}>Interior {i + 1}</option>)}</select></label>
          {[["maintenance", "Monthly maintenance (\u20B9)"], ["electricity", "Monthly electricity (\u20B9)"], ["availableRooms", "Available rooms"]].map(([k, label]) => <label className="field-label" key={k}>{label}<input type="number" min="0" value={form[k] ?? ""} onChange={(e) => change(k, e.target.value)} placeholder="Not provided" /></label>)}
          <label className="field-label">Latitude<input type="number" min="-90" max="90" step="any" value={form.latitude ?? ""} onChange={(e) => change("latitude", e.target.value)} placeholder="Actual property latitude" /></label>
          <label className="field-label">Longitude<input type="number" min="-180" max="180" step="any" value={form.longitude ?? ""} onChange={(e) => change("longitude", e.target.value)} placeholder="Actual property longitude" /></label>
        </div>
        <AddressLookup key={form.id || "new"} initial={form.address || ""} onSelect={(place) => {
    setForm((old) => ({ ...old, address: place.address, latitude: place.position.lat, longitude: place.position.lng }));
  }} />
        <div className="filter-group"><b>Available room types</b><div className="amenity-choices">{["Single", "Double", "Triple"].map((type) => <label className="check-label" key={type}>
          <input type="checkbox" checked={roomTypes2(form).includes(type)} onChange={() => {
    const current = roomTypes2(form);
    change("roomTypes", current.includes(type) ? current.filter((t) => t !== type) : [...current, type]);
  }} />{type}
        </label>)}</div></div>
        <div className="filter-group"><b>Amenities</b><div className="amenity-choices">{[...facilities2, "Kitchen"].map((a) => <label className="check-label" key={a}><input type="checkbox" checked={form.amenities.includes(a)} onChange={() => change("amenities", form.amenities.includes(a) ? form.amenities.filter((x) => x !== a) : [...form.amenities, a])} />{a}</label>)}</div></div>
        <div className="action-row"><button className="button primary">Save property</button><button type="button" className="button secondary" onClick={() => {
    setForm(null);
    setTab("listings");
  }}>Cancel</button></div>
      </form></>}
      {tab === "listings" && !form && <><div className="filter-heading"><h2>Property listings</h2><button className="button primary" onClick={() => {
    setTab("add");
    setForm({ ...blank, owner: ownerProfile.name || "" });
  }}><Plus size={17} /> Add property</button></div>
        <div className="stack">{properties.map((p) => <div className="list-item" key={p.id}><img src={p.image} alt="" /><div className="list-grow"><b>{p.name}</b><p>{p.area}, {p.city} · {money6(p.price)}/mo</p><Availability property={p} /></div>
          <button className="icon-button" aria-label="Edit property" onClick={() => setForm({ ...p })}><Pencil size={17} /></button><button className="icon-button" aria-label="Delete property" onClick={() => setDeleting(p.id)}><Trash22 size={17} /></button>
        </div>)}</div>{!properties.length && <Empty title="No listings">Add a property to get started.</Empty>}</>}
      {tab === "enquiries" && <><h2 className="subheading">Student enquiries</h2>{enquiries.length ? <div className="stack">{enquiries.map((e) => <div className="list-item" key={e.id}><div><b>{e.property}</b><p>From {e.name}</p><p>{e.message}</p></div></div>)}</div> : <Empty title="No enquiries yet">Enquiries sent from property details will appear here.</Empty>}</>}
      {tab === "visits" && <><h2 className="subheading">Visit requests</h2><VisitList owner /></>}
      {tab === "chat" && <><h2 className="subheading">Messages</h2><ChatList /></>}
      {tab === "analytics" && <OwnerAnalytics />}
    </div></div>
    {deleting && <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={() => setDeleting(null)} aria-label="Close"><X5 size={20} /></button><h2>Delete this listing?</h2><p>This removes the property from your local listings.</p><div className="action-row"><button className="button secondary" onClick={() => setDeleting(null)}>Cancel</button><button className="button danger" onClick={remove}>Delete</button></div></div></div>}
  </main>;
}

// src/Matching.jsx
import React13, { useEffect as useEffect4, useState as useState12 } from "react";
import { Link as Link8 } from "react-router-dom";
import { Sparkles as Sparkles4 } from "lucide-react";

// src/RoommatePreferences.jsx
import React12, { useState as useState11 } from "react";
import { Save as Save2 } from "lucide-react";
var options = {
  sharing: ["Single", "Double", "Triple"],
  food: ["Vegetarian", "Non vegetarian", "Any"],
  sleep: ["Early bird", "Night owl", "Flexible"],
  study: ["Quiet study", "Group study", "Flexible"],
  cleanliness: ["Daily cleaning", "Weekly cleaning", "Flexible"],
  smokeFree: ["Smoke free required", "No preference"]
};
var labels = { sharing: "Room sharing", food: "Food preference", sleep: "Sleeping schedule", study: "Study habits", cleanliness: "Cleanliness", smokeFree: "Smoking preference" };
function RoommatePreferences() {
  const { roommatePreferences, setRoommatePreferences, setNotice } = useStore();
  const [draft, setDraft] = useState11(roommatePreferences);
  const [error, setError] = useState11("");
  const change = (key, value) => setDraft((old) => ({ ...old, [key]: value }));
  function save(e) {
    e.preventDefault();
    if (draft.minBudget && draft.maxBudget && Number(draft.minBudget) > Number(draft.maxBudget)) {
      setError("Maximum budget must be at least the minimum budget.");
      return;
    }
    setRoommatePreferences(draft);
    setError("");
    setNotice("Roommate preferences saved locally");
  }
  return <form className="form-panel" onSubmit={save}>
    <div className="form-grid">
      {[["location", "Preferred location"], ["college", "College"], ["name", "Profile name"]].map(([key, label]) => <label className="field-label" key={key}>{label}<input value={draft[key] || ""} onChange={(e) => change(key, e.target.value)} /></label>)}
      {[["minBudget", "Minimum monthly budget (\u20B9)"], ["maxBudget", "Maximum monthly budget (\u20B9)"]].map(([key, label]) => <label className="field-label" key={key}>{label}<input type="number" min="0" value={draft[key] || ""} onChange={(e) => change(key, e.target.value)} /></label>)}
      <label className="field-label">Preferred distance to college (km)<input type="number" min="0" step="0.1" value={draft.collegeDistanceKm || ""} onChange={(e) => change("collegeDistanceKm", e.target.value)} /></label>
      {Object.entries(options).map(([key, values]) => <label className="field-label" key={key}>{labels[key]}<select value={draft[key] || ""} onChange={(e) => change(key, e.target.value)}><option value="">Choose preference</option>{values.map((v) => <option key={v}>{v}</option>)}</select></label>)}
      <label className="field-label">Short introduction<textarea value={draft.intro || ""} onChange={(e) => change("intro", e.target.value)} maxLength={500} /></label>
    </div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button primary"><Save2 size={16} /> Save preferences</button>
  </form>;
}

// src/Matching.jsx
import { matchProperties } from "./core.js";
import { browserDemo } from "./core.js";
function Roommates() {
  return <main className="container page"><div className="page-heading"><div className="eyebrow">STUDENT COMMUNITY</div><h1>Roommate finder</h1><p>Prepare your sharing and lifestyle preferences.</p></div>
    <div className="inline-recommend"><p>Student matching and connection requests require an authenticated student account. Account access is not available in this local version. Preferences below stay on this device.</p></div>
    <section className="recommend-results"><h2 className="subheading">Roommate preferences</h2><RoommatePreferences /></section>
  </main>;
}
function Recommendations() {
  const { properties, profile } = useStore();
  const [budget, setBudget] = useState12(profile.budget || "10000");
  const [location, setLocation] = useState12("");
  const [college, setCollege] = useState12(profile.college || "");
  const [criteria, setCriteria] = useState12(null);
  const [aiAvailable, setAiAvailable] = useState12(false);
  const [useAi, setUseAi] = useState12(false);
  const [aiIds, setAiIds] = useState12(null);
  const [busy, setBusy] = useState12(false);
  const [error, setError] = useState12("");
  useEffect4(() => {
    if (!browserDemo) fetch("/api/property-matches").then((r) => r.json()).then((data) => setAiAvailable(Boolean(data.configured))).catch(() => {
    });
  }, []);
  const localMatches = criteria ? matchProperties(properties, criteria) : [];
  const matches = aiIds ? aiIds.map((id) => ({ property: properties.find((p) => p.id === id), reasons: ["AI recommendation"] })).filter((m) => m.property) : localMatches;
  async function submit(e) {
    e.preventDefault();
    const next = { budget, location: location.trim(), college: college.trim() };
    setCriteria(next);
    setAiIds(null);
    setError("");
    if (!useAi || !aiAvailable) return;
    setBusy(true);
    try {
      const response = await fetch("/api/property-matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: "Recommend stays within this budget and near the preferred location and college: " + JSON.stringify(next),
          properties: properties.map(({ id, name, type, city, area, college: college2, price, distance, amenities, rating }) => ({ id, name, type, city, area, college: college2, price, distance, amenities, rating }))
        })
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setAiIds(data.ids.filter((id) => properties.some((p) => p.id === id && Number(p.price) <= Number(next.budget))));
    } catch {
      setError("AI matching is unavailable. Showing local matches.");
    } finally {
      setBusy(false);
    }
  }
  return <main className="container page"><div className="page-heading"><div className="eyebrow"><Sparkles4 size={15} /> PERSONALIZED PICKS</div><h1>Property recommendations</h1><p>Tell us what matters to you for a tailored shortlist.</p></div>
    <form className="form-panel" onSubmit={submit}>
      <div className="form-grid"><label className="field-label">Monthly budget (₹)<input type="number" min="1" required value={budget} onChange={(e) => setBudget(e.target.value)} /></label>
        <label className="field-label">Preferred location<input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or locality" /></label>
        <label className="field-label">College<input value={college} onChange={(e) => setCollege(e.target.value)} placeholder="College name" /></label></div>
      {aiAvailable && <label className="check-label"><input type="checkbox" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} /> Use AI provider (may incur charges)</label>}
      <button className="button primary" disabled={busy}><Sparkles4 size={17} /> {busy ? "Matching\u2026" : "Get recommendations"}</button>
    </form>
    {error && <p role="status" className="muted">{error}</p>}
    {criteria && <section className="recommend-results"><h2 className="subheading">Your matches</h2>{matches.length ? <div className="property-grid">{matches.map(({ property, reasons, score }) => <div key={property.id}><p className="match-reasons">{score != null ? score + "% match \xB7 " : ""}{reasons.join(" \xB7 ")}</p><PropertyCard property={property} /></div>)}</div> : <Empty title="No matches for these preferences">Try a higher budget or a broader location.</Empty>}</section>}
    <Link8 className="back-link" to="/explore">Browse all properties →</Link8>
  </main>;
}

// src/PropertyMap.jsx
import React15, { useEffect as useEffect5, useMemo, useRef as useRef2, useState as useState14 } from "react";
import { Link as Link9, useSearchParams as useSearchParams3 } from "react-router-dom";
import { MapPin as MapPin7, AlertCircle } from "lucide-react";
import { coordinates as coordinates3, nearbyFlats } from "./core.js";
import { filterListings as filterListings2 } from "./core.js";
import { loadMaps, mapsConfigured as mapsConfigured4, travelEstimate } from "./core.js";
import { money as money7 } from "./core.js";

// src/LocateMe.jsx
import React14, { useState as useState13 } from "react";
import { LocateFixed } from "lucide-react";
import { getDeviceLocation, getApproximateLocation } from "./core.js";
import { mapsConfigured as mapsConfigured3 } from "./core.js";
function LocateMe({ onLocate }) {
  const [busy, setBusy] = useState13(false);
  const [error, setError] = useState13("");
  const [approximateBusy, setApproximateBusy] = useState13(false);
  async function locate() {
    if (!window.isSecureContext) {
      setError("Location requires HTTPS or localhost. Search for an address instead.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const position = await getDeviceLocation(navigator.geolocation);
      onLocate(position);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function locateApproximate() {
    setApproximateBusy(true);
    setError("");
    try {
      const { position, label } = await getApproximateLocation();
      onLocate(position, { approximate: true, label });
    } catch (e) {
      setError(e.message);
    } finally {
      setApproximateBusy(false);
    }
  }
  return <div className="locate-panel">
    <button type="button" className="button primary" onClick={locate} disabled={busy || approximateBusy || !mapsConfigured3}>
      <LocateFixed size={18} /> {busy ? "Detecting location\u2026" : "Use my location"}
    </button>
    <p>Find apartments within 3 km. Your browser will ask permission, then your location is sent to Google Places for the search.</p>
    {!mapsConfigured3 && <p>Google Maps is not configured.</p>}
    {error && <p className="form-error" role="alert">{error} Check location permission for this site, or use the alternatives below.</p>}
    <div className="approximate-option">
      <button type="button" className="button secondary" onClick={locateApproximate} disabled={approximateBusy || busy || !mapsConfigured3}>
        {approximateBusy ? "Finding area\u2026" : "Find approximate area"}
      </button>
      <p>Sends your IP address to IPWho for an approximate area, then searches Google Places nearby.</p>
    </div>
  </div>;
}

// src/PropertyMap.jsx
function PropertyMap() {
  const { properties } = useStore();
  const [params, setParams] = useSearchParams3();
  const [map, setMap] = useState14(null);
  const [error, setError] = useState14("");
  const [selected, setSelected] = useState14(params.get("property") || "");
  const [searchCenter, setSearchCenter] = useState14(null);
  const [places, setPlaces] = useState14([]);
  const [routeResult, setRouteResult] = useState14("");
  const [routeBusy, setRouteBusy] = useState14(false);
  const host = useRef2(null);
  const markerClass = useRef2(null);
  const markers = useRef2([]);
  const nearbyMarkers = useRef2([]);
  const mapSection = useRef2(null);
  const info = useRef2(null);
  const list = useMemo(() => filterListings2(properties, params), [properties, params]);
  const mapped = list.filter((p) => coordinates3(p));
  const active = mapped.find((p) => p.id === selected);
  const activeCoords = active ? coordinates3(active) : searchCenter?.position || null;
  const lat = activeCoords?.lat, lng = activeCoords?.lng;
  const localFlats = searchCenter?.id === "device" ? nearbyFlats(list, searchCenter.position) : [];
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("property");
    setParams(next, { replace: true });
  }
  useEffect5(() => {
    if (!mapsConfigured4) return;
    let cancelled = false;
    const unavailable = () => {
      if (!cancelled) setError("Google Maps could not initialize. Check the Maps project configuration.");
    };
    window.addEventListener("stayfinder-maps-unavailable", unavailable);
    loadMaps().then(async (maps) => {
      const [{ Map: Map2 }, { AdvancedMarkerElement }] = await Promise.all([maps.importLibrary("maps"), maps.importLibrary("marker")]);
      if (cancelled || !host.current) return;
      markerClass.current = AdvancedMarkerElement;
      info.current = new maps.InfoWindow();
      setMap(new Map2(host.current, { center: { lat: 22.5, lng: 79 }, zoom: 5, mapId: import.meta.env.VITE_GOOGLE_MAP_ID || "DEMO_MAP_ID" }));
    }).catch(() => {
      if (!cancelled) setError("Map could not be loaded. Check the Google Maps configuration and connection.");
    });
    return () => {
      cancelled = true;
      window.removeEventListener("stayfinder-maps-unavailable", unavailable);
    };
  }, []);
  useEffect5(() => {
    if (!map) return;
    const maps = window.google.maps;
    const bounds = new maps.LatLngBounds();
    markers.current.forEach((marker) => {
      marker.map = null;
    });
    markers.current = mapped.map((p) => {
      const position = coordinates3(p);
      bounds.extend(position);
      const marker = new markerClass.current({ map, position, title: p.name });
      marker.addListener("click", () => {
        setSelected(p.id);
        setSearchCenter(null);
        setPlaces([]);
        const content = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = p.name;
        const price = document.createElement("p");
        price.textContent = money7(p.price) + " / month";
        const link = document.createElement("a");
        link.href = "/property/" + encodeURIComponent(p.id);
        link.textContent = "View property";
        content.append(title, price, link);
        info.current.setContent(content);
        info.current.open({ map, anchor: marker });
      });
      return marker;
    });
    if (mapped.length && !mapped.some((p) => p.id === params.get("property"))) {
      if (mapped.length === 1) {
        map.setCenter(coordinates3(mapped[0]));
        map.setZoom(14);
      } else map.fitBounds(bounds);
    }
    if (mapped.some((p) => p.id === params.get("property"))) {
      map.setCenter(coordinates3(mapped.find((p) => p.id === params.get("property"))));
      map.setZoom(15);
    }
    return () => {
      markers.current.forEach((marker) => {
        marker.map = null;
      });
      info.current?.close();
    };
  }, [map, list]);
  useEffect5(() => {
    setPlaces([]);
    setRouteResult("");
  }, [selected, searchCenter]);
  useEffect5(() => {
    if (!map || !searchCenter || !markerClass.current) return;
    map.setCenter(searchCenter.position);
    map.setZoom(15);
    const marker = new markerClass.current({ map, position: searchCenter.position, title: searchCenter.name });
    return () => {
      marker.map = null;
    };
  }, [map, searchCenter]);
  useEffect5(() => {
    if (!map || !markerClass.current) return;
    const openPlace = (place, marker) => {
      const content = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = place.name;
      const address = document.createElement("p");
      address.textContent = place.address || "Address unavailable";
      content.append(title, address);
      if (place.url) {
        const link = document.createElement("a");
        link.href = place.url;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = "Open in Google Maps";
        content.append(link);
      }
      info.current.setContent(content);
      info.current.open({ map, anchor: marker });
    };
    nearbyMarkers.current = places.map((place, index) => {
      const pin = document.createElement("div");
      pin.className = "nearby-map-pin";
      pin.textContent = String(index + 1);
      const marker = new markerClass.current({ map, position: place.position, title: place.name, content: pin, gmpClickable: true });
      marker.addListener("click", () => openPlace(place, marker));
      return { marker, open: () => openPlace(place, marker) };
    });
    if (places.length && lat != null) {
      const bounds = new window.google.maps.LatLngBounds();
      bounds.extend({ lat, lng });
      places.forEach((place) => bounds.extend(place.position));
      map.fitBounds(bounds);
    }
    return () => {
      nearbyMarkers.current.forEach(({ marker }) => {
        marker.map = null;
      });
      nearbyMarkers.current = [];
      info.current?.close();
    };
  }, [map, places, lat, lng]);
  function focusPlace(index) {
    const item = nearbyMarkers.current[index];
    if (!map || !item) return;
    map.panTo(places[index].position);
    map.setZoom(16);
    item.open();
    mapSection.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  async function estimate(place) {
    setRouteBusy(true);
    setRouteResult("");
    try {
      const route = await travelEstimate({ lat, lng }, place.position);
      setRouteResult(route && Number.isFinite(route.kilometres) ? place.name + ": " + route.kilometres.toFixed(1) + " km by car" + (Number.isFinite(route.minutes) ? " \xB7 " + route.minutes + " min" : "") : "No driving route found.");
    } catch {
      setRouteResult("Travel estimate unavailable. Check the Routes API configuration.");
    } finally {
      setRouteBusy(false);
    }
  }
  return <main className="container page">
    <div className="page-heading"><div className="eyebrow">LOCATION EXPLORER</div><h1>Property map</h1><p>Explore stays and nearby places using listing coordinates.</p></div>
    <LocateMe onLocate={(position, info2) => {
    setSelected("");
    setSearchCenter({ id: "device", name: info2?.approximate ? "Approximate area: " + info2.label : "Your location", position });
  }} />
    <AddressLookup locationSearch onSelect={(place) => {
    setSelected("");
    setSearchCenter(place);
  }} />
    <div className="map-filters form-panel">
      {[["location", "Location"], ["college", "College"]].map(([key, label]) => <label className="field-label" key={key}>{label}<input value={params.get(key) || ""} onChange={(e) => update(key, e.target.value)} placeholder={"Search " + label.toLowerCase()} /></label>)}
      <label className="field-label">Maximum rent<select value={params.get("budget") || ""} onChange={(e) => update("budget", e.target.value)}><option value="">Any rent</option>{[8e3, 1e4, 15e3, 2e4].map((n) => <option key={n} value={n}>{money7(n)}</option>)}</select></label>
      <label className="field-label">Property type<select value={params.get("type") || ""} onChange={(e) => update("type", e.target.value)}><option value="">Any type</option>{["PG", "Hostel", "Flat"].map((t) => <option key={t}>{t}</option>)}</select></label>
      <label className="field-label">College distance<select value={params.get("distance") || ""} onChange={(e) => update("distance", e.target.value)}><option value="">Any distance</option>{[1, 2, 3, 5].map((n) => <option key={n} value={n}>Within {n} km</option>)}</select></label>
      <button className="button secondary" onClick={() => setParams({})}>Clear filters</button>
    </div>
    <div className="map-layout"><div ref={mapSection}>
      {!mapsConfigured4 || error ? <div className="map-placeholder"><AlertCircle size={25} /><h3>Map unavailable</h3><p>{error || "Configure the Google Maps browser key to load the map."}</p></div> : null}
      {mapsConfigured4 && !error && <div className="map-canvas" ref={host} />}
      <p className="muted map-caption">{mapped.length} listings mapped · {list.length - mapped.length} without coordinates{activeCoords ? ` \xB7 ${places.length} nearby places shown` : " \xB7 Select a location to find nearby places"}</p>
      {activeCoords && <>
        <p className="nearby-location-label"><MapPin7 size={16} /> {active?.name || searchCenter?.name}</p>
        <NearbySuggestions
    key={active?.id || searchCenter?.id || "location"}
    position={activeCoords}
    initialCategory="apartment"
    onFocusPlace={focusPlace}
    onPlacesChange={setPlaces}
    onEstimate={estimate}
    routeBusy={routeBusy}
  />
        {routeResult && <p role="status" className="muted">{routeResult}</p>}
      </>}
    </div><aside className="map-list"><h2>Matching stays</h2>{list.length ? list.map((p) => <div className={"map-list-item " + (selected === p.id ? "active" : "")} key={p.id}>
      <button disabled={!coordinates3(p)} onClick={() => {
    setSearchCenter(null);
    setSelected(p.id);
    if (map && coordinates3(p)) {
      map.setCenter(coordinates3(p));
      map.setZoom(15);
    }
  }}><MapPin7 size={17} /><span><b>{p.name}</b><small>{coordinates3(p) ? p.area + ", " + p.city : "Coordinates not provided"}</small></span></button>
      <Link9 to={"/property/" + p.id}>{money7(p.price)} / mo →</Link9>
    </div>) : <p className="muted">No matching properties.</p>}</aside></div>
    {activeCoords && <>
      {searchCenter?.id === "device" && <section className="nearby-panel form-panel">
        <h2>Nearby StayFinder flats</h2>
        {localFlats.length ? <div className="nearby-results">{localFlats.map(({ property: p, distance }) => <div className="list-item" key={p.id}>
          <div><b>{p.name}</b><p>{money7(p.price)} / month · {distance.toFixed(1)} km straight line</p></div>
          <Link9 className="plain-link" to={"/property/" + p.id}>View stay</Link9>
        </div>)}</div> : <p className="muted">No StayFinder flats with recorded coordinates match the current filters within 3 km.</p>}
      </section>}
    </>}
    <Link9 className="back-link" to={"/explore" + (params.size ? "?" + params.toString() : "")}>← Back to results</Link9>
  </main>;
}

// src/StayAssistant.jsx
import React16, { useEffect as useEffect6, useRef as useRef3, useState as useState15 } from "react";
import { Link as Link10, useLocation } from "react-router-dom";
import { Sparkles as Sparkles5, X as X6, Send as Send2, RotateCcw, MessageCircle as MessageCircle4 } from "lucide-react";
import { answerQuestion, suggestions } from "./core.js";
var welcome = { role: "assistant", text: "Hi! I\u2019m StayFinder AI. I can help you explore listings, compare stays and estimate costs using the data in this app. I currently use local rules." };
function StayAssistant() {
  const { properties, profile, compare } = useStore();
  const { pathname } = useLocation();
  const [open, setOpen] = useState15(false);
  const [messages, setMessages] = useState15([welcome]);
  const [input, setInput] = useState15("");
  const [typing, setTyping] = useState15(false);
  const timer = useRef3(null);
  const bottom = useRef3(null);
  useEffect6(() => () => clearTimeout(timer.current), []);
  useEffect6(() => {
    if (open) bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, typing, open]);
  useEffect6(() => {
    setOpen(false);
  }, [pathname]);
  function send(text) {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setMessages((old) => [...old, { role: "user", text: trimmed }]);
    setInput("");
    setTyping(true);
    timer.current = setTimeout(() => {
      try {
        const reply = answerQuestion(trimmed, { properties, profile, compare });
        setMessages((old) => [...old, { role: "assistant", ...reply }]);
      } catch {
        setMessages((old) => [...old, { role: "assistant", text: "I could not complete that request. Please try again." }]);
      } finally {
        setTyping(false);
      }
    }, 350);
  }
  function clear() {
    clearTimeout(timer.current);
    setMessages([welcome]);
    setTyping(false);
    setInput("");
  }
  return <div className="assistant-widget">
    {open && <section className="chat-window" aria-label="StayFinder AI assistant">
      <header className="chat-header"><div className="chat-brand"><span><Sparkles5 size={21} /></span><div><b>StayFinder AI</b><small>Local assistant</small></div></div>
        <div className="chat-tools"><button onClick={clear} aria-label="Clear conversation" title="Clear conversation"><RotateCcw size={17} /></button><button onClick={() => setOpen(false)} aria-label="Close assistant"><X6 size={19} /></button></div>
      </header>
      <div className="chat-messages" aria-live="polite">
        {messages.map((m, i) => <div className={"chat-message " + m.role} key={i}><p>{m.text}</p>
          {m.actions?.map((a) => <Link10 key={a.to + a.label} to={a.to} onClick={() => setOpen(false)}>{a.label} →</Link10>)}</div>)}
        {typing && <div className="chat-message assistant typing">Thinking…</div>}
        {messages.length === 1 && <div className="chat-suggestions">{suggestions.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>}
        <div ref={bottom} />
      </div>
      <form className="chat-input" onSubmit={(e) => {
    e.preventDefault();
    send(input);
  }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about student stays…" aria-label="Message StayFinder AI" maxLength={500} />
        <button className="button primary" disabled={!input.trim() || typing} aria-label="Send message"><Send2 size={18} /></button>
      </form>
    </section>}
    <button className="chat-launch" onClick={() => setOpen(!open)} aria-label={open ? "Close StayFinder AI" : "Open StayFinder AI"} aria-expanded={open}>
      {open ? <X6 size={22} /> : <><MessageCircle4 size={22} /><span>StayFinder AI</span></>}
    </button>
  </div>;
}

// src/main.jsx
import "./styles.css";
import { browserDemo as browserDemo2 } from "./core.js";
function AppShell() {
  const { pathname } = useLocation2();
  const { notice, role } = useStore();
  React17.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return <><Navbar /><div className="shared-demo-notice">{browserDemo2 ? "Browser demo \xB7 Changes stay on this device." : "Shared demo \xB7 Please use sample information only."}</div><Routes>
    <Route path="/" element={<Home />} /><Route path="/explore" element={<Explore />} />
    <Route path="/property/:id" element={<Property />} /><Route path="/compare" element={<Compare />} />
    <Route path="/map" element={<PropertyMap />} />
    <Route path="/roommates" element={<Roommates />} /><Route path="/dashboard" element={role === "owner" ? <Navigate to="/owner" replace /> : <Dashboard />} />
    <Route path="/owner" element={role === "owner" ? <OwnerDashboard /> : <Navigate to="/dashboard" replace />} /><Route path="/recommendations" element={<Recommendations />} />
    <Route path="*" element={<main className="container page"><Empty title="Page not found">The page you’re looking for doesn’t exist.</Empty></main>} />
  </Routes><Footer /><StayAssistant />{notice && <div className="toast" role="status">{notice}</div>}</>;
}
createRoot(document.getElementById("root")).render(<BrowserRouter><StoreProvider><AppShell /></StoreProvider></BrowserRouter>);
