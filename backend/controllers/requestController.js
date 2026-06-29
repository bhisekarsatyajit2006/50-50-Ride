const Request = require('../models/Request');
const Ride = require('../models/Ride');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Create a ride request
// @route   POST /api/requests
// @access  Private (Traveler only)
exports.createRequest = async (req, res, next) => {
  try {
    // Check if user is a traveler
    if (req.user.role !== 'traveler') {
      return next(new ErrorResponse('Only travelers can request rides', 403));
    }

    const { rideId, seatsRequested, luggage, message } = req.body;

    // Validation
    if (!rideId || !seatsRequested) {
      return next(new ErrorResponse('Please provide ride ID and number of seats', 400));
    }

    // Check if ride exists and is active
    const ride = await Ride.findById(rideId);
    if (!ride) {
      return next(new ErrorResponse('Ride not found', 404));
    }

    if (ride.status !== 'active') {
      return next(new ErrorResponse('This ride is not available for requests', 400));
    }

    // Check if departure time is in future
    if (ride.departureTime <= new Date()) {
      return next(new ErrorResponse('This ride has already departed', 400));
    }

    // Check available seats
    if (seatsRequested > ride.availableSeats) {
      return next(new ErrorResponse('Not enough seats available', 400));
    }

    // Check if user already has a pending request for this ride
    const existingRequest = await Request.findOne({
      ride: rideId,
      traveler: req.user.id,
      status: 'pending'
    });

    if (existingRequest) {
      return next(new ErrorResponse('You already have a pending request for this ride', 400));
    }

    // Create request
    const request = await Request.create({
      ride: rideId,
      traveler: req.user.id,
      driver: ride.driver,
      seatsRequested,
      luggage: luggage || false,
      message,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      request
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get traveler's requests
// @route   GET /api/requests/traveler/myrequests
// @access  Private (Traveler only)
exports.getMyRequests = async (req, res, next) => {
  try {
    if (req.user.role !== 'traveler') {
      return next(new ErrorResponse('Only travelers can access this route', 403));
    }

    const { status } = req.query;
    let query = { traveler: req.user.id };

    if (status) {
      query.status = status;
    }

    const requests = await Request.find(query)
      .populate({
        path: 'ride',
        populate: {
          path: 'driver',
          select: 'name phone vehicleModel'
        }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get driver's ride requests
// @route   GET /api/requests/driver/riderequests
// @access  Private (Driver only)
exports.getRideRequests = async (req, res, next) => {
  try {
    if (req.user.role !== 'driver') {
      return next(new ErrorResponse('Only drivers can access this route', 403));
    }

    const { rideId, status } = req.query;
    let query = { driver: req.user.id };

    if (rideId) {
      query.ride = rideId;
    }

    if (status) {
      query.status = status;
    }

    const requests = await Request.find(query)
      .populate('traveler', 'name phone preferences')
      .populate('ride', 'startLocation destination departureTime')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update request status (accept/reject)
// @route   PUT /api/requests/:id/status
// @access  Private (Driver only)
exports.updateRequestStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      return next(new ErrorResponse('Invalid status. Use "accepted" or "rejected"', 400));
    }

    const request = await Request.findById(req.params.id)
      .populate('ride');

    if (!request) {
      return next(new ErrorResponse('Request not found', 404));
    }

    // Check if user is the driver
    if (request.driver.toString() !== req.user.id) {
      return next(new ErrorResponse('Not authorized to update this request', 401));
    }

    // Check if request is still pending
    if (request.status !== 'pending') {
      return next(new ErrorResponse('Request status cannot be changed', 400));
    }

    // Check ride availability
    const ride = await Ride.findById(request.ride._id);
    
    if (status === 'accepted') {
      // Check if seats are still available
      if (request.seatsRequested > ride.availableSeats) {
        return next(new ErrorResponse('Not enough seats available', 400));
      }

      // Update ride occupancy
      ride.availableSeats -= request.seatsRequested;
      ride.currentOccupancy += request.seatsRequested;
      
      if (ride.availableSeats === 0) {
        ride.status = 'inactive';
      }

      await ride.save();
    }

    // Update request status
    request.status = status;
    await request.save();

    res.status(200).json({
      success: true,
      request
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel request
// @route   PUT /api/requests/:id/cancel
// @access  Private (Traveler only)
exports.cancelRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return next(new ErrorResponse('Request not found', 404));
    }

    // Check if user is the traveler
    if (request.traveler.toString() !== req.user.id) {
      return next(new ErrorResponse('Not authorized to cancel this request', 401));
    }

    // Check if request is still pending
    if (request.status !== 'pending') {
      return next(new ErrorResponse('Only pending requests can be cancelled', 400));
    }

    // Update request status
    request.status = 'cancelled';
    await request.save();

    res.status(200).json({
      success: true,
      message: 'Request cancelled successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get request by ID
// @route   GET /api/requests/:id
// @access  Private
exports.getRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('traveler', 'name phone')
      .populate('driver', 'name phone')
      .populate('ride', 'startLocation destination departureTime vehicleType');

    if (!request) {
      return next(new ErrorResponse('Request not found', 404));
    }

    // Check if user is authorized to view this request
    if (request.traveler._id.toString() !== req.user.id && 
        request.driver._id.toString() !== req.user.id) {
      return next(new ErrorResponse('Not authorized to view this request', 401));
    }

    res.status(200).json({
      success: true,
      request
    });
  } catch (error) {
    next(error);
  }
};