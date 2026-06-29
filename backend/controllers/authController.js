const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");

/* REGISTER */
exports.register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      gender,
      emergencyContact,
      emergencyName,
      password,
    } = req.body;

    if (
      !name ||
      !email ||
      !phone ||
      !gender ||
      !emergencyContact ||
      !emergencyName ||
      !password
    ) {
      return next(new ErrorResponse("All fields are required", 400));
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ErrorResponse("User already exists", 400));
    }

    const user = await User.create({
      name,
      email,
      phone,
      gender,
      emergencyContact,
      emergencyName,
      password,
    });

    const token = user.getSignedJwtToken();
    user.password = undefined;

    res.status(201).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/* LOGIN */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ErrorResponse("Email & password required", 400));
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return next(new ErrorResponse("Invalid credentials", 401));
    }

    if (!user.isActive) {
      return next(new ErrorResponse("Account disabled", 401));
    }

    const token = user.getSignedJwtToken();
    user.password = undefined;

    res.status(200).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/* GET ME */
exports.getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
};
