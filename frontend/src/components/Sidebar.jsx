import React, { useState } from 'react'
export default function Sidebar({setView, cities=[], selectedCity, setSelectedCity, refreshCities}){
  const [localValue, setLocalValue] = useState('');
  const sampleCities = ['Bengaluru','Mumbai','Delhi','Chennai'];
  async function selectChange(e){
    const val = e.target.value;
    setLocalValue(val);
    console.log('Sidebar selectChange', val);
    if(!val){ setSelectedCity(null); return; }
    if(val.startsWith('sample:')){
      const cityName = val.split(':')[1];
      // show a temporary selection so the UI reflects the user's choice
      setSelectedCity({ _id: `sample:${cityName}`, name: `${cityName} (creating...)` });
      try{
        const {API_BASE} = await import('../config');
        const resp = await fetch(`${API_BASE}/api/metrics/seed`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({cityName})});
        const data = await resp.json();
        // fetch fresh cities list directly and select the created one
        const listResp = await fetch(`${API_BASE}/api/cities`);
        const list = await listResp.json();
        // update parent list
        if(typeof refreshCities === 'function') await refreshCities();
        const created = list.find(c=>c.name===cityName) || (data.city ? data.city : null);
        if(created){ setSelectedCity(created); setLocalValue(created._id); }
      }catch(err){ console.error('Seed failed', err); }
      return;
    }
    // immediate selection for existing city
    const existing = cities.find(cc=>cc._id===val);
    if(existing){ setSelectedCity(existing); return; }
    // fallback: try to fetch the city directly from backend
    try{
      const {API_BASE} = await import('../config');
      const res = await fetch(`${API_BASE}/api/cities`);
      const list = await res.json();
      const found = list.find(c=>c._id===val);
      if(found){ setSelectedCity(found); setLocalValue(found._id); }
    }catch(err){ console.error('Failed to select city', err); }
  }

  return (
    <div className='w-64 bg-gray-50 border-r p-4'>
      <h2 className='text-xl font-semibold mb-4'>RegeneraX</h2>

      <div className='mb-4'>
        <label className='text-sm block mb-1'>Select City</label>
        <select className='w-full p-2 border rounded' value={localValue || (selectedCity?._id||'')} onChange={selectChange}>
          <option value=''>-- choose city --</option>
          {cities.map(c=>(<option key={c._id} value={c._id}>{c.name}</option>))}
          <optgroup label='Sample Cities'>
            {sampleCities.map(s=> <option key={`sample:${s}`} value={`sample:${s}`}>{s} (sample)</option>)}
          </optgroup>
        </select>
        <div className='flex gap-2 mt-2'>
          <button className='flex-1 p-2 bg-white border rounded' onClick={()=>setView('map')}>Map</button>
          <button className='flex-1 p-2 bg-white border rounded' onClick={()=>refreshCities()}>Refresh</button>
        </div>
      </div>

      {/* moved main feature buttons to header navigation */}
    </div>
  )
}
