import authRoutes from "./routes/authRoutes.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import testRoutes from "./routes/testRoutes.js";
import issueRoutes from "./routes/issueRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/api/auth", authRoutes);//authentication routes
app.use("/api/test", testRoutes);//test routes
app.use("/api/issues", issueRoutes);//issue routes
app.use("/api/departments", departmentRoutes);//department routes
app.use("/api/users", userRoutes);//admin/user routes
app.use("/api/staff", staffRoutes);//staff routes
// Test API
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to FixMyStreet API",
    status: "Server is running",
  });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

// Central error handler (keeps responses consistent and avoids leaking internals)
app.use((err, req, res, next) => {
  if (err?.name === "MulterError") {
    const message = err.code === "LIMIT_FILE_SIZE" ? "Image must be 5MB or smaller." : "Invalid file upload.";
    return res.status(400).json({ message });
  }
  if (err?.message === "Only image files are allowed.") {
    return res.status(400).json({ message: err.message });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON request body." });
  }
  if (err?.name === "CastError") {
    return res.status(400).json({ message: "Invalid request identifier." });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ message: "Duplicate record." });
  }
  if (err?.name === "ValidationError") {
    const first = Object.values(err.errors || {})[0]?.message || "Invalid input.";
    return res.status(400).json({ message: first });
  }
  console.error("Unhandled error:", err?.message || err);
  return res.status(500).json({ message: "Internal server error." });
});

// Connect database and start server
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();