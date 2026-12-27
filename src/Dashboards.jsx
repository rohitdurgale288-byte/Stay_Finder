import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, Clock, Columns3, User, Building2, Plus, Pencil, Trash2, MessageCircle, X, LayoutDashboard, Sparkles, ArrowRight, GraduationCap, CalendarDays, BarChart3 } from 'lucide-react';
import { useStore } from './store';
import { Empty, PropertyCard, AccountType } from './components';
import { money } from './data';
import StudentProfile, { ProfileAvatar, profileCompletion } from './StudentProfile';
import { facilities, roomTypes } from './services/propertyFacts';
import AddressLookup from './AddressLookup';
import { VisitList, ChatList, OwnerAnalytics, Availability } from './StudentTools';

export function Dashboard() {
  const { properties, saved, recent, history, setCompare, profile, connections, enquiries, toggleCompare, compare } = useStore();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'overview';
  const tabs = [[LayoutDashboard,'overview','Overview'],[Heart,'saved','Saved properties'],[Clock,'recent','Recently viewed'],[Columns3,'history','Comparisons'],[CalendarDays,'visits','My visits'],[MessageCircle,'chat','Messages'],[MessageCircle,'connections','Connections'],[User,'profile','My profile']];
  const ids = tab === 'recent' ? recent : saved;
  const items = ids.map(id => properties.find(p => p.id === id)).filter(Boolean);
  const recentItems = recent.map(id => properties.find(p => p.id === id)).filter(Boolean);
  const recommendations = properties.filter(p => !profile.budget || p.price <= Number(profile.budget))
    .sort((a,b) => Number(b.college.toLowerCase() === (profile.college || '').toLowerCase()) - Number(a.college.toLowerCase() === (profile.college || '').toLowerCase()) || b.rating - a.rating || a.distance - b.distance).slice(0,3);
  const completion = profileCompletion(profile);
  function compareSaved() {
    const selection = items.filter(p => compare.includes(p.id)).map(p => p.id);
    setCompare(selection);
  }
  return <main className="container page">
    <div className="page-heading"><div className="eyebrow">STUDENT SPACE</div><h1>Student dashboard</h1><p>Your saved stays, activity and preferences in one place.</p></div>
    <div className="dashboard-layout"><aside className="side-tabs">{tabs.map(([Icon,key,label]) => <button className={tab === key ? 'active' : ''} key={key} onClick={() => setParams({tab:key})}><Icon size={18}/>{label}</button>)}</aside>
      <div>{tab !== 'overview' && <h2 className="subheading">{tabs.find(t => t[1] === tab)?.[2] || 'Saved properties'}</h2>}
        {tab === 'overview' && <div className="student-overview">
          <div className="welcome-panel"><div className="welcome-person"><ProfileAvatar profile={profile} size="large"/><div><div className="welcome-label">YOUR STUDENT SPACE</div><h2>Welcome{profile.name ? ', ' + profile.name.split(' ')[0] : ' to StayFinder'}</h2><p>{profile.college || 'Add your college to personalize your dashboard.'}</p></div></div>
            <button className="button secondary" onClick={() => setParams({tab:'profile'})}><User size={16}/> Edit profile</button>
          </div>
          <div className="overview-stats">
            <div className="stat-card"><span><User size={18}/> Profile completion</span><b>{completion}%</b><div className="progress-track"><i style={{width:completion + '%'}}/></div></div>
            <button className="stat-card" onClick={() => setParams({tab:'saved'})}><span><Heart size={18}/> Saved properties</span><b>{saved.filter(id => properties.some(p => p.id === id)).length}</b></button>
            <div className="stat-card"><span><MessageCircle size={18}/> Property enquiries</span><b>{enquiries.length}</b></div>
          </div>
          <div className="overview-section"><div className="overview-title"><h3><Clock size={19}/> Recently viewed</h3><button className="plain-link" onClick={() => setParams({tab:'recent'})}>View all <ArrowRight size={15}/></button></div>
            {recentItems.length ? <div className="property-grid overview-grid">{recentItems.slice(0,3).map(p => <PropertyCard key={p.id} property={p}/>)}</div> : <div className="inline-empty">Your recently viewed properties will appear here. <Link className="plain-link" to="/explore">Explore stays <ArrowRight size={15}/></Link></div>}
          </div>
          <div className="overview-section"><div className="overview-title"><h3><Sparkles size={19}/> Recommended for you</h3><Link className="plain-link" to="/recommendations">Customize <ArrowRight size={15}/></Link></div>
            {profile.college && <p className="muted recommendation-note"><GraduationCap size={16}/> Prioritizing stays near {profile.college}</p>}
            {recommendations.length ? <div className="property-grid overview-grid">{recommendations.map(p => <PropertyCard key={p.id} property={p}/>)}</div> : <div className="inline-empty">No stays fit your current budget. Update your profile to see more options.</div>}
          </div>
        </div>}
        {(tab === 'saved' || tab === 'recent') && (items.length ? <>
          {tab === 'saved' && <div className="saved-actions"><span className="muted">Use Compare on a card to select up to three stays.</span><Link className="button primary" to="/compare" onClick={compareSaved}><Columns3 size={16}/> Compare selected</Link></div>}
          <div className="property-grid explore-grid">{items.map(p => <PropertyCard key={p.id} property={p}/>)}</div>
        </> : <Empty title={tab === 'saved' ? 'No saved properties yet' : 'No recently viewed properties'}>Explore stays to build your shortlist.</Empty>)}
        {tab === 'history' && (history.length ? <div className="stack">{history.map((h,i) => <div className="list-item" key={i}><div><b>{h.ids.map(id => properties.find(p => p.id === id)?.name).filter(Boolean).join(' vs ')}</b><p>{h.date}</p></div><Link className="button secondary" to="/compare" onClick={() => setCompare(h.ids.filter(id => properties.some(p => p.id === id)))}>Open</Link></div>)}</div> : <Empty title="No saved comparisons">Compare properties and save a comparison to see it here.</Empty>)}
        {tab === 'connections' && (connections.length ? <div className="stack">{connections.map((c,i) => <div className="list-item" key={i}><div><b>{c.name}</b><p>{c.message}</p></div></div>)}</div> : <Empty title="No connection requests">Requests from Roommate Finder will appear here.</Empty>)}
        {tab === 'profile' && <><div className="form-panel"><AccountType/></div><StudentProfile/></>}
        {tab === 'visits' && <VisitList/>}
        {tab === 'chat' && <ChatList/>}
      </div>
    </div>
  </main>;
}

const blank = { name:'', area:'', city:'', college:'', price:'', deposit:'', distance:'', maintenance:'', electricity:'', availableRooms:'', latitude:'', longitude:'', type:'PG', sharing:'Double', furnished:true, amenities:['Wi-Fi'], owner:'', image:'/images/room-1.jpg' };
export function OwnerDashboard() {
  const { properties, setProperties, enquiries, setNotice, ownerProfile } = useStore();
  const [tab, setTab] = useState('listings');
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const change = (key, value) => setForm(old => ({...old,[key]:value}));
  function save(e) {
    e.preventDefault();
    if (!roomTypes(form).length) { setNotice('Select at least one available room type'); return; }
    if ((form.latitude === '' || form.latitude == null) !== (form.longitude === '' || form.longitude == null)) {
      setNotice('Enter both latitude and longitude, or leave both empty'); return;
    }
    const record = {...form, id: form.id || 'owner-' + Date.now(), price:Number(form.price), deposit:Number(form.deposit), distance:Number(form.distance), rating:form.rating || 0, reviews:form.reviews || 0, verified:form.verified || false};
    setProperties(old => form.id ? old.map(p => p.id === form.id ? record : p) : [record,...old]);
    setNotice(form.id ? 'Listing updated' : 'Property added'); setForm(null); setTab('listings');
  }
  function remove() {
    setProperties(old => old.filter(p => p.id !== deleting)); setDeleting(null); setNotice('Listing deleted');
  }
  return <main className="container page"><div className="page-heading"><div className="eyebrow">OWNER SPACE</div><h1>Owner dashboard</h1><p>{ownerProfile.name ? 'Welcome, ' + ownerProfile.name + '. Manage your listings and enquiries.' : 'Manage property listings and student enquiries.'}</p></div>
    <div className="dashboard-layout"><aside className="side-tabs">
      {[[Building2,'listings','Manage listings'],[Plus,'add','Add property'],[CalendarDays,'visits','Visit requests'],[MessageCircle,'chat','Messages'],[MessageCircle,'enquiries','Enquiries'],[BarChart3,'analytics','Analytics'],[User,'profile','Owner profile']].map(([Icon,key,label]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => {setTab(key); setForm(key === 'add' ? {...blank, owner:ownerProfile.name || ''} : null);}}><Icon size={18}/>{label}</button>)}
    </aside><div>
      {tab === 'profile' && !form && <><h2 className="subheading">Owner profile</h2><div className="form-panel"><AccountType/></div><StudentProfile owner/></>}
      {form && <><h2 className="subheading">{form.id ? 'Edit property' : 'Add a property'}</h2><form className="form-panel" onSubmit={save}>
        <div className="form-grid">{[['name','Property name'],['owner','Owner name'],['area','Locality'],['city','City'],['college','Nearby college']].map(([k,label]) => <label className="field-label" key={k}>{label}<input required value={form[k]} onChange={e => change(k,e.target.value)}/></label>)}
          {[['price','Monthly rent (₹)'],['deposit','Security deposit (₹)'],['distance','College distance (km)']].map(([k,label]) => <label className="field-label" key={k}>{label}<input type="number" min="0" step={k === 'distance' ? '0.1' : '1'} required value={form[k]} onChange={e => change(k,e.target.value)}/></label>)}
          <label className="field-label">Property type<select value={form.type} onChange={e => change('type',e.target.value)}>{['PG','Hostel','Flat'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="field-label">Sharing<select value={form.sharing} onChange={e => change('sharing',e.target.value)}>{['Single','Double','Triple'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="field-label">Furnishing<select value={form.furnished ? 'yes' : 'no'} onChange={e => change('furnished',e.target.value === 'yes')}><option value="yes">Furnished</option><option value="no">Unfurnished</option></select></label>
          <label className="field-label">Property photo<select value={form.image} onChange={e => change('image',e.target.value)}>{Array.from({length:6},(_,i) => <option key={i} value={'/images/room-' + (i+1) + '.jpg'}>Interior {i+1}</option>)}</select></label>
          {[['maintenance','Monthly maintenance (₹)'],['electricity','Monthly electricity (₹)'],['availableRooms','Available rooms']].map(([k,label]) => <label className="field-label" key={k}>{label}<input type="number" min="0" value={form[k] ?? ''} onChange={e => change(k,e.target.value)} placeholder="Not provided"/></label>)}
          <label className="field-label">Latitude<input type="number" min="-90" max="90" step="any" value={form.latitude ?? ''} onChange={e => change('latitude',e.target.value)} placeholder="Actual property latitude"/></label>
          <label className="field-label">Longitude<input type="number" min="-180" max="180" step="any" value={form.longitude ?? ''} onChange={e => change('longitude',e.target.value)} placeholder="Actual property longitude"/></label>
        </div>
        <AddressLookup key={form.id || 'new'} initial={form.address || ''} onSelect={place => {
          setForm(old => ({...old, address:place.address, latitude:place.position.lat, longitude:place.position.lng}));
        }}/>
        <div className="filter-group"><b>Available room types</b><div className="amenity-choices">{['Single','Double','Triple'].map(type => <label className="check-label" key={type}>
          <input type="checkbox" checked={roomTypes(form).includes(type)} onChange={() => {
            const current = roomTypes(form);
            change('roomTypes', current.includes(type) ? current.filter(t => t !== type) : [...current,type]);
          }}/>{type}
        </label>)}</div></div>
        <div className="filter-group"><b>Amenities</b><div className="amenity-choices">{[...facilities,'Kitchen'].map(a => <label className="check-label" key={a}><input type="checkbox" checked={form.amenities.includes(a)} onChange={() => change('amenities',form.amenities.includes(a) ? form.amenities.filter(x => x !== a) : [...form.amenities,a])}/>{a}</label>)}</div></div>
        <div className="action-row"><button className="button primary">Save property</button><button type="button" className="button secondary" onClick={() => {setForm(null);setTab('listings');}}>Cancel</button></div>
      </form></>}
      {tab === 'listings' && !form && <><div className="filter-heading"><h2>Property listings</h2><button className="button primary" onClick={() => {setTab('add');setForm({...blank, owner:ownerProfile.name || ''});}}><Plus size={17}/> Add property</button></div>
        <div className="stack">{properties.map(p => <div className="list-item" key={p.id}><img src={p.image} alt=""/><div className="list-grow"><b>{p.name}</b><p>{p.area}, {p.city} · {money(p.price)}/mo</p><Availability property={p}/></div>
          <button className="icon-button" aria-label="Edit property" onClick={() => setForm({...p})}><Pencil size={17}/></button><button className="icon-button" aria-label="Delete property" onClick={() => setDeleting(p.id)}><Trash2 size={17}/></button>
        </div>)}</div>{!properties.length && <Empty title="No listings">Add a property to get started.</Empty>}</>}
      {tab === 'enquiries' && <><h2 className="subheading">Student enquiries</h2>{enquiries.length ? <div className="stack">{enquiries.map(e => <div className="list-item" key={e.id}><div><b>{e.property}</b><p>From {e.name}</p><p>{e.message}</p></div></div>)}</div> : <Empty title="No enquiries yet">Enquiries sent from property details will appear here.</Empty>}</>}
      {tab === 'visits' && <><h2 className="subheading">Visit requests</h2><VisitList owner/></>}
      {tab === 'chat' && <><h2 className="subheading">Messages</h2><ChatList/></>}
      {tab === 'analytics' && <OwnerAnalytics/>}
    </div></div>
    {deleting && <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={() => setDeleting(null)} aria-label="Close"><X size={20}/></button><h2>Delete this listing?</h2><p>This removes the property from your local listings.</p><div className="action-row"><button className="button secondary" onClick={() => setDeleting(null)}>Cancel</button><button className="button danger" onClick={remove}>Delete</button></div></div></div>}
  </main>;
}
