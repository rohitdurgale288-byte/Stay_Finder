import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useStore } from './store';
import { PropertyCard, Empty } from './components';
import RoommatePreferences from './RoommatePreferences';
import { matchProperties } from './services/studentTools';
import { browserDemo } from './services/sharedCollection';

export function Roommates() {
  return <main className="container page"><div className="page-heading"><div className="eyebrow">STUDENT COMMUNITY</div><h1>Roommate finder</h1><p>Prepare your sharing and lifestyle preferences.</p></div>
    <div className="inline-recommend"><p>Student matching and connection requests require an authenticated student account. Account access is not available in this local version. Preferences below stay on this device.</p></div>
    <section className="recommend-results"><h2 className="subheading">Roommate preferences</h2><RoommatePreferences/></section>
  </main>;
}
export function Recommendations() {
  const { properties, profile } = useStore();
  const [budget, setBudget] = useState(profile.budget || '10000');
  const [location, setLocation] = useState('');
  const [college, setCollege] = useState(profile.college || '');
  const [criteria, setCriteria] = useState(null);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [useAi, setUseAi] = useState(false);
  const [aiIds, setAiIds] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (!browserDemo) fetch('/api/property-matches').then(r => r.json()).then(data => setAiAvailable(Boolean(data.configured))).catch(() => {}); }, []);
  const localMatches = criteria ? matchProperties(properties, criteria) : [];
  const matches = aiIds ? aiIds.map(id => ({property:properties.find(p => p.id === id), reasons:['AI recommendation']})).filter(m => m.property) : localMatches;
  async function submit(e) {
    e.preventDefault();
    const next = {budget,location:location.trim(),college:college.trim()};
    setCriteria(next); setAiIds(null); setError('');
    if (!useAi || !aiAvailable) return;
    setBusy(true);
    try {
      const response = await fetch('/api/property-matches', {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question:'Recommend stays within this budget and near the preferred location and college: ' + JSON.stringify(next),
          properties:properties.map(({id,name,type,city,area,college,price,distance,amenities,rating}) => ({id,name,type,city,area,college,price,distance,amenities,rating}))})});
      if (!response.ok) throw new Error();
      const data = await response.json(); setAiIds(data.ids.filter(id => properties.some(p => p.id === id && Number(p.price) <= Number(next.budget))));
    } catch { setError('AI matching is unavailable. Showing local matches.'); }
    finally { setBusy(false); }
  }
  return <main className="container page"><div className="page-heading"><div className="eyebrow"><Sparkles size={15}/> PERSONALIZED PICKS</div><h1>Property recommendations</h1><p>Tell us what matters to you for a tailored shortlist.</p></div>
    <form className="form-panel" onSubmit={submit}>
      <div className="form-grid"><label className="field-label">Monthly budget (₹)<input type="number" min="1" required value={budget} onChange={e => setBudget(e.target.value)}/></label>
        <label className="field-label">Preferred location<input value={location} onChange={e => setLocation(e.target.value)} placeholder="City or locality"/></label>
        <label className="field-label">College<input value={college} onChange={e => setCollege(e.target.value)} placeholder="College name"/></label></div>
      {aiAvailable && <label className="check-label"><input type="checkbox" checked={useAi} onChange={e => setUseAi(e.target.checked)}/> Use AI provider (may incur charges)</label>}
      <button className="button primary" disabled={busy}><Sparkles size={17}/> {busy ? 'Matching…' : 'Get recommendations'}</button>
    </form>
    {error && <p role="status" className="muted">{error}</p>}
    {criteria && <section className="recommend-results"><h2 className="subheading">Your matches</h2>{matches.length ? <div className="property-grid">{matches.map(({property,reasons,score}) => <div key={property.id}><p className="match-reasons">{score != null ? score + '% match · ' : ''}{reasons.join(' · ')}</p><PropertyCard property={property}/></div>)}</div> : <Empty title="No matches for these preferences">Try a higher budget or a broader location.</Empty>}</section>}
    <Link className="back-link" to="/explore">Browse all properties →</Link>
  </main>;
}
