// backend/routes/rides.js
const express = require("express");
const router = express.Router();

const {
  createRide,
  getRides,
  getRide,
  updateRide,
  deleteRide,
  getMyRides,
  searchRides,
} = require("../controllers/rideController");

const { protect, authorize } = require("../middleware/auth");

/**
 * =========================
 * PUBLIC ROUTES
 * =========================
 */

// Get all active rides (for travelers)
router.get("/", getRides);

// Search rides
router.get("/search", searchRides);

/**
 * =========================
 * PROTECTED ROUTES
 * =========================
 */

// Create ride (Driver only)
router.post("/", protect, authorize("driver"), createRide);

// Get logged-in driver's rides
router.get(
  "/driver/myrides",
  protect,
  authorize("driver"),
  getMyRides
);

// Update ride
router.put(
  "/:id",
  protect,
  authorize("driver"),
  updateRide
);

// Delete (cancel) ride
router.delete(
  "/:id",
  protect,
  authorize("driver"),
  deleteRide
);

/**
 * =========================
 * PUBLIC SINGLE RIDE (KEEP LAST)
 * =========================
 */

// Get single ride details
router.get("/:id", getRide);

module.exports = router;
