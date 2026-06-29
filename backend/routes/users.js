const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  getDrivers,
  getTravelers
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/drivers', protect, getDrivers);
router.get('/travelers', protect, getTravelers);
router.get('/:id', protect, getUserProfile);
router.put('/:id', protect, updateUserProfile);

module.exports = router;