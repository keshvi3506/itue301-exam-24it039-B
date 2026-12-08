
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(require("./middleware/requestLogger"));

app.get("/", (req, res) => {
  res.json({ success: true, message: "MediSlot Backend Running" });
});

app.use("/api/v1/auth", require("./routes/authRoutes"));

// Temporary placeholders until we add these routes
app.use("/api/v1/doctors", require("./routes/doctorRoutes"));
app.use("/api/v1/appointments", require("./routes/appointmentRoutes"));

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.use(require("./middleware/errorHandler"));

const startServer = async () => {
  try {
    await connectDB();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`MediSlot server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
