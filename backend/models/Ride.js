const mongoose = require("mongoose");

const rideSchema = new mongoose.Schema(
  {
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    from: {
      type: String,
      required: true,
      trim: true,
    },

    to: {
      type: String,
      required: true,
      trim: true,
    },

    departureTime: {
      type: String,
      required: true,
    },

    availableSeats: {
      type: Number,
      required: true,
      min: 1,
    },

    pricePerSeat: {
      type: Number,
      required: true,
      min: 0,
    },

    vehicleType: {
      type: String,
      enum: ["Car", "Bike"],
      required: true,
    },

    vehicleNumber: {
      type: String,
      required: true,
    },

    currentOccupancy: {
      type: Number,
      default: 0,
    },

    notes: {
      type: String,
    },

    status: {
      type: String,
      enum: ["active", "cancelled", "completed"],
      default: "active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ride", rideSchema);
