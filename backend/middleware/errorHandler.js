module.exports = (err, req, res, next) => {
  // Mongoose schema validation errors.
  if (err && err.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map(
      (item) => item.message
    );

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: messages
    });
  }

  // MongoDB duplicate-key errors.
  if (err && err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";

    return res.status(409).json({
      success: false,
      message: `A record with this ${field} already exists`
    });
  }

  // Invalid MongoDB ObjectId.
  if (err && err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID or value"
    });
  }

  console.error("API error:", err && err.message ? err.message : err);

  return res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};
