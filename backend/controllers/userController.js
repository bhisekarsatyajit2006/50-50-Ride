const User = require('../models/User');
const Ride = require('../models/Ride');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Private
exports.getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // If user is driver, get their rides
    let driverRides = [];
    if (user.role === 'driver') {
      driverRides = await Ride.find({ driver: user._id, status: 'active' })
        .select('startLocation destination departureTime availableSeats vehicleType')
        .limit(5);
    }

    res.status(200).json({
      success: true,
      user,
      driverRides
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
exports.updateUserProfile = async (req, res, next) => {
  try {
    let user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Make sure user is updating their own profile
    if (user._id.toString() !== req.user.id) {
      return next(new ErrorResponse('Not authorized to update this profile', 401));
    }

    // Fields that can be updated
    const updateFields = {
      name: req.body.name,
      phone: req.body.phone,
      preferences: req.body.preferences
    };

    // Driver-specific fields
    if (user.role === 'driver') {
      updateFields.vehicleType = req.body.vehicleType;
      updateFields.vehicleModel = req.body.vehicleModel;
      updateFields.vehicleCapacity = req.body.vehicleCapacity;
      updateFields.licenseNumber = req.body.licenseNumber;
    }

    // Remove undefined fields
    Object.keys(updateFields).forEach(key => {
      if (updateFields[key] === undefined) {
        delete updateFields[key];
      }
    });

    user = await User.findByIdAndUpdate(
      req.params.id,
      updateFields,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all drivers
// @route   GET /api/users/drivers
// @access  Private
exports.getDrivers = async (req, res, next) => {
  try {
    const drivers = await User.find({ role: 'driver', isActive: true })
      .select('name email phone vehicleType vehicleModel rating')
      .sort({ rating: -1 });

    res.status(200).json({
      success: true,
      count: drivers.length,
      drivers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all travelers
// @route   GET /api/users/travelers
// @access  Private
exports.getTravelers = async (req, res, next) => {
  try {
    const travelers = await User.find({ role: 'traveler', isActive: true })
      .select('name email phone preferences rating')
      .sort({ rating: -1 });

    res.status(200).json({
      success: true,
      count: travelers.length,
      travelers
    });
  } catch (error) {
    next(error);
  }
};