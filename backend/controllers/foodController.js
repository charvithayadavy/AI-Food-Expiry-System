const FoodItem = require('../models/FoodItem');

// @desc    Get all food items for logged-in user with filters & sorting
// @route   GET /api/food
// @access  Private
const getFoodItems = async (req, res) => {
  try {
    const { search, category, status, sortBy } = req.query;

    let query = { user: req.user.id };

    // Search filter
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Status filter
    if (status && status !== 'All') {
      const today = new Date();
      if (status === 'Expired') {
        query.status = 'Active';
        query.expiryDate = { $lt: today };
      } else if (status === 'Expiring Soon') {
        // Expiring in next 3 days
        const threeDaysLater = new Date();
        threeDaysLater.setDate(today.getDate() + 3);
        query.status = 'Active';
        query.expiryDate = { $gte: today, $lte: threeDaysLater };
      } else if (status === 'Safe') {
        const threeDaysLater = new Date();
        threeDaysLater.setDate(today.getDate() + 3);
        query.status = 'Active';
        query.expiryDate = { $gt: threeDaysLater };
      } else {
        query.status = status; // e.g. "Consumed" or "Wasted"
      }
    }

    // Sorting
    let sortOptions = {};
    if (sortBy === 'expiryDate') {
      sortOptions = { expiryDate: 1 };
    } else if (sortBy === 'name') {
      sortOptions = { name: 1 };
    } else {
      sortOptions = { createdAt: -1 };
    }

    const foodItems = await FoodItem.find(query).sort(sortOptions);
    res.json(foodItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a new food item
// @route   POST /api/food
// @access  Private
const addFoodItem = async (req, res) => {
  try {
    const { name, category, purchaseDate, expiryDate, storageCondition, isPredictionUsed, confidenceScore, storageRecommendation, imageUrl } = req.body;

    if (!name || !category || !expiryDate || !storageCondition) {
      return res.status(400).json({ message: 'Please provide name, category, expiryDate and storageCondition' });
    }

    const foodItem = await FoodItem.create({
      user: req.user.id,
      name,
      category,
      purchaseDate: purchaseDate || Date.now(),
      expiryDate,
      storageCondition,
      isPredictionUsed: isPredictionUsed || false,
      confidenceScore: confidenceScore || 100,
      storageRecommendation: storageRecommendation || '',
      imageUrl: imageUrl || '',
      status: 'Active'
    });

    res.status(201).json(foodItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a food item
// @route   PUT /api/food/:id
// @access  Private
const updateFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findOne({ _id: req.params.id, user: req.user.id });

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    // Update fields
    const allowedUpdates = ['name', 'category', 'purchaseDate', 'expiryDate', 'storageCondition', 'status', 'imageUrl', 'storageRecommendation'];
    allowedUpdates.forEach((update) => {
      if (req.body[update] !== undefined) {
        foodItem[update] = req.body[update];
      }
    });

    const updatedItem = await foodItem.save();
    res.json(updatedItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a food item
// @route   DELETE /api/food/:id
// @access  Private
const deleteFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    res.json({ message: 'Food item removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dashboard metrics & analytics
// @route   GET /api/food/analytics
// @access  Private
const getAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    const threeDaysLater = new Date();
    threeDaysLater.setDate(today.getDate() + 3);

    // Total Items
    const totalCount = await FoodItem.countDocuments({ user: userId });

    // Active, Expired, Expiring Soon, Safe counts
    const activeCount = await FoodItem.countDocuments({ user: userId, status: 'Active' });
    const expiredCount = await FoodItem.countDocuments({ user: userId, status: 'Active', expiryDate: { $lt: today } });
    const expiringSoonCount = await FoodItem.countDocuments({
      user: userId,
      status: 'Active',
      expiryDate: { $gte: today, $lte: threeDaysLater }
    });
    const safeCount = await FoodItem.countDocuments({
      user: userId,
      status: 'Active',
      expiryDate: { $gt: threeDaysLater }
    });

    const consumedCount = await FoodItem.countDocuments({ user: userId, status: 'Consumed' });
    const wastedCount = await FoodItem.countDocuments({ user: userId, status: 'Wasted' });

    // Category distribution
    const categoryDistribution = await FoodItem.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), status: 'Active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Monthly waste tracking (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyStats = await FoodItem.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          status: { $in: ['Consumed', 'Wasted'] },
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            status: '$status'
          },
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      summary: {
        total: totalCount,
        active: activeCount,
        expired: expiredCount,
        expiringSoon: expiringSoonCount,
        safe: safeCount,
        consumed: consumedCount,
        wasted: wastedCount
      },
      categoryDistribution,
      monthlyStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getFoodItems,
  addFoodItem,
  updateFoodItem,
  deleteFoodItem,
  getAnalytics,
};
const mongoose = require('mongoose');
