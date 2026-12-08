require("dotenv").config();

const connectDB = require("../config/db");
const Doctor = require("../models/Doctor");

const doctors = [
  {
    name: "Dr. Aarav Shah",
    specialization: "Cardiologist",
    consultationFee: 800,
    isAvailable: true
  },
  {
    name: "Dr. Priya Patel",
    specialization: "Dermatologist",
    consultationFee: 600,
    isAvailable: true
  },
  {
    name: "Dr. Rahul Mehta",
    specialization: "Neurologist",
    consultationFee: 1000,
    isAvailable: false
  }
];

const seedDoctors = async () => {
  try {
    await connectDB();

    for (const doctor of doctors) {
      await Doctor.findOneAndUpdate(
        { name: doctor.name },
        { $set: doctor },
        { upsert: true, returnDocument: "after", runValidators: true }
      );
    }

    console.log("Three doctors seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error("Doctor seeding failed:", error.message);
    process.exit(1);
  }
};

seedDoctors();