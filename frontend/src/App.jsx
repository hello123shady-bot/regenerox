import React, {useEffect, useState} from 'react'
import MapPage from './pages/MapPage'
import Dashboard from './pages/Dashboard'
import ChatPage from './pages/ChatPage'
import UploadPage from './pages/UploadPage'
import Sidebar from './components/Sidebar'
import Header from './components/Header'

export default function App(){
  const [view, setView] = useState('map');
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);

  useEffect(()=>{
    import('./config').then(({API_BASE})=>{
      fetch(`${API_BASE}/api/cities`).then(r=>r.json()).then(list=>{ setCities(list||[]); if(list && list[0]) setSelectedCity(list[0]); }).catch(()=>{});
    });
  },[]);

  return (
    <div className='min-h-screen text-black'>
      <Header view={view} setView={setView} />
      <div className='content'>
        <aside className='sidebar'>
          <Sidebar setView={setView} cities={cities} selectedCity={selectedCity} setSelectedCity={setSelectedCity} refreshCities={async ()=>{
            const {API_BASE} = await import('./config');
            const res = await fetch(`${API_BASE}/api/cities`);
            const list = await res.json();
            setCities(list||[]);
            if(list && list[0]) setSelectedCity(list[0]);
          }} />
        </aside>
        <main className='main'>
          {view==='map' && <MapPage city={selectedCity} setCity={setSelectedCity} />}
          {view==='dashboard' && <Dashboard city={selectedCity} />}
          {view==='chat' && <ChatPage city={selectedCity} />}
          {view==='upload' && <UploadPage city={selectedCity} />}
        </main>
      </div>
    </div>
  )
}
