const mongoose = require('mongoose');

const SensorSchema = new mongoose.Schema({
  city: {type: mongoose.Schema.Types.ObjectId, ref: 'City'},
  type: String,
  location: {
    type: {type: String, default: 'Point'},
    coordinates: [Number]
  },
  readings: [{ t: Date, value: Number }]
});

SensorSchema.index({ location: '2dsphere' });
module.exports = mongoose.model('Sensor', SensorSchema);
