
import express from "express";
import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Accessible to any logged-in user
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "Authentication successful!",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// Accessible only to admins
router.get(
  "/admin",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome, Admin!",
    });
  }
);

export default router;
