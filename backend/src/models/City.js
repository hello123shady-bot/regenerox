const mongoose = require('mongoose');

const CitySchema = new mongoose.Schema({
  name: {type: String, required:true},
  bbox: {type: [Number]},
  center: {
    type: {type: String, default: 'Point'},
    coordinates: {type: [Number]}
  }
},{timestamps:true});

CitySchema.index({ center: '2dsphere' });
module.exports = mongoose.model('City', CitySchema);
