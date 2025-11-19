import React, {useEffect, useState, useRef} from 'react'
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, CircleMarker, useMap } from 'react-leaflet'
import L from 'leaflet'

function Recenter({center}){
  const map = useMap();
  useEffect(()=>{ if(center) map.setView(center,13); },[center]);
  return null;
}

export default function MapPage({city, setCity}){
  const [geo, setGeo] = useState(null);
  const [pois, setPois] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const mapRef = useRef();

  useEffect(()=>{
    fetch('/data/bengaluru_buildings.geojson').then(r=>r.json()).then(g=>setGeo(g));
  },[]);

  useEffect(()=>{
    if(city){
      import('../config').then(({API_BASE})=>{
        fetch(`${API_BASE}/api/metrics/${city._id}/pois`).then(r=>r.json()).then(d=>setPois(d.pois||[])).catch(()=>{});
        fetch(`${API_BASE}/api/metrics/${city._id}/metrics`).then(r=>r.json()).then(d=>setMetrics(d.metrics||null)).catch(()=>{});
      });
    } else {
      setPois([]); setMetrics(null);
    }
  },[city]);

  function onEachFeature(feature, layer){
    layer.on({click: ()=>{
      const props = feature.properties || {};
      layer.bindPopup(`<div><strong>${props.name||'Building'}</strong><br/>id: ${props.id||'n/a'}</div>`).openPopup();
    }});
  }

  function iconFor(type, props){
    const base = L.divIcon({className:'poi-icon', html:`<div style="width:18px;height:18px;border-radius:50%;background:${type==='ev'?'#0ea5e9':type==='petrol'?'#f97316':type==='parking'?'#6366f1':'#10b981'}"></div>`});
    return base;
  }

  return (
    <div className='h-full flex flex-col'>
      <div className='p-2 bg-white border-b flex items-center gap-2'>
        <h3 className='font-semibold'>Map — {city?city.name:'(no city loaded)'}</h3>
        <button className='ml-2 p-1 border rounded' onClick={async ()=>{
          if(!city){
            const {API_BASE} = await import('../config');
            const resp = await fetch(`${API_BASE}/api/metrics/seed`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({})});
            const data = await resp.json();
            const res = await fetch(`${API_BASE}/api/cities`);
            const list = await res.json();
            setCity(list[0]);
          }
        }}>Seed / Load City</button>
      </div>
      <div className='flex-1'>
        <MapContainer center={[12.9716,77.5946]} zoom={13} className='h-full' ref={mapRef}>
          <Recenter center={city? [city.center.coordinates[1], city.center.coordinates[0]]: null} />
          <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />
          {geo && <GeoJSON data={geo} onEachFeature={onEachFeature} />}
          {pois.map((p,idx)=>{
            if(p.type==='traffic'){
              const color = p.level==='red'? '#ef4444' : p.level==='yellow'? '#f59e0b' : '#10b981';
              return <CircleMarker key={idx} center={p.coordinates} pathOptions={{color, fillColor:color}} radius={8}><Popup>{`Traffic: ${p.level}`}</Popup></CircleMarker>
            }
            return <Marker key={idx} position={p.coordinates} icon={iconFor(p.type,p)}><Popup>{p.name||p.type}{p.availability?` - ${p.availability}`:''}</Popup></Marker>
          })}
        </MapContainer>
      </div>
      <div className='p-2 bg-white border-t'>
        {metrics ? (
          <div className='grid grid-cols-6 gap-2'>
            <div className='p-2 border rounded'>AQI<br/><strong>{metrics.aqi}</strong></div>
            <div className='p-2 border rounded'>CO2 (ppm)<br/><strong>{metrics.co2}</strong></div>
            <div className='p-2 border rounded'>Temp (°C)<br/><strong>{metrics.temp}</strong></div>
            <div className='p-2 border rounded'>Humidity<br/><strong>{metrics.humidity}%</strong></div>
            <div className='p-2 border rounded'>Wind<br/><strong>{metrics.windSpeed} m/s {metrics.windDir}</strong></div>
            <div className='p-2 border rounded'>Rainfall<br/><strong>{metrics.rainfall} mm/day</strong></div>
          </div>
        ) : <div className='text-sm text-gray-500'>Metrics loading...</div>}
      </div>
    </div>
  )
}
