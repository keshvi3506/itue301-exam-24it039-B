const router = require("express").Router();
const {
  getDoctors,
  createDoctor,
  adminUpdateDoctor,
  updateDoctor
} = require("../controllers/doctorController");
const { authGuard, authorize } = require("../middleware/auth");

// Public doctor directory (cached for 60 seconds).
router.get("/", getDoctors);

// Admin-only doctor management.
router.post("/admin", authGuard, authorize("admin"), createDoctor);
router.patch("/admin/:id", authGuard, authorize("admin"), adminUpdateDoctor);

// Existing doctor-only availability route.
router.patch("/:id", authGuard, authorize("doctor"), updateDoctor);

module.exports = router;
