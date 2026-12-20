import express from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { getAdminStats, getUsers, createStaff, updateStaff, toggleUserActive } from "../controllers/userController.js";

const router = express.Router();

router.get("/stats", protect, authorizeRoles("admin"), getAdminStats);
router.get("/", protect, authorizeRoles("admin"), getUsers);
router.post("/staff", protect, authorizeRoles("admin"), createStaff);
router.patch("/staff/:id", protect, authorizeRoles("admin"), updateStaff);
router.patch("/:id/active", protect, authorizeRoles("admin"), toggleUserActive);

export default router;