const router = require("express").Router();

const {
  getDoctors,
  updateDoctor
} = require("../controllers/doctorController");

const { authGuard, authorize } = require("../middleware/auth");

router.get("/", getDoctors);

router.patch(
  "/:id",
  authGuard,
  authorize("doctor"),
  updateDoctor
);

module.exports = router;