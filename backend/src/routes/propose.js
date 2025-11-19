const express = require('express');
const router = express.Router();
const Layer = require('../models/Layer');
const Proposal = require('../models/Proposal');
const { generateProposals } = require('../utils/proposal');

router.post('/', async (req,res)=>{
  const {layerId} = req.body;
  try{
    const layer = await Layer.findById(layerId);
    if(!layer) return res.status(404).json({msg:'Layer not found'});
    const proposals = generateProposals(layer.geojson);
    // persist first N proposals as examples
    const created = [];
    for(const p of proposals){
      const doc = new Proposal({city: layer.city, buildingId: p.id, interventions: p.result, svgPreview: p.result.svg, roiEstimate: p.result.roi});
      await doc.save();
      created.push(doc);
    }
    res.json({ok:true, proposals: created});
  }catch(err){console.error(err);res.status(500).send('proposal failed')}
});

module.exports = router;
