const jwt = require("jsonwebtoken");
const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");

/**
 * @desc   Protect routes (JWT required)
 */
exports.protect = async (req, res, next) => {
  let token;

  // ✅ Get token from header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // ❌ No token
  if (!token) {
    return next(new ErrorResponse("Not authorized, token missing", 401));
  }

  try {
    // ✅ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Attach user
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return next(new ErrorResponse("User not found", 401));
    }

    req.user = user;
    next();
  } catch (error) {
    return next(new ErrorResponse("Not authorized, token invalid", 401));
  }
};

/**
 * @desc   Role-based authorization
 */
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new ErrorResponse("Login required to access this route", 401)
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `Role ${req.user.role} not authorized for this action`,
          403
        )
      );
    }

    next();
  };
};
