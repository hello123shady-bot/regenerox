const turf = require('@turf/turf');

// simple exponential smoothing for time-series forecast
function simpleExpSmoothing(series, alpha=0.3){
  if(!series || series.length===0) return 0;
  let s = series[0];
  for(let i=1;i<series.length;i++) s = alpha*series[i] + (1-alpha)*s;
  return s;
}

function runSimulation(geojson, options={usageIntensity:1, climateFactor:1}){
  const features = geojson.type === 'FeatureCollection' ? geojson.features : [geojson];
  const results = [];
  let totals = {energy:0,water:0,stress:0};
  features.forEach((f, idx)=>{
    const area = turf.area(f) / 1000; // sqm -> approx (thousands)
    const usage = options.usageIntensity || (f.properties && f.properties.usageIntensity) || 1;
    const climate = options.climateFactor || (f.properties && f.properties.climateFactor) || 1;
    const energy = area * usage * climate * 0.5; // kWh proxy
    const water = area * usage * climate * 0.2; // m3 proxy
    const stress = (energy/100) + (water/50);
    totals.energy += energy; totals.water += water; totals.stress += stress;
    results.push({id: f.id||f.properties&&f.properties.id||idx, energy, water, stress, area, properties: f.properties||{}});
  });
  return {features: results, totals};
}

module.exports = { simpleExpSmoothing, runSimulation };
