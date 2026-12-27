import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, MapPin, GraduationCap, Search, Star, Quote, ShieldCheck, House, Sparkles } from 'lucide-react';
import { cities } from './data';
import { useStore } from './store';
import { PropertyCard, SearchBar, SectionHead } from './components';

export default function Home() {
  const { properties } = useStore();
  const navigate = useNavigate();
  return <>
    <section className="hero">
      <div className="container hero-content">
        <h1>Find Your Perfect<br/><span>Student Stay.</span></h1>
        <p>Discover verified PGs, hostels and flats near your college.<br className="desktop-break"/> Your next home is just a search away.</p>
      </div>
    </section>
    <div className="container search-wrap"><SearchBar/></div>
    <div className="container trust-line">
      <span><BadgeCheck size={17}/> Verified listings</span><i/>
      <span><GraduationCap size={18}/> Near top colleges</span><i/>
      <span><ShieldCheck size={17}/> Student friendly stays</span>
    </div>
    <section className="container home-section featured">
      <SectionHead eyebrow="CURATED FOR STUDENTS" title="Featured properties">
        <Link className="text-link" to="/explore">View all properties <ArrowRight size={17}/></Link>
      </SectionHead>
      <div className="property-grid">{properties.slice(0, 3).map(p => <PropertyCard key={p.id} property={p}/>)}</div>
    </section>
    <section className="soft-section"><div className="container home-section">
      <SectionHead eyebrow="EXPLORE BY CITY" title="Popular student locations"/>
      <div className="city-grid">{cities.map(city => <button className="city-card" key={city.name} onClick={() => navigate('/explore?location=' + encodeURIComponent(city.name))}>
        <img src={city.image} alt="" loading="lazy"/><span className="city-info"><b>{city.name}</b><small><MapPin size={13}/> {city.areas}</small></span><ArrowRight className="city-arrow" size={19}/>
      </button>)}</div>
    </div></section>
    <section className="container home-section">
      <SectionHead eyebrow="SIMPLE & STRESS FREE" title="How StayFinder works"/>
      <div className="steps-grid">{[
        [Search, '01', 'Search your area', 'Enter your college or preferred locality and set your budget.'],
        [House, '02', 'Explore your options', 'Compare verified stays, amenities and distances in one place.'],
        [BadgeCheck, '03', 'Connect with owners', 'Save your favourites and contact an owner when you’re ready.']
      ].map(([Icon, n, title, desc]) => <div className="step" key={n}><div className="step-icon"><Icon size={23}/></div><span className="step-num">{n}</span><h3>{title}</h3><p>{desc}</p></div>)}</div>
    </section>
    <section className="soft-section"><div className="container home-section">
      <SectionHead eyebrow="STUDENT STORIES" title="What students say"/>
      <div className="steps-grid">{[
        ['Ananya S.', 'Christ University', 'Found a comfortable PG close to campus. The distance filters made my search so much easier.'],
        ['Rahul V.', 'NIFT Bengaluru', 'Being able to compare rent and amenities helped me shortlist my room quickly.'],
        ['Meera K.', 'MIT World Peace University', 'I saved a few places and connected with the owners in no time.']
      ].map(([name, college, quote]) => <div className="testimonial" key={name}><Quote size={23}/><div className="stars">{Array.from({length: 5}, (_, i) => <Star key={i} size={15} fill="currentColor"/>)}</div><p>“{quote}”</p><b>{name}</b><small>{college}</small></div>)}</div>
    </div></section>
    <section className="container home-section"><div className="recommend-banner"><div><div className="eyebrow"><Sparkles size={15}/> PERSONALIZED PICKS</div><h2>Need help choosing?</h2><p>Get recommendations based on your budget and college.</p></div><Link className="button primary" to="/recommendations">Find my matches <ArrowRight size={17}/></Link></div></section>
  </>;
}
