const turf = require('@turf/turf');

function generateProposalForFeature(feature){
  const area = turf.area(feature)/1000; // in thousands sqm
  // Deterministic calculations
  const greenRoofReduction = Math.min(50, Math.round(5 + area*2)); // percent
  const rainwaterSavings = Math.min(70, Math.round(3 + area*1.5));
  const passiveCoolingTempDrop = Math.min(6, +(1 + area*0.02).toFixed(2)); // deg C

  const roi = +( (greenRoofReduction*0.6 + rainwaterSavings*0.3 + passiveCoolingTempDrop*0.1) ).toFixed(2);

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='120'><rect width='300' height='120' fill='#f3f4f6'/><text x='12' y='24' font-size='14' fill='#111'>Building: ${feature.id||feature.properties&&feature.properties.id||'b'}</text><text x='12' y='48' font-size='12'>Green Roof: ${greenRoofReduction}%</text><text x='12' y='68' font-size='12'>Rainwater: ${rainwaterSavings}%</text><text x='12' y='88' font-size='12'>Passive Cooling: ${passiveCoolingTempDrop}°C</text></svg>`;
  return {greenRoofReduction, rainwaterSavings, passiveCoolingTempDrop, roi, svg};
}

function generateProposals(geojson){
  const features = geojson.type === 'FeatureCollection' ? geojson.features : [geojson];
  return features.map(f=>({id: f.id||f.properties&&f.properties.id, result: generateProposalForFeature(f)}));
}

module.exports = { generateProposals };
