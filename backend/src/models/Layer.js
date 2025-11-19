const mongoose = require('mongoose');

const LayerSchema = new mongoose.Schema({
  city: {type: mongoose.Schema.Types.ObjectId, ref: 'City'},
  name: String,
  type: String,
  geojson: { type: Object },
  createdAt: {type: Date, default: Date.now}
});

LayerSchema.index({ 'geojson': '2dsphere' });
module.exports = mongoose.model('Layer', LayerSchema);
