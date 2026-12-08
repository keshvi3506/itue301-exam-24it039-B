const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Doctor does not exist or is unavailable"
      });
    }

    // Store appointment date at UTC midnight.
    const inputDate = new Date(date);
    const appointmentDate = new Date(
      Date.UTC(
        inputDate.getUTCFullYear(),
        inputDate.getUTCMonth(),
        inputDate.getUTCDate()
      )
    );

    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: "cancelled" }
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This doctor is already booked for this time slot"
      });
    }

    // Calculate fee on the server. Ignore any client-provided fee.
    const fee =
      visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointmentNo =
      "MS" + Date.now() + Math.floor(1000 + Math.random() * 9000);

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
      status: "booked"
    });

    // Populate doctor details for the API response.
    await appointment.populate("doctorId", "name specialization");

    // Emit background event. The listener does not block the response.
    appointmentEvents.emit("appointment-booked", {
      appointmentNo,
      doctorName: doctor.name,
      date: appointmentDate,
      timeSlot
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment
    });
  } catch (error) {
    // The partial unique index also protects against simultaneous bookings.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This doctor is already booked for this time slot"
      });
    }

    next(error);
  }
};

exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user.id
    })
      .populate("doctorId", "name specialization")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      appointments
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot cancel another patient's appointment"
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be cancelled"
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    await appointment.populate("doctorId", "name specialization");

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment
    });
  } catch (error) {
    next(error);
  }
};

exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const statusOrder = [
      "booked",
      "checked-in",
      "in-consultation",
      "completed"
    ];

    if (!statusOrder.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status"
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    const currentIndex = statusOrder.indexOf(appointment.status);
    const requestedIndex = statusOrder.indexOf(status);

    if (requestedIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: "Appointment status must move forward one step at a time"
      });
    }

    appointment.status = status;
    await appointment.save();

    await appointment.populate("doctorId", "name specialization");

    res.status(200).json({
      success: true,
      message: "Appointment status updated",
      appointment
    });
  } catch (error) {
    next(error);
  }
};