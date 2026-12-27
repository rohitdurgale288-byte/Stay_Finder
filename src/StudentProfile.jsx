import React, { useRef, useState } from 'react';
import { Camera, User, Save } from 'lucide-react';
import { useStore } from './store';

export function ProfileAvatar({ profile, size = 'normal' }) {
  return <span className={'profile-avatar ' + size}>
    {profile.picture ? <img src={profile.picture} alt="Profile"/> : profile.name ? profile.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() : <User size={22}/>}
  </span>;
}
export function profileCompletion(profile) {
  const fields = ['name', 'email', 'phone', 'college', 'budget', 'picture'];
  return Math.round(fields.filter(key => String(profile[key] || '').trim()).length / fields.length * 100);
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
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
export default function StudentProfile({ owner = false }) {
  const store = useStore();
  const profile = owner ? store.ownerProfile : store.profile;
  const setProfile = owner ? store.setOwnerProfile : store.setProfile;
  const { setNotice } = store;
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const change = (key, value) => setDraft(old => ({ ...old, [key]: value }));
  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      setError('Choose an image smaller than 5 MB.');
      e.target.value = '';
      return;
    }
    try { const picture = await readPicture(file); change('picture', picture); setError(''); }
    catch { setError('This image could not be opened. Try another file.'); }
    e.target.value = '';
  }
  function save(e) {
    e.preventDefault();
    setProfile({ ...draft, name: draft.name.trim(), email: (draft.email || '').trim(), phone: (draft.phone || '').trim(), college: (draft.college || '').trim() });
    setNotice('Profile updated');
  }
  return <form className="form-panel profile-form" onSubmit={save}>
    <div className="profile-upload"><ProfileAvatar profile={draft} size="large"/><div>
      <button type="button" className="button secondary" onClick={() => inputRef.current?.click()}><Camera size={17}/> Upload photo</button>
      <input ref={inputRef} type="file" accept="image/*" className="visually-hidden" onChange={upload}/>
      {draft.picture && <button type="button" className="plain-link remove-photo" onClick={() => change('picture', '')}>Remove photo</button>}
      <p>Image up to 5 MB</p>
    </div></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="form-grid">
      <label className="field-label">Full name<input required value={draft.name || ''} onChange={e => change('name', e.target.value)}/></label>
      <label className="field-label">Email address<input type="email" value={draft.email || ''} onChange={e => change('email', e.target.value)}/></label>
      <label className="field-label">Phone number<input type="tel" value={draft.phone || ''} onChange={e => change('phone', e.target.value)}/></label>
      {owner ? <label className="field-label">Property ownership details<textarea value={draft.ownership || ''} onChange={e => change('ownership', e.target.value)} placeholder="Describe the properties you manage"/></label> : <>
        <label className="field-label">College name<input value={draft.college || ''} onChange={e => change('college', e.target.value)}/></label>
        <label className="field-label">Monthly budget (₹)<input type="number" min="0" value={draft.budget || ''} onChange={e => change('budget', e.target.value)}/></label>
      </>}
    </div>
    <button className="button primary"><Save size={16}/> Save profile</button>
  </form>;
}
