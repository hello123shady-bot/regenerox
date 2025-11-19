const express = require('express');
const router = express.Router();
const City = require('../models/City');
const Layer = require('../models/Layer');
const Sensor = require('../models/Sensor');
const turf = require('@turf/turf');
const { runSimulation } = require('../utils/simulation');
const fetch = require('node-fetch');

// Try to fetch realtime metrics from OpenWeatherMap when available
async function fetchRealtimeFromOpenWeather(lat, lon){
  const key = process.env.OPENWEATHERMAP_KEY;
  if(!key) return null;
  try{
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${key}`;
    const airUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${key}`;
    const [wRes, aRes] = await Promise.all([fetch(weatherUrl), fetch(airUrl)]);
    if(!wRes.ok) return null;
    const w = await wRes.json();
    const a = aRes && aRes.ok ? await aRes.json() : null;

    // Map results to our metric fields
    const temp = w.main && typeof w.main.temp === 'number' ? Math.round(w.main.temp) : undefined;
    const humidity = w.main && typeof w.main.humidity === 'number' ? Math.round(w.main.humidity) : undefined;
    const windSpeed = w.wind && typeof w.wind.speed === 'number' ? Math.round(w.wind.speed) : undefined;
    const windDir = w.wind && typeof w.wind.deg === 'number' ? (['N','NE','E','SE','S','SW','W','NW'][Math.floor(((w.wind.deg+22.5)%360)/45)]) : undefined;
    // rainfall in mm for last 1h (if available) convert to approximate mm/day
    const rain1h = w.rain && (w.rain['1h'] || w.rain['3h']) ? (w.rain['1h'] || w.rain['3h']) : 0;
    const rainfall = Math.round((rain1h||0) * 24);

    // air pollution: OWM provides an aqi index 1-5; map to 0-300-ish
    let aqi = undefined, co2 = undefined;
    if(a && a.list && a.list.length){
      const idx = a.list[0].main.aqi; // 1..5
      aqi = Math.min(300, idx * 60); // rough mapping
      const comps = a.list[0].components || {};
      // OWM gives CO (carbon monoxide) in μg/m3; approximate ppm for CO (very rough)
      if(typeof comps.co === 'number') co2 = Math.round(400 + comps.co); // best-effort placeholder
    }

    return { aqi, co2, temp, humidity, windSpeed, windDir, rainfall };
  }catch(e){ console.error('openweather fetch failed', e); return null; }
}

// Deterministic pseudo-calculations for environment metrics based on available data
function computeMetrics(city, layers, sensors){
  // base values
  let aqi = 60; // moderate
  let co2 = 410; // ppm
  let temp = 28; // C
  let humidity = 60; // %
  let windSpeed = 3; // m/s
  let windDir = 'N';
  let rainfall = 2; // mm/day
  let heatWaveRisk = 'low';
  let soilQuality = 'moderate';

  // if sensors present, aggregate values
  if(sensors && sensors.length){
    const energySensors = sensors.filter(s=>s.type==='energy');
    const waterSensors = sensors.filter(s=>s.type==='water');
    const airSensors = sensors.filter(s=>s.type==='air' || s.type==='aqi');
    if(airSensors.length){
      const vals = airSensors.flatMap(s=>s.readings.map(r=>r.value));
      const avg = vals.length ? (vals.reduce((a,b)=>a+b,0)/vals.length) : aqi;
      aqi = Math.round(avg);
      co2 = Math.round(390 + (aqi/100)*30);
    }
    if(energySensors.length){
      // bump temp slightly if many energy sensors with high values
      const vals = energySensors.flatMap(s=>s.readings.map(r=>r.value));
      const avgE = vals.length ? (vals.reduce((a,b)=>a+b,0)/vals.length) : 0;
      temp = Math.round(24 + Math.min(10, avgE/5));
    }
  } else {
    // fallback: derive from area of layers
    const areaSum = layers.reduce((acc,l)=>{
      try{ return acc + (turf.area(l.geojson)||0); }catch(e){return acc}
    },0);
    const areaKm = Math.round(areaSum/1000000);
    aqi = Math.min(200, 40 + Math.round(areaKm/10));
    co2 = 390 + Math.round(areaKm/50);
    temp = 24 + Math.round(areaKm/100);
    rainfall = Math.max(0, 5 - Math.round(areaKm/200));
  }

  // wind direction estimate from city center coordinates
  if(city && city.center && city.center.coordinates){
    const [lon, lat] = city.center.coordinates;
    const angle = Math.round(((lon+lat)*100)%360);
    const dirs = ['N','NE','E','SE','S','SW','W','NW'];
    windDir = dirs[Math.floor(((angle+22.5)%360)/45)];
    windSpeed = Math.max(0, Math.round(((lat%5)+1)*2));
  }

  // heat wave risk
  heatWaveRisk = temp > 34 ? 'high' : (temp > 30 ? 'medium' : 'low');

  // soil quality heuristic
  soilQuality = (aqi>150 || co2>450) ? 'poor' : (aqi>100 ? 'moderate' : 'good');

  return { aqi, co2, temp, humidity, windSpeed, windDir, rainfall, heatWaveRisk, soilQuality };
}

// POIs generator: traffic, parking, ev, petrol
function generatePOIs(layers){
  // use buildings layer if exists
  const buildings = layers.find(l=>l.type==='buildings' || (l.name && l.name.toLowerCase().includes('building')));
  const features = buildings ? (buildings.geojson.features||[]) : [];
  const pois = [];
  // deterministically create POIs from features indices
  features.forEach((f,i)=>{
    if(i%5===0){ // every 5th -> EV charger
      const centroid = turf.center(f).geometry.coordinates;
      pois.push({type:'ev', coordinates: [centroid[1], centroid[0]], name:`EV Charger ${i}`, status: 'available'});
    }
    if(i%3===0){ // every 3rd -> parking
      const centroid = turf.center(f).geometry.coordinates;
      const density = (i%2===0)?'low':'high';
      pois.push({type:'parking', coordinates: [centroid[1], centroid[0]], name:`Parking ${i}`, availability: density});
    }
    if(i%7===0){ // petrol pump
      const centroid = turf.center(f).geometry.coordinates;
      pois.push({type:'petrol', coordinates: [centroid[1], centroid[0]], name:`Petrol Pump ${i}`});
    }
  });

  // traffic indicators: create a few sample points with traffic level based on features count
  const total = features.length || 1;
  const levels = ['green','yellow','red'];
  for(let i=0;i<5;i++){
    const idx = Math.floor((i/5)*total) || 0;
    const f = features[idx] || null;
    let coord = [12.9716 + i*0.001, 77.5946 + i*0.001];
    if(f){ coord = turf.center(f).geometry.coordinates; }
    // derive level deterministically
    const level = levels[(i + total)%3];
    pois.push({type:'traffic', coordinates: [coord[1], coord[0]], level});
  }
  return pois;
}

router.get('/:id/metrics', async (req,res)=>{
  try{
    const city = await City.findById(req.params.id);
    if(!city) return res.status(404).json({msg:'City not found'});
    const layers = await Layer.find({city: city._id});
    const sensors = await Sensor.find({city: city._id});
      // Compute metrics from local data first
      let metrics = computeMetrics(city, layers, sensors);
      // Attempt to fetch realtime data from OpenWeatherMap (if API key present)
      // and prefer realtime fields when available — this makes realtime values
      // override mocked/computed ones so the frontend shows actual current data.
      if(city && city.center && city.center.coordinates){
        const [lon, lat] = city.center.coordinates;
        const realtime = await fetchRealtimeFromOpenWeather(lat, lon);
        if(realtime){
          // merge available realtime fields into metrics (realtime wins)
          Object.keys(realtime).forEach(k=>{
            if(realtime[k] !== undefined && realtime[k] !== null){ metrics[k] = realtime[k]; }
          });
        }
      }
      res.json({ok:true, metrics});
  }catch(err){console.error(err);res.status(500).send('metrics failed')}
});

router.get('/:id/pois', async (req,res)=>{
  try{
    const city = await City.findById(req.params.id);
    if(!city) return res.status(404).json({msg:'City not found'});
    const layers = await Layer.find({city: city._id});
    const pois = generatePOIs(layers);
    res.json({ok:true, pois});
  }catch(err){console.error(err);res.status(500).send('pois failed')}
});

router.get('/:id/flows', async (req,res)=>{
  try{
    const city = await City.findById(req.params.id);
    if(!city) return res.status(404).json({msg:'City not found'});
    const layers = await Layer.find({city: city._id});
    const buildings = layers.find(l=>l.type==='buildings' || (l.name && l.name.toLowerCase().includes('building')));
    if(!buildings) return res.status(404).json({msg:'No buildings layer found'});
    const sim = runSimulation(buildings.geojson, {usageIntensity:1, climateFactor:1});
    res.json({ok:true, flows: sim});
  }catch(err){console.error(err);res.status(500).send('flows failed')}
});

// lightweight seed route to import sample frontend GeoJSON and sensors (for development)
const fs = require('fs');
router.post('/seed', async (req,res)=>{
  try{
    const { cityName } = req.body || {};
    // If a specific cityName provided, generate a small synthetic buildings layer centered on known coordinates
    if(cityName){
      const centers = {
        'Bengaluru': [77.5946,12.9716],
        'Mumbai': [72.8777,19.0760],
        'Delhi': [77.1025,28.7041],
        'Chennai': [80.2707,13.0827]
      };
      const center = centers[cityName] || [77.5946,12.9716];
      let city = await City.findOne({name: cityName});
      if(!city) city = await City.create({name: cityName, center: { type: 'Point', coordinates: center }});
      const Layer = require('../models/Layer');
      // build a small grid of 6 building polygons around center
      const features = [];
      const lon = center[0], lat = center[1];
      const d = 0.0006;
      for(let i=0;i<6;i++){
        const dx = (i%3 -1) * d;
        const dy = (Math.floor(i/3)-0.5) * d;
        const coords = [
          [lon+dx-0.0002, lat+dy-0.0002],
          [lon+dx+0.0002, lat+dy-0.0002],
          [lon+dx+0.0002, lat+dy+0.0002],
          [lon+dx-0.0002, lat+dy+0.0002],
          [lon+dx-0.0002, lat+dy-0.0002]
        ];
        features.push({ type:'Feature', properties: { id: `${cityName}_b${i+1}`, name: `${cityName} Building ${i+1}`, usageIntensity: 1 + (i%2)*0.5 }, geometry: { type:'Polygon', coordinates: [coords] } });
      }
      const geojson = { type:'FeatureCollection', features };
      const layer = new Layer({city: city._id, name: `${cityName} Buildings`, type: 'buildings', geojson});
      await layer.save();
      // create sample sensors
      const Sensor = require('../models/Sensor');
      const s1 = new Sensor({city: city._id, type:'aqi', location:{ type:'Point', coordinates: [lon+0.0001,lat+0.0001]}, readings:[{t: new Date(), value: 72}]});
      const s2 = new Sensor({city: city._id, type:'water', location:{ type:'Point', coordinates: [lon-0.0001,lat-0.0001]}, readings:[{t: new Date(), value: 5}]});
      await s1.save(); await s2.save();
      return res.json({ok:true, cityId: city._id, city});
    }

    // fallback to existing behaviour: read from given dataPath
    const dataPath = req.body.dataPath || '../../frontend/public/data/bengaluru_buildings.geojson';
    const content = fs.readFileSync(require('path').resolve(__dirname, '..', dataPath), 'utf8');
    const geojson = JSON.parse(content);
    let city = await City.findOne({name:'Bengaluru'});
    if(!city) city = await City.create({name:'Bengaluru', center: { type: 'Point', coordinates: [77.5946,12.9716] }});
    const Layer = require('../models/Layer');
    const layer = new Layer({city: city._id, name: 'Bengaluru Buildings', type: 'buildings', geojson});
    await layer.save();
    // create sample sensors
    const Sensor = require('../models/Sensor');
    const s1 = new Sensor({city: city._id, type:'aqi', location:{ type:'Point', coordinates: [77.5947,12.9725]}, readings:[{t: new Date(), value: 72}]});
    const s2 = new Sensor({city: city._id, type:'water', location:{ type:'Point', coordinates: [77.5955,12.9715]}, readings:[{t: new Date(), value: 5}]});
    await s1.save(); await s2.save();
    res.json({ok:true, cityId: city._id});
  }catch(err){console.error(err);res.status(500).send('seed failed')}
});

module.exports = router;
