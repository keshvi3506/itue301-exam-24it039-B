require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// Global request logger
app.use(require("./middleware/requestLogger"));

// Register the reminder listener once when the server starts.
require("./listeners/reminderListener");

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MediSlot API is running"
  });
});

// API routes
app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1/doctors", require("./routes/doctorRoutes"));
app.use("/api/v1/appointments", require("./routes/appointmentRoutes"));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// Global error handler must be last.
app.use(require("./middleware/errorHandler"));

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`MediSlot server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();