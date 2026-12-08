const bcrypt = require("bcryptjs");
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const doctorCache = require("../utils/doctorCache");

exports.getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = doctorCache.get("doctors:all");
    if (cachedDoctors) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({ success: true, doctors: cachedDoctors });
    }
    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    doctorCache.set("doctors:all", doctors);
    res.set("X-Cache", "MISS");
    return res.status(200).json({ success: true, doctors });
  } catch (error) {
    next(error);
  }
};

// Admin creates both a Doctor profile and a matching doctor login account.
exports.createDoctor = async (req, res, next) => {
  let createdDoctor;
  try {
    const { name, specialization, consultationFee, isAvailable = true,
      email, password, phone } = req.body;

    if (!name || !specialization || !email || !password || !phone || consultationFee === undefined) {
      return res.status(400).json({ success: false, message: "Name, specialization, fee, email, password and phone are required" });
    }
    const fee = Number(consultationFee);
    if (!Number.isFinite(fee) || fee < 100 || fee > 5000) {
      return res.status(400).json({ success: false, message: "Consultation fee must be between ₹100 and ₹5000" });
    }
    if (!/^[0-9]{10}$/.test(String(phone))) {
      return res.status(400).json({ success: false, message: "Phone must contain exactly 10 digits" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: "Doctor password must contain at least 6 characters" });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ success: false, message: "A user with this email already exists" });
    }

    createdDoctor = await Doctor.create({
      name: String(name).trim(),
      specialization: String(specialization).trim(),
      consultationFee: fee,
      isAvailable: Boolean(isAvailable)
    });

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: String(phone),
      role: "doctor"
    });

    doctorCache.del("doctors:all");
    return res.status(201).json({ success: true, message: "Doctor and login account created", doctor: createdDoctor });
  } catch (error) {
    if (createdDoctor) await Doctor.findByIdAndDelete(createdDoctor._id).catch(() => {});
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "A user with this email already exists" });
    }
    next(error);
  }
};

// Admin can update the doctor's profile and availability.
exports.adminUpdateDoctor = async (req, res, next) => {
  try {
    const updates = {};
    const allowed = ["name", "specialization", "consultationFee", "isAvailable"];
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) updates[key] = req.body[key];
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: "Provide at least one field to update" });
    }
    if (updates.consultationFee !== undefined) updates.consultationFee = Number(updates.consultationFee);
    if (updates.isAvailable !== undefined && typeof updates.isAvailable !== "boolean") {
      return res.status(400).json({ success: false, message: "isAvailable must be true or false" });
    }
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after", runValidators: true
    });
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found" });
    doctorCache.del("doctors:all");
    return res.status(200).json({ success: true, message: "Doctor updated", doctor });
  } catch (error) {
    next(error);
  }
};

// Kept for the existing doctor-only availability endpoint.
exports.updateDoctor = async (req, res, next) => {
  try {
    const { isAvailable } = req.body;
    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({ success: false, message: "isAvailable must be true or false" });
    }
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isAvailable }, {
      returnDocument: "after", runValidators: true
    });
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found" });
    doctorCache.del("doctors:all");
    return res.status(200).json({ success: true, message: "Doctor availability updated", doctor });
  } catch (error) {
    next(error);
  }
};
