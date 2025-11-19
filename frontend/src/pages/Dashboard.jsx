import React, {useEffect, useState} from 'react'

export default function Dashboard({city: propCity}){
  const [city, setCity] = useState(propCity||null);
  const [metrics, setMetrics] = useState(null);

  useEffect(()=>{
    if(propCity){ setCity(propCity); return; }
    import('../config').then(({API_BASE})=>{
      fetch(`${API_BASE}/api/cities`).then(r=>r.json()).then(list=>{ if(list && list[0]) setCity(list[0]); }).catch(()=>{});
    });
  },[propCity]);

  useEffect(()=>{
    if(city){
      import('../config').then(({API_BASE})=>{
        fetch(`${API_BASE}/api/metrics/${city._id}/metrics`).then(r=>r.json()).then(d=>setMetrics(d.metrics)).catch(()=>{});
      });
    }
  },[city]);

  // Forecast functionality removed (ML not used)

  return (
    <div className='p-6'>
      <h3 className='text-2xl mb-4'>Dashboard — {city?city.name:'(no city)'}</h3>
      <div className='mb-4'>
        <div className='text-sm text-gray-500'>Forecasting via ML has been disabled.</div>
      </div>
      {metrics ? (
        <div className='grid grid-cols-3 gap-4'>
          <div className='p-4 border rounded'>
            <div className='text-sm text-gray-500'>Air Quality Index</div>
            <div className='text-2xl font-bold'>{metrics.aqi}</div>
          </div>
          <div className='p-4 border rounded'>
            <div className='text-sm text-gray-500'>CO2 (ppm)</div>
            <div className='text-2xl font-bold'>{metrics.co2}</div>
          </div>
          <div className='p-4 border rounded'>
            <div className='text-sm text-gray-500'>Temperature</div>
            <div className='text-2xl font-bold'>{metrics.temp} °C</div>
          </div>
          <div className='p-4 border rounded'>
            <div className='text-sm text-gray-500'>Humidity</div>
            <div className='text-2xl font-bold'>{metrics.humidity}%</div>
          </div>
          <div className='p-4 border rounded'>
            <div className='text-sm text-gray-500'>Wind</div>
            <div className='text-2xl font-bold'>{metrics.windSpeed} m/s {metrics.windDir}</div>
          </div>
          <div className='p-4 border rounded'>
            <div className='text-sm text-gray-500'>Rainfall</div>
            <div className='text-2xl font-bold'>{metrics.rainfall} mm/day</div>
          </div>
          <div className='p-4 border rounded col-span-3'>
            <div className='text-sm text-gray-500'>Heat Wave Risk / Soil Quality</div>
            <div className='text-lg font-semibold'>{metrics.heatWaveRisk} / {metrics.soilQuality}</div>
          </div>
        </div>
      ) : (
        <div>Loading metrics...</div>
      )}
    </div>
  )
}
