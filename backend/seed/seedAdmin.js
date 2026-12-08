require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

async function seedAdmin() {
  try {
    await connectDB();
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_PHONE } = process.env;
    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_PHONE) {
      throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_PHONE in backend/.env first");
    }
    if (!/^[0-9]{10}$/.test(ADMIN_PHONE)) throw new Error("ADMIN_PHONE must be exactly 10 digits");
    if (ADMIN_PASSWORD.length < 6) throw new Error("ADMIN_PASSWORD must be at least 6 characters");

    const email = ADMIN_EMAIL.trim().toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) {
      existing.role = "admin";
      existing.name = ADMIN_NAME;
      existing.phone = ADMIN_PHONE;
      existing.password = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await existing.save();
      console.log("Existing account updated to admin successfully");
    } else {
      await User.create({
        name: ADMIN_NAME,
        email,
        password: await bcrypt.hash(ADMIN_PASSWORD, 10),
        phone: ADMIN_PHONE,
        role: "admin"
      });
      console.log("Admin account created successfully");
    }
  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    const mongoose = require("mongoose");
    await mongoose.disconnect();
  }
}
seedAdmin();
