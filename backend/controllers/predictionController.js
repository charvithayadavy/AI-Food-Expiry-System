const { predictExpiry } = require('../services/aiService');

// @desc    Get AI expiry prediction & recommendation for a food item
// @route   POST /api/prediction/predict
// @access  Private
const getPrediction = async (req, res) => {
  try {
    const { name, category, storageCondition } = req.body;

    if (!name || !category || !storageCondition) {
      return res.status(400).json({ message: 'Name, category, and storage condition are required.' });
    }

    const prediction = await predictExpiry(name, category, storageCondition);
    res.json(prediction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPrediction
};
