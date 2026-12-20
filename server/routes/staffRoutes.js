import express from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import { getAssignedIssues, getStaffStats, getAssignedIssueById, updateAssignedIssueStatus, uploadIssueEvidence } from "../controllers/staffController.js";

const router = express.Router();

router.use(protect, authorizeRoles("staff"));
router.get("/stats", getStaffStats);
router.get("/issues", getAssignedIssues);
router.get("/issues/:id", getAssignedIssueById);
router.patch("/issues/:id/status", updateAssignedIssueStatus);
router.post("/issues/:id/evidence", upload.single("image"), uploadIssueEvidence);

export default router;