const mongoose = require('mongoose');

const ProposalSchema = new mongoose.Schema({
  city: {type: mongoose.Schema.Types.ObjectId, ref: 'City'},
  buildingId: String,
  interventions: Object,
  svgPreview: String,
  roiEstimate: Number,
  createdAt: {type: Date, default: Date.now}
});

module.exports = mongoose.model('Proposal', ProposalSchema);
