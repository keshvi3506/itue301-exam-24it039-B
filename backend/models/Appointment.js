const mongoose = require("mongoose");

const slots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: true,
      unique: true
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    timeSlot: {
      type: String,
      enum: slots,
      required: true
    },
    visitType: {
      type: String,
      enum: ["in-person", "video"],
      default: "in-person"
    },
    fee: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: [
        "booked",
        "checked-in",
        "in-consultation",
        "completed",
        "cancelled"
      ],
      default: "booked"
    }
  },
  { timestamps: true }
);


appointmentSchema.index({ patientId: 1, date: -1 });

// Prevent two active bookings for the same doctor/date/slot,
// while allowing a cancelled slot to be booked again.
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["booked", "checked-in", "in-consultation"] }
    }
  }
);

module.exports = mongoose.model("Appointment", appointmentSchema);