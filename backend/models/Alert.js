const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  foodItem: {
    type: mongoose.Schema.ObjectId,
    ref: 'FoodItem',
    required: true,
  },
  alertType: {
    type: String,
    enum: ['7_days', '3_days', '1_day', 'expiry_day'],
    required: true,
  },
  method: {
    type: String,
    enum: ['Email', 'SMS', 'In-App'],
    required: true,
  },
  sentAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Alert', alertSchema);
