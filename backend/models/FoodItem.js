const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Fruits', 'Vegetables', 'Dairy', 'Meat', 'Snacks', 'Beverages', 'Others'],
  },
  purchaseDate: {
    type: Date,
    default: Date.now,
  },
  expiryDate: {
    type: Date,
    required: [true, 'Please add or predict an expiry date'],
  },
  storageCondition: {
    type: String,
    required: [true, 'Please select storage condition'],
    enum: ['Pantry', 'Fridge', 'Freezer'],
    default: 'Fridge',
  },
  isPredictionUsed: {
    type: Boolean,
    default: false,
  },
  confidenceScore: {
    type: Number,
    default: 100, // 0 to 100 percentage
  },
  storageRecommendation: {
    type: String,
    default: '',
  },
  imageUrl: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['Active', 'Consumed', 'Wasted'],
    default: 'Active',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('FoodItem', foodItemSchema);
