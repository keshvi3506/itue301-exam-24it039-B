const Doctor = require("../models/Doctor");
const doctorCache = require("../utils/doctorCache");

exports.getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = doctorCache.get("doctors:all");

    if (cachedDoctors) {
      res.set("X-Cache", "HIT");

      return res.status(200).json({
        success: true,
        doctors: cachedDoctors
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();

    doctorCache.set("doctors:all", doctors);

    res.set("X-Cache", "MISS");

    res.status(200).json({
      success: true,
      doctors
    });
  } catch (error) {
    next(error);
  }
};

exports.updateDoctor = async (req, res, next) => {
  try {
    const { isAvailable } = req.body;

    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isAvailable must be true or false"
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isAvailable },
      { returnDocument: "after", runValidators: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    doctorCache.del("doctors:all");

    res.status(200).json({
      success: true,
      message: "Doctor availability updated",
      doctor
    });
  } catch (error) {
    next(error);
  }
};