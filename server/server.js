const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

// Load environment variables
dotenv.config({ path: path.join(__dirname, ".env") });

// Keep the app shell available before database credentials are configured.
if (process.env.MONGO_URI) {
  connectDB();
} else {
  console.warn("MONGO_URI is not configured; database-backed features are unavailable.");
}

const app = express();

// ================================
// MIDDLEWARE
// ================================

// Enable CORS
app.use(cors());

// Parse JSON request body
app.use(express.json());

// Parse URL-encoded data
app.use(express.urlencoded({ extended: true }));

// ================================
// API ROUTES
// ================================

app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/users", require("./routes/userRoutes"));

app.use("/api/departments", require("./routes/departmentRoutes"));

app.use("/api/attendance", require("./routes/attendanceRoutes"));

// ================================
// Health route
// ================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Attendance ERP API is running",
    environment: process.env.NODE_ENV || "development",
  });
});

// ================================
// PRODUCTION - SERVE REACT APP
// ================================

if (process.env.NODE_ENV === "production") {
  const clientPath = path.join(__dirname, "../client/dist");

  app.use(express.static(clientPath));

  app.use((req, res) => {
    res.sendFile(path.join(clientPath, "index.html"));
  });
}

// ================================
// GLOBAL ERROR HANDLER
// ================================

app.use((err, req, res, next) => {
  console.error("ERROR:", err);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Server Error",
    stack:
      process.env.NODE_ENV === "production"
        ? undefined
        : err.stack,
  });
});

// ================================
// START SERVER
// ================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Server running in ${
      process.env.NODE_ENV || "development"
    } mode on port ${PORT}`
  );
  console.log(`http://localhost:${PORT}`);
});