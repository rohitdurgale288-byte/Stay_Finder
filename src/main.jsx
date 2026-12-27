import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './store';
import { Navbar, Footer, Empty } from './components';
import Home from './Home';
import Explore from './Explore';
import Property from './Property';
import Compare from './Compare';
import { Dashboard, OwnerDashboard } from './Dashboards';
import { Roommates, Recommendations } from './Matching';
import PropertyMap from './PropertyMap';
import StayAssistant from './StayAssistant';
import './styles.css';
import { browserDemo } from './services/sharedCollection';

function AppShell() {
  const { pathname } = useLocation();
  const { notice, role } = useStore();
  React.useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <><Navbar/><div className="shared-demo-notice">{browserDemo ? 'Browser demo · Changes stay on this device.' : 'Shared demo · Please use sample information only.'}</div><Routes>
    <Route path="/" element={<Home/>}/><Route path="/explore" element={<Explore/>}/>
    <Route path="/property/:id" element={<Property/>}/><Route path="/compare" element={<Compare/>}/>
    <Route path="/map" element={<PropertyMap/>}/>
    <Route path="/roommates" element={<Roommates/>}/><Route path="/dashboard" element={role === 'owner' ? <Navigate to="/owner" replace/> : <Dashboard/>}/>
    <Route path="/owner" element={role === 'owner' ? <OwnerDashboard/> : <Navigate to="/dashboard" replace/>}/><Route path="/recommendations" element={<Recommendations/>}/>
    <Route path="*" element={<main className="container page"><Empty title="Page not found">The page you’re looking for doesn’t exist.</Empty></main>}/>
  </Routes><Footer/><StayAssistant/>{notice && <div className="toast" role="status">{notice}</div>}</>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><StoreProvider><AppShell/></StoreProvider></BrowserRouter>);
