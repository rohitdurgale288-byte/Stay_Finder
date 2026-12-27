import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, MapPin, Star, Columns3, MessageCircle, GraduationCap, X } from 'lucide-react';
import { useStore } from './store';
import { Amenity, Empty, Verified } from './components';
import { money } from './data';
import { coordinates } from './services/propertyFacts';
import NearbySuggestions from './NearbySuggestions';
import { Availability, RentCalculator, VisitBooking, PropertyChat } from './StudentTools';

export default function Property() {
  const { id } = useParams();
  const { properties, saved, toggleSaved, compare, toggleCompare, viewed, setEnquiries, setNotice, profile, role } = useStore();
  const p = properties.find(x => x.id === id);
  const [photo, setPhoto] = useState(0);
  const [contact, setContact] = useState(false);
  useEffect(() => { if (p) viewed(id); setPhoto(0); }, [id]);
  useEffect(() => {
    if (window.location.hash !== '#property-chat') return;
    const frame = requestAnimationFrame(() => document.getElementById('property-chat')?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [id]);
  if (!p) return <main className="container page"><Empty title="Property not found">This listing may have been removed.</Empty></main>;
  const photos = [p.image, ...['/images/hero.jpg','/images/room-2.jpg','/images/room-6.jpg'].filter(x => x !== p.image)];
  function send(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setEnquiries(old => [{ id: Date.now(), propertyId:p.id, property: p.name, name: form.get('name'), message: form.get('message') }, ...old]);
    setContact(false); setNotice('Enquiry saved to the owner dashboard');
  }
  return <main className="container page">
    <Link className="back-link" to="/explore"><ArrowLeft size={17}/> Back to properties</Link>
    <div className="detail-heading"><div><div className="eyebrow">{p.type} · {p.sharing} sharing</div><h1>{p.name}</h1><div className="location"><MapPin size={17}/>{p.area}, {p.city}</div></div>{p.verified && <Verified/>}</div>
    <div className="gallery"><img className="gallery-main" src={photos[photo]} alt={p.name}/><div className="gallery-thumbs">{photos.map((src,i) => <button key={src} className={photo === i ? 'active' : ''} onClick={() => setPhoto(i)} aria-label={'View photo ' + (i+1)}><img src={src} alt=""/></button>)}</div></div>
    <div className="detail-layout"><div className="detail-sections">
      <section><h2>About this stay</h2><p>A student accommodation in {p.area}, {p.city}, with {p.sharing.toLowerCase()} sharing rooms and convenient access to {p.college}.</p></section>
      <section><h2>Room details</h2><div className="detail-facts"><span>Room type <b>{p.sharing} sharing</b></span><span>Furnishing <b>{p.furnished ? 'Furnished' : 'Unfurnished'}</b></span><span>Security deposit <b>{money(p.deposit)}</b></span></div><Availability property={p}/></section>
      <section><h2>Amenities</h2><div className="amenities large">{p.amenities.map(a => <Amenity key={a} name={a}/>)}</div></section>
      <section><h2>Nearby college</h2><div className="college-line"><GraduationCap size={22}/><b>{p.college}</b><span>{p.distance} km away</span></div></section>
      <section><h2>Reviews & ratings</h2><div className="rating"><Star size={18} fill="currentColor"/> {p.rating || 'New'} · {p.reviews} reviews</div><p>Student ratings for this listing.</p></section>
    </div><aside className="contact-panel"><div className="price">{money(p.price)}<span> / month</span></div><p>Listed by <b>{p.owner}</b></p>
      <button className="button primary full" onClick={() => setContact(true)}><MessageCircle size={18}/> Contact owner</button>
      <a className="button secondary full" href="#property-chat"><MessageCircle size={18}/> Open chat</a>
      <button className="button secondary full" onClick={() => toggleSaved(id)}><Heart size={18} fill={saved.includes(id) ? 'currentColor' : 'none'}/>{saved.includes(id) ? 'Saved' : 'Save property'}</button>
      <button className="button secondary full" onClick={() => toggleCompare(id)}><Columns3 size={18}/>{compare.includes(id) ? 'Remove from compare' : 'Add to compare'}</button>
      {coordinates(p) && <Link className="button secondary full" to={'/map?property=' + encodeURIComponent(id)}><MapPin size={18}/> View on map</Link>}
      {compare.length > 0 && <Link className="plain-link" to="/compare">View comparison →</Link>}
    </aside></div>
    <RentCalculator key={'rent-' + p.id} property={p}/>
    {role !== 'owner' && <VisitBooking key={'visit-' + p.id} property={p}/>}
    <div id="property-chat"><PropertyChat key={'chat-' + p.id} property={p}/></div>
    {coordinates(p) && <NearbySuggestions key={p.id} position={coordinates(p)}/>}
    {!coordinates(p) && <div className="inline-recommend"><MapPin size={18}/><span>Nearby suggestions are available once the owner adds the property’s location.</span></div>}
    {contact && <div className="modal-backdrop" onClick={() => setContact(false)}><div className="modal" role="dialog" aria-modal="true" aria-label="Contact owner" onClick={e => e.stopPropagation()}>
      <button className="modal-close" onClick={() => setContact(false)} aria-label="Close"><X size={20}/></button><h2>Contact {p.owner}</h2><p>Send an enquiry about {p.name}.</p>
      <form onSubmit={send}><label className="field-label">Your name<input name="name" required defaultValue={profile.name || ''} placeholder="Student name"/></label><label className="field-label">Message<textarea name="message" required defaultValue="I’m interested in this property. Is it available?"/></label><button className="button primary full">Send enquiry</button></form>
    </div></div>}
  </main>;
}
