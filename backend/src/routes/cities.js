const express = require('express');
const router = express.Router();
const City = require('../models/City');
const Layer = require('../models/Layer');

router.get('/', async (req,res)=>{
  const list = await City.find({});
  res.json(list);
});

router.get('/:id/layers', async (req,res)=>{
  const layers = await Layer.find({city: req.params.id});
  res.json(layers.map(l=>({id:l._id, name:l.name, type:l.type, geojson:l.geojson})));
});

module.exports = router;
