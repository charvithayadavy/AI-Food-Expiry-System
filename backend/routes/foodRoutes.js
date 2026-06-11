const express = require('express');
const router = express.Router();
const {
  getFoodItems,
  addFoodItem,
  updateFoodItem,
  deleteFoodItem,
  getAnalytics,
} = require('../controllers/foodController');
const { protect } = require('../middleware/auth');

router.route('/')
  .get(protect, getFoodItems)
  .post(protect, addFoodItem);

router.route('/analytics')
  .get(protect, getAnalytics);

router.route('/:id')
  .put(protect, updateFoodItem)
  .delete(protect, deleteFoodItem);

module.exports = router;
