import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Calculator, MessageCircle, Send, BarChart3 } from 'lucide-react';
import { useStore } from './store';
import { money } from './data';
import { knownNumber } from './services/propertyFacts';
import { calculateRent, localDate, slotTaken } from './services/studentTools';

export function Availability({property}) {
  const known = knownNumber(property.availableRooms);
  return <span className={'availability-badge ' + (known && Number(property.availableRooms) > 0 ? 'available' : '')}>
    {known ? Number(property.availableRooms) + ' rooms available' : 'Availability not provided'}
  </span>;
}

export function RentCalculator({property}) {
  const [values, setValues] = useState({
    rent:property.price ?? '', deposit:property.deposit ?? '', food:'',
    electricity:property.electricity ?? '', other:property.maintenance ?? ''
  });
  const totals = calculateRent(values);
  return <section className="form-panel tools-panel">
    <h2><Calculator size={21}/> Rent calculator</h2>
    <p className="muted">Adjust the estimates to plan your monthly and move-in costs.</p>
    <div className="form-grid">{[['rent','Monthly rent'],['deposit','Security deposit · one-time'],['food','Monthly food'],['electricity','Monthly electricity'],['other','Other monthly costs']].map(([key,label]) =>
      <label className="field-label" key={key}>{label} (₹)<input type="number" min="0" value={values[key]} placeholder="Enter amount" onChange={e => setValues(old => ({...old,[key]:e.target.value}))}/></label>
    )}</div>
    <div className="tool-totals"><span>Estimated monthly <b>{money(totals.monthly)}</b></span><span>First month + deposit <b>{money(totals.upfront)}</b></span></div>
    <small className="muted">Blank costs are treated as zero in this estimate.</small>
  </section>;
}

export function VisitBooking({property}) {
  const {bookings, setBookings, profile, setNotice} = useStore();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState(profile.name || '');
  const [error, setError] = useState('');
  function submit(e) {
    e.preventDefault();
    if (new Date(date + 'T' + time) <= new Date()) { setError('Choose a future visit time.'); return; }
    if (slotTaken(bookings, property.id, date, time)) { setError('This time is already requested. Choose another time.'); return; }
    setBookings(old => [{id:Date.now(),propertyId:property.id,name:name.trim(),date,time,status:'Pending'}, ...old]);
    setError(''); setDate(''); setTime(''); setNotice('Visit request saved');
  }
  return <section className="form-panel tools-panel">
    <h2><CalendarDays size={21}/> Book a visit</h2>
    <form onSubmit={submit}><div className="form-grid">
      <label className="field-label">Your name<input required value={name} onChange={e => setName(e.target.value)}/></label>
      <label className="field-label">Visit date<input type="date" required min={localDate()} value={date} onChange={e => setDate(e.target.value)}/></label>
      <label className="field-label">Visit time<input type="time" required value={time} onChange={e => setTime(e.target.value)}/></label>
    </div>{error && <p className="form-error" role="alert">{error}</p>}
    <button className="button primary">Request visit</button></form>
  </section>;
}

export function PropertyChat({property}) {
  const {messages, setMessages, profile, role, ownerProfile} = useStore();
  const [draft, setDraft] = useState('');
  const thread = messages.filter(m => m.propertyId === property.id);
  function send(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setMessages(old => [...old,{id:Date.now(),propertyId:property.id,side:role === 'owner' ? 'owner' : 'student',
      name:role === 'owner' ? ownerProfile.name || 'Owner' : profile.name || 'Student',text:draft.trim()}]);
    setDraft('');
  }
  return <section className="form-panel tools-panel"><h2><MessageCircle size={21}/> Property chat</h2>
    <div className="chat-thread">{thread.length ? thread.map(m => <div className={'chat-bubble ' + (m.side === role ? 'mine' : '')} key={m.id}>
      <small>{m.name} · {m.side}</small><p>{m.text}</p>
    </div>) : <p className="muted">Start a conversation about this property.</p>}</div>
    <form className="nearby-search" onSubmit={send}><input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Write a message" aria-label="Message" required/>
      <button className="button primary" aria-label="Send message"><Send size={17}/> Send</button></form>
  </section>;
}

export function VisitList({owner = false}) {
  const {bookings, setBookings, properties} = useStore();
  return <div className="stack">{bookings.length ? bookings.map(b => <div className="list-item" key={b.id}>
    <div className="list-grow"><b>{properties.find(p => p.id === b.propertyId)?.name || 'Removed property'}</b>
      <p>{b.name} · {b.date} at {b.time} · {b.status}</p></div>
    {owner && b.status === 'Pending' && ['Confirmed','Declined'].map(status => <button className="button secondary" key={status} onClick={() => setBookings(old => old.map(x => x.id === b.id ? {...x,status} : x))}>{status === 'Confirmed' ? 'Confirm' : 'Decline'}</button>)}
    {!owner && ['Pending','Confirmed'].includes(b.status) && <button className="button secondary" onClick={() => setBookings(old => old.map(x => x.id === b.id ? {...x,status:'Cancelled'} : x))}>Cancel</button>}
  </div>) : <p className="muted">No visit requests yet.</p>}</div>;
}

export function ChatList() {
  const {messages, properties} = useStore();
  const ids = [...new Set(messages.map(m => m.propertyId))];
  return <div className="stack">{ids.length ? ids.map(id => <div className="list-item" key={id}>
    <div className="list-grow"><b>{properties.find(p => p.id === id)?.name || 'Removed property'}</b><p>{messages.filter(m => m.propertyId === id).at(-1)?.text}</p></div>
    <Link className="button secondary" to={'/property/' + encodeURIComponent(id) + '#property-chat'}>Open chat</Link>
  </div>) : <p className="muted">No conversations yet.</p>}</div>;
}

export function OwnerAnalytics() {
  const {properties, activity, bookings, enquiries} = useStore();
  const stats = [['Views',activity.filter(a => a.type === 'view').length],['Saves',activity.filter(a => a.type === 'save').length],
    ['Enquiries',enquiries.length],['Visit requests',bookings.length]];
  return <section className="tools-panel"><h2><BarChart3 size={21}/> Listing analytics</h2>
    <p className="muted">Activity recorded on this device.</p>
    <div className="overview-stats">{stats.map(([label,value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div>
    <div className="stack">{properties.map(p => <div className="list-item" key={p.id}><div><b>{p.name}</b>
      <p>{activity.filter(a => a.propertyId === p.id && a.type === 'view').length} views · {activity.filter(a => a.propertyId === p.id && a.type === 'save').length} saves</p></div></div>)}</div>
  </section>;
}
