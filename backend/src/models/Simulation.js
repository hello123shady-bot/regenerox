const mongoose = require('mongoose');

const SimulationSchema = new mongoose.Schema({
  city: {type: mongoose.Schema.Types.ObjectId, ref: 'City'},
  metrics: Object,
  createdAt: {type: Date, default: Date.now}
});

module.exports = mongoose.model('Simulation', SimulationSchema);
