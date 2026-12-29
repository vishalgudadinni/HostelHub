
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// Connect to MySQL database
require("./config/db");

// Import routes
const studentsRoutes = require("./routes/students");
const roomsRoutes = require("./routes/rooms");
const allocationsRoutes = require("./routes/allocations");
const paymentsRoutes = require("./routes/payments");
const complaintsRoutes = require("./routes/complaints");
const dashboardRoutes = require("./routes/dashboard");

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/students", studentsRoutes);
app.use("/api/rooms", roomsRoutes);
app.use("/api/allocations", allocationsRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/complaints", complaintsRoutes);
app.use("/api/dashboard", dashboardRoutes);


// Test API route
app.get("/", (req, res) => {
  res.json({
    message: "Hostel Management API is running!",
    database: "MySQL connection initialized"
  });
});

// Server port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
