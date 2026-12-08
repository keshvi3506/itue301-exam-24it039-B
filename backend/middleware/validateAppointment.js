const mongoose = require("mongoose");

const allowedSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid doctor ID"
    });
  }

  if (!date || Number.isNaN(Date.parse(date))) {
    return res.status(400).json({
      success: false,
      message: "Valid appointment date is required"
    });
  }

  const appointmentDate = new Date(date);
  const today = new Date();

  const requestedDay = Date.UTC(
    appointmentDate.getUTCFullYear(),
    appointmentDate.getUTCMonth(),
    appointmentDate.getUTCDate()
  );

  const currentDay = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  if (requestedDay < currentDay) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past"
    });
  }

  if (!allowedSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Invalid time slot"
    });
  }

  if (!["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visit type"
    });
  }

  next();
};