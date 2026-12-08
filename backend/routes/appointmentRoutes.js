const router = require("express").Router();

const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
} = require("../controllers/appointmentController");

const { authGuard, authorize } = require("../middleware/auth");

const validateAppointment = require("../middleware/validateAppointment");

router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  bookAppointment
);

router.get(
  "/my",
  authGuard,
  authorize("patient"),
  getMyAppointments
);

router.patch(
  "/:id/cancel",
  authGuard,
  authorize("patient"),
  cancelAppointment
);

router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor"),
  updateAppointmentStatus
);

module.exports = router;