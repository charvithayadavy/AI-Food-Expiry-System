const User = require('../models/User');
const FoodItem = require('../models/FoodItem');
const Alert = require('../models/Alert');
const Notification = require('../models/Notification');
const { runScheduler } = require('../services/alertScheduler');

// @desc    Get all users (admin only)
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user role (admin only)
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent de-promoting own account
    if (user.id === req.user.id) {
      return res.status(400).json({ message: 'You cannot change your own role' });
    }

    user.role = req.body.role || user.role;
    const updatedUser = await user.save();
    res.json({
      _id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a user (admin only)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting own account
    if (user.id === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete yourself' });
    }

    // Delete associated data
    await FoodItem.deleteMany({ user: user.id });
    await Notification.deleteMany({ user: user.id });
    await Alert.deleteMany({ user: user.id });
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User and all associated data deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get system-wide analytics (admin only)
// @route   GET /api/admin/stats
// @access  Private/Admin
const getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalFoodItems = await FoodItem.countDocuments({});
    const activeFoodItems = await FoodItem.countDocuments({ status: 'Active' });
    const consumedFoodItems = await FoodItem.countDocuments({ status: 'Consumed' });
    const wastedFoodItems = await FoodItem.countDocuments({ status: 'Wasted' });
    const totalInAppNotifications = await Notification.countDocuments({});
    
    // Count alerts by type/method
    const totalEmailAlerts = await Alert.countDocuments({ method: 'Email' });
    const totalSMSAlerts = await Alert.countDocuments({ method: 'SMS' });

    res.json({
      totalUsers,
      totalFoodItems,
      activeFoodItems,
      consumedFoodItems,
      wastedFoodItems,
      totalInAppNotifications,
      totalEmailAlerts,
      totalSMSAlerts
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Manually trigger the scheduler (admin only)
// @route   POST /api/admin/trigger-scheduler
// @access  Private/Admin
const triggerScheduler = async (req, res) => {
  try {
    await runScheduler();
    res.json({ message: 'Scheduler triggered successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  updateUserRole,
  deleteUser,
  getSystemStats,
  triggerScheduler
};
