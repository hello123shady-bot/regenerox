const express = require('express');
const router = express.Router();
const Layer = require('../models/Layer');
const Simulation = require('../models/Simulation');
const { runSimulation } = require('../utils/simulation');

router.post('/', async (req,res)=>{
  const {layerId, usageIntensity, climateFactor} = req.body;
  try{
    const layer = await Layer.findById(layerId);
    if(!layer) return res.status(404).json({msg:'Layer not found'});
    const metrics = runSimulation(layer.geojson, {usageIntensity, climateFactor});
    const sim = new Simulation({city: layer.city, metrics});
    await sim.save();
    res.json({ok:true, metrics, simulationId: sim._id});
  }catch(err){console.error(err);res.status(500).send('simulation failed')}
});

module.exports = router;
