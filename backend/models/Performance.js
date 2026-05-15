const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  points: { type: Number, required: true },
  review: { type: String, required: true },
  date: { type: Date, default: Date.now },
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

module.exports = mongoose.model('Performance', performanceSchema);
