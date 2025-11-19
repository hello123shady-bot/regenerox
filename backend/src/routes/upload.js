const express = require('express');
const router = express.Router();
const multer = require('multer');
const Layer = require('../models/Layer');
const City = require('../models/City');
const fs = require('fs');
const { parse } = require('csv-parse/sync');

const upload = multer({ dest: '/tmp' });

router.post('/', upload.single('file'), async (req,res)=>{
  if(!req.file) return res.status(400).json({msg:'No file uploaded'});
  const {cityName, layerName, layerType} = req.body;
  try{
    let city = await City.findOne({name:cityName});
    if(!city) city = await City.create({name:cityName});
    const content = fs.readFileSync(req.file.path, 'utf8');
    let geojson = null;
    if(req.file.mimetype === 'application/json' || req.file.originalname.endsWith('.geojson')){
      geojson = JSON.parse(content);
    }else{
      // assume CSV sensors
      const records = parse(content, {columns:true,skip_empty_lines:true});
      geojson = { type: 'FeatureCollection', features: records.map((r,i)=>({ type:'Feature', properties:r, geometry: { type: 'Point', coordinates: [parseFloat(r.lon||r.lng||r.longitude||r.x||0), parseFloat(r.lat||r.latitude||r.y||0)] } })) };
    }
    const layer = new Layer({city: city._id, name: layerName||req.file.originalname, type: layerType||'unknown', geojson});
    await layer.save();
    res.json({ok:true, layer});
  }catch(err){console.error(err);res.status(500).send('upload failed')}
});

module.exports = router;
