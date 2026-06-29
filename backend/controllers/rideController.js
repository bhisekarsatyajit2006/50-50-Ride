const Ride = require("../models/Ride");
const Request = require("../models/Request");
const ErrorResponse = require("../utils/errorResponse");



/**
 * @desc    Create a ride
 * @route   POST /api/rides
 * @access  Private (Driver only)
 * 
 * 
 * 
 * 
 */



exports.createRide = async (req, res, next) => {
  try {
    const {
      from,
      to,
      date,
      seats,
      price,
      vehicleType,
      vehicleNo,
      notes,
    } = req.body;

    // Validation
    if (
      !from ||
      !to ||
      !date ||
      !seats ||
      !price ||
      !vehicleType ||
      !vehicleNo
    ) {
      return next(
        new ErrorResponse("Please provide all required fields", 400)
      );
    }

    const departureTime = new Date(date);
    if (isNaN(departureTime.getTime())) {
      return next(new ErrorResponse("Invalid date format", 400));
    }

    if (departureTime <= new Date()) {
      return next(
        new ErrorResponse("Departure time must be in the future", 400)
      );
    }

    const ride = await Ride.create({
      driver: req.user._id,

      from: from.trim(),
      to: to.trim(),

      departureTime: departureTime.toISOString(),

      availableSeats: Number(seats),
      pricePerSeat: Number(price),

      vehicleType,
      vehicleNumber: vehicleNo.trim(),

      notes: notes || "",
      currentOccupancy: 0,
      status: "active",
    });

    res.status(201).json({
      success: true,
      message: "Ride created successfully",
      ride,
    });
  } catch (error) {
    console.error("CREATE RIDE ERROR:", error);
    next(error);
  }
};

/**
 * @desc    Get all active rides
 * @route   GET /api/rides
 * @access  Public
 */
exports.getRides = async (req, res, next) => {
  try {
    const rides = await Ride.find({ status: "active" })
      .populate("driver", "name phone rating")
      .sort({ departureTime: 1 });

    res.status(200).json({
      success: true,
      count: rides.length,
      rides,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single ride
 * @route   GET /api/rides/:id
 * @access  Public
 */
exports.getRide = async (req, res, next) => {
  try {
    const ride = await Ride.findById(req.params.id).populate(
      "driver",
      "name phone email rating"
    );

    if (!ride) {
      return next(new ErrorResponse("Ride not found", 404));
    }

    res.status(200).json({
      success: true,
      ride,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update ride
 * @route   PUT /api/rides/:id
 * @access  Private (Driver)
 */
exports.updateRide = async (req, res, next) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return next(new ErrorResponse("Ride not found", 404));
    }

    if (ride.driver.toString() !== req.user._id.toString()) {
      return next(new ErrorResponse("Not authorized", 401));
    }

    Object.assign(ride, req.body);
    await ride.save();

    res.status(200).json({
      success: true,
      ride,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete (cancel) ride
 * @route   DELETE /api/rides/:id
 * @access  Private (Driver)
 */
exports.deleteRide = async (req, res, next) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return next(new ErrorResponse("Ride not found", 404));
    }

    if (ride.driver.toString() !== req.user._id.toString()) {
      return next(new ErrorResponse("Not authorized", 401));
    }

    ride.status = "cancelled";
    await ride.save();

    res.status(200).json({
      success: true,
      message: "Ride cancelled successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get driver's rides
 * @route   GET /api/rides/driver/myrides
 * @access  Private (Driver)
 */
exports.getMyRides = async (req, res, next) => {
  try {
    const rides = await Ride.find({ driver: req.user._id }).sort({
      departureTime: -1,
    });

    res.status(200).json({
      success: true,
      count: rides.length,
      rides,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search rides
 * @route   GET /api/rides/search
 * @access  Public
 */
exports.searchRides = async (req, res, next) => {
  try {
    const { from, to } = req.query;

    const query = { status: "active" };

    if (from) query.from = { $regex: from, $options: "i" };
    if (to) query.to = { $regex: to, $options: "i" };

    const rides = await Ride.find(query)
      .populate("driver", "name rating")
      .sort({ departureTime: 1 });

    res.status(200).json({
      success: true,
      count: rides.length,
      rides,
    });
  } catch (error) {
    next(error);
  }
};
