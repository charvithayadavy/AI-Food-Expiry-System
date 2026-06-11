const express = require('express');
const router = express.Router();
const {
  getUsers,
  updateUserRole,
  deleteUser,
  getSystemStats,
  triggerScheduler
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

router.get('/users', protect, admin, getUsers);
router.put('/users/:id/role', protect, admin, updateUserRole);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/stats', protect, admin, getSystemStats);
router.post('/trigger-scheduler', protect, admin, triggerScheduler);

module.exports = router;
