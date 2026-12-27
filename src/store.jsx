import React, { createContext, useContext, useEffect, useState } from 'react';
import { initialProperties } from './data';
import { toggleSelection } from './services/comparisonSelection';
import { useSharedCollection } from './services/sharedCollection';

const Store = createContext(null);
function useStored(key, fallback, sync = true) {
  const [value, setValue] = useState(() => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch { return fallback; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable or full. */ }
  }, [key, value]);
  useEffect(() => {
    if (!sync) return;
    const update = event => {
      if (event.key !== key || !event.newValue) return;
      try { setValue(JSON.parse(event.newValue)); } catch { /* Ignore incomplete stored values. */ }
    };
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, [key, sync]);
  return [value, setValue];
}
export function StoreProvider({ children }) {
  const [role, setRole] = useStored('sf-account-type', 'student', false);
  const [properties, setProperties, propertyStatus] = useSharedCollection('properties', initialProperties);
  const [saved, setSaved] = useStored('sf-saved', []);
  const [recent, setRecent] = useStored('sf-recent', []);
  const [compare, setCompare] = useStored('sf-compare', []);
  const [history, setHistory] = useStored('sf-history', []);
  const [profile, setProfile] = useStored('sf-profile', { name: '', college: '', budget: '' });
  const [ownerProfile, setOwnerProfile] = useStored('sf-owner-profile', { name: '', email: '', phone: '', ownership: '' });
  const [enquiries, setEnquiries, enquiryStatus] = useSharedCollection('enquiries', []);
  const [bookings, setBookings, bookingStatus] = useSharedCollection('bookings', []);
  const [messages, setMessages, messageStatus] = useSharedCollection('messages', []);
  const [activity, setActivity, activityStatus] = useSharedCollection('activity', []);
  const statuses = [propertyStatus,enquiryStatus,bookingStatus,messageStatus,activityStatus];
  const offline = statuses.find(status => status.startsWith('offline:'));
  const sharedStatus = offline ? 'offline' : statuses.includes('loading') ? 'loading' : 'ready';
  const [connections, setConnections] = useStored('sf-connections', []);
  const [roommatePreferences, setRoommatePreferences] = useStored('sf-roommate-preferences', {});
  const [notice, setNotice] = useState('');
  function recordActivity(propertyId, type) {
    setActivity(old => [...old, {id:Date.now() + '-' + Math.random().toString(36).slice(2), propertyId, type, date:Date.now()}]);
  }
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3200); return () => clearTimeout(timer); }, [notice]);
  function toggleSaved(id) {
    setSaved(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
    if (!saved.includes(id)) recordActivity(id, 'save');
    setNotice(saved.includes(id) ? 'Removed from saved properties' : 'Property saved');
  }
  function toggleCompare(id) {
    if (compare.includes(id)) setCompare(old => toggleSelection(old,id));
    else if (compare.length < 3) { setCompare(old => toggleSelection(old,id)); setNotice('Added to comparison'); }
    else setNotice('Compare up to 3 properties at a time');
  }
  function viewed(id) { setRecent(old => [id, ...old.filter(x => x !== id)].slice(0, 12)); recordActivity(id, 'view'); }
  if (sharedStatus !== 'ready') return <main className="container page" role="status">
    <h1>{sharedStatus === 'loading' ? 'Loading StayFinder' : 'Shared service unavailable'}</h1>
    <p>{sharedStatus === 'loading' ? 'Connecting to the database…' : 'The app will retry automatically. ' + offline}</p>
  </main>;
  return <Store.Provider value={{ role, setRole, sharedStatus, properties, setProperties, saved, toggleSaved, recent, viewed, compare, toggleCompare, setCompare, history, setHistory, profile, setProfile, ownerProfile, setOwnerProfile, enquiries, setEnquiries, bookings, setBookings, messages, setMessages, activity, connections, setConnections, roommatePreferences, setRoommatePreferences, notice, setNotice }}>{children}</Store.Provider>;
}
export const useStore = () => useContext(Store);
