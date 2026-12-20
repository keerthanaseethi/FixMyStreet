import express from "express";

import {
  createIssue,
  getMyIssues,
  getAllIssues,
  getIssueById,
  toggleUpvote,
  updateIssueStatus,
  assignIssue,
  withdrawIssue,
  confirmResolution,
  disputeResolution,
} from "../controllers/issueController.js";

import { 
    protect,
    authorizeRoles,
} from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
const router = express.Router();

// Submit a new issue
router.post("/", protect, upload.single("image"), createIssue);

// Get all issues (authorized users; withdrawn hidden from citizens)
router.get("/", protect, getAllIssues);

// Get issues reported by the logged-in citizen
router.get("/my-issues", protect, getMyIssues);
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("staff", "admin"),
  updateIssueStatus
);
router.patch(
  "/:id/assign",
  protect,
  authorizeRoles("admin"),
  assignIssue
);
router.patch("/:id/withdraw", protect, withdrawIssue);
router.patch("/:id/confirm-resolution", protect, confirmResolution);
router.patch("/:id/dispute-resolution", protect, disputeResolution);
// Get details of a particular issue (authorized)
router.get("/:id", protect, getIssueById);
router.post("/:id/upvote", protect, toggleUpvote);

export default router;