import React, { useState } from 'react';
import { useStore } from './store';
import { Save } from 'lucide-react';

const options = {
  sharing:['Single','Double','Triple'], food:['Vegetarian','Non vegetarian','Any'],
  sleep:['Early bird','Night owl','Flexible'], study:['Quiet study','Group study','Flexible'],
  cleanliness:['Daily cleaning','Weekly cleaning','Flexible'], smokeFree:['Smoke free required','No preference']
};
const labels = {sharing:'Room sharing',food:'Food preference',sleep:'Sleeping schedule',study:'Study habits',cleanliness:'Cleanliness',smokeFree:'Smoking preference'};
export default function RoommatePreferences() {
  const { roommatePreferences, setRoommatePreferences, setNotice } = useStore();
  const [draft, setDraft] = useState(roommatePreferences);
  const [error, setError] = useState('');
  const change = (key,value) => setDraft(old => ({...old,[key]:value}));
  function save(e) {
    e.preventDefault();
    if (draft.minBudget && draft.maxBudget && Number(draft.minBudget) > Number(draft.maxBudget)) {
      setError('Maximum budget must be at least the minimum budget.'); return;
    }
    setRoommatePreferences(draft); setError(''); setNotice('Roommate preferences saved locally');
  }
  return <form className="form-panel" onSubmit={save}>
    <div className="form-grid">
      {[['location','Preferred location'],['college','College'],['name','Profile name']].map(([key,label]) => <label className="field-label" key={key}>{label}<input value={draft[key] || ''} onChange={e => change(key,e.target.value)}/></label>)}
      {[['minBudget','Minimum monthly budget (₹)'],['maxBudget','Maximum monthly budget (₹)']].map(([key,label]) => <label className="field-label" key={key}>{label}<input type="number" min="0" value={draft[key] || ''} onChange={e => change(key,e.target.value)}/></label>)}
      <label className="field-label">Preferred distance to college (km)<input type="number" min="0" step="0.1" value={draft.collegeDistanceKm || ''} onChange={e => change('collegeDistanceKm',e.target.value)}/></label>
      {Object.entries(options).map(([key,values]) => <label className="field-label" key={key}>{labels[key]}<select value={draft[key] || ''} onChange={e => change(key,e.target.value)}><option value="">Choose preference</option>{values.map(v => <option key={v}>{v}</option>)}</select></label>)}
      <label className="field-label">Short introduction<textarea value={draft.intro || ''} onChange={e => change('intro',e.target.value)} maxLength={500}/></label>
    </div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button primary"><Save size={16}/> Save preferences</button>
  </form>;
}
