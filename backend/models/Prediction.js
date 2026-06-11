const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
  keyword: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Fruits', 'Vegetables', 'Dairy', 'Meat', 'Snacks', 'Beverages', 'Others']
  },
  shelfLifePantry: {
    type: Number, // in days, 0 if not recommended
    default: 0
  },
  shelfLifeFridge: {
    type: Number, // in days, 0 if not recommended
    default: 0
  },
  shelfLifeFreezer: {
    type: Number, // in days, 0 if not recommended
    default: 0
  },
  recommendations: {
    type: String,
    required: true
  },
  confidenceScore: {
    type: Number,
    default: 90
  }
});

module.exports = mongoose.model('Prediction', predictionSchema);
