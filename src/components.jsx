import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { House, Heart, Menu, X, MapPin, Star, BadgeCheck, Wifi, Utensils, WashingMachine, Snowflake, CookingPot, ParkingCircle, ArrowUpRight, Columns3, Search, GraduationCap, Building2, Wallet, ChevronDown } from 'lucide-react';
import { money } from './data';
import { useStore } from './store';
import { knownNumber } from './services/propertyFacts';

export function Brand() {
  return <Link className="brand" to="/" aria-label="StayFinder home"><span className="brand-mark"><House size={23} strokeWidth={2.6}/></span><span>Stay<span className="brand-blue">Finder</span></span></Link>;
}
export function Navbar() {
  const [open, setOpen] = useState(false);
  const { saved, profile, compare, role, ownerProfile } = useStore();
  const owner = role === 'owner';
  const close = () => setOpen(false);
  return <header className="topbar"><div className="nav-inner">
    <Brand/>
    <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
      <NavLink to="/" end onClick={close}>Home</NavLink>
      <NavLink to="/explore" onClick={close}>Explore</NavLink>
      <NavLink to="/map" onClick={close}>Map</NavLink>
      <NavLink to="/roommates" onClick={close}>Roommates</NavLink>
      {owner && <NavLink to="/owner" onClick={close}>Owner Dashboard</NavLink>}
      <NavLink className="mobile-nav-link" to={owner ? '/owner' : '/dashboard'} onClick={close}>{owner ? 'Owner Dashboard' : 'Student Dashboard'}</NavLink>
      {!owner && <NavLink className="mobile-nav-link" to="/recommendations" onClick={close}>Recommendations</NavLink>}
    </nav>
    <div className="nav-actions">{compare.length > 0 && <Link className="saved-nav" to="/compare" aria-label="Compare properties"><Columns3 size={19}/><span className="count">{compare.length}</span></Link>}{!owner && <Link className="saved-nav" to="/dashboard?tab=saved" aria-label="Saved properties"><Heart size={21}/>{saved.length > 0 && <span className="count">{saved.length}</span>}</Link>}
      <Link className="button primary nav-cta" to={owner ? '/owner' : '/dashboard'}>{(owner ? ownerProfile.name : profile.name)?.split(' ')[0] || (owner ? 'Owner Dashboard' : 'Student Dashboard')} <ArrowUpRight size={16}/></Link>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X/> : <Menu/>}</button>
    </div>
  </div></header>;
}
const icons = { 'Wi-Fi': Wifi, Meals: Utensils, Laundry: WashingMachine, AC: Snowflake, Kitchen: CookingPot, Parking: ParkingCircle };
export function Amenity({ name }) { const Icon = icons[name] || Wifi; return <span className="amenity"><Icon size={15}/>{name}</span>; }
export function PropertyCard({ property: p }) {
  const { saved, toggleSaved, compare, toggleCompare } = useStore();
  return <article className="property-card">
    <div className="card-image">
      <Link to={'/property/' + p.id} aria-label={'View ' + p.name}><img src={p.image} alt={'Interior of ' + p.name} loading="lazy"/></Link>
      <span className="type-badge">{p.type}</span>
      <button className={'heart-btn ' + (saved.includes(p.id) ? 'is-saved' : '')} onClick={() => toggleSaved(p.id)} aria-label={saved.includes(p.id) ? 'Remove from saved' : 'Save property'}><Heart size={19} fill={saved.includes(p.id) ? 'currentColor' : 'none'}/></button>
    </div>
    <div className="card-body">
      <div className="card-title-row"><Link className="card-title" to={'/property/' + p.id}>{p.name}</Link><span className="rating"><Star size={15} fill="currentColor"/>{p.rating || 'New'}</span></div>
      <div className="location"><MapPin size={15}/>{p.area}, {p.city}</div>
      {knownNumber(p.availableRooms) && <span className="availability-badge">{Number(p.availableRooms)} rooms available</span>}
      <div className="amenities">{p.amenities.slice(0, 3).map(a => <Amenity key={a} name={a}/>)}</div>
      <div className="card-bottom"><div className="price">{money(p.price)}<span> / month</span></div>
        <button className={'compare-btn ' + (compare.includes(p.id) ? 'selected' : '')} onClick={() => toggleCompare(p.id)} aria-label="Toggle comparison"><Columns3 size={16}/>{compare.includes(p.id) ? 'Added' : 'Compare'}</button>
      </div>
    </div>
  </article>;
}
export function SearchBar({ initial = {} }) {
  const navigate = useNavigate();
  const [location, setLocation] = useState(initial.location || '');
  const [college, setCollege] = useState(initial.college || '');
  const [type, setType] = useState(initial.type || '');
  const [budget, setBudget] = useState(initial.budget || '');
  function submit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries({ location, college, type, budget }).forEach(([k,v]) => { if (v) params.set(k,v); });
    navigate('/explore' + (params.size ? '?' + params.toString() : ''));
  }
  return <form className="search-panel" onSubmit={submit}>
    <label className="search-field"><MapPin/><span><b>Location</b><input value={location} onChange={e => setLocation(e.target.value)} placeholder="City or locality"/></span></label>
    <label className="search-field"><GraduationCap/><span><b>College</b><input value={college} onChange={e => setCollege(e.target.value)} placeholder="Enter college name"/></span></label>
    <label className="search-field select-field"><Building2/><span><b>Property type</b><select value={type} onChange={e => setType(e.target.value)}><option value="">Any type</option>{['PG','Hostel','Flat'].map(x => <option key={x}>{x}</option>)}</select></span><ChevronDown className="field-chevron"/></label>
    <label className="search-field select-field"><Wallet/><span><b>Budget</b><select value={budget} onChange={e => setBudget(e.target.value)}><option value="">Any budget</option>{[8000,10000,15000,20000].map(x => <option key={x} value={x}>Up to {money(x)}</option>)}</select></span><ChevronDown className="field-chevron"/></label>
    <button className="button primary search-button"><Search size={19}/> Search</button>
  </form>;
}
export function SectionHead({ eyebrow, title, children }) {
  return <div className="section-head"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2></div>{children}</div>;
}
export function Empty({ title = 'Nothing here yet', children }) {
  return <div className="empty"><h3>{title}</h3><p>{children}</p><Link className="button primary" to="/explore">Explore properties</Link></div>;
}
export function Footer() {
  const { role } = useStore();
  return <footer><div className="container footer-inner"><div><Brand/><p>Find a place that feels like home.</p></div><div className="footer-links"><Link to="/explore">Explore</Link><Link to="/roommates">Roommates</Link>{role === 'owner' && <Link to="/owner">For owners</Link>}<Link to={role === 'owner' ? '/owner' : '/dashboard'}>Dashboard</Link></div></div><div className="container copyright">© 2026 StayFinder. Made for students.</div></footer>;
}
export function AccountType() {
  const { role, setRole } = useStore();
  const navigate = useNavigate();
  return <label className="field-label">Account type<select value={role} onChange={e => {
    const next = e.target.value; setRole(next); navigate(next === 'owner' ? '/owner' : '/dashboard');
  }}><option value="student">Student</option><option value="owner">Property owner</option></select></label>;
}
export function Verified() { return <span className="verified"><BadgeCheck size={16}/> Verified listing</span>; }
