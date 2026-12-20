import uploadImage from "../services/uploadImage.js";
import Issue from "../models/Issue.js";
import User from "../models/User.js";
import Department from "../models/Department.js";
import mongoose from "mongoose";
import { isValidObjectId } from "../utils/validate.js";

const generateIssueRef = () => {
  const d = new Date();
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).toUpperCase().slice(2, 7);
  return `FMS-${ymd}-${rand}`;
};

// Create a new infrastructure issue
export const createIssue = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      address,
      latitude,
      longitude,
    } = req.body;

    // Validate required fields
    if (
      !title ||
      !description ||
      !category ||
      !address ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required issue details.",
      });
    }
    let imageUrl = "";

if (req.file) {
  imageUrl = await uploadImage(req.file.buffer);
}

    let issueRef = generateIssueRef();
    for (let i = 0; i < 5; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      const exists = await Issue.findOne({ issueRef });
      if (!exists) break;
      issueRef = generateIssueRef();
    }

    // Create issue in MongoDB
    const issue = await Issue.create({
      issueRef,
      title,
      description,
      category,
      location: {
        address,
        latitude,
        longitude,
      },
      reportedBy: req.user._id,
      image: imageUrl,
      statusHistory: [{
        status: "Reported",
        updatedBy: req.user._id,
        note: "Issue reported by citizen.",
        updatedAt: new Date(),
      }],
    });

    return res.status(201).json({
      message: "Issue reported successfully!",
      issue,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to report issue."
    });
  }
};

// Get issues reported by the logged-in citizen
export const getMyIssues = async (req, res) => {
  try {
    const issues = await Issue.find({
      reportedBy: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: issues.length,
      issues,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve your issues."
    });
  }

};
 // Get all issues (authorized)
export const getAllIssues = async (req, res) => {
  try {
    const { category, status, page = 1, limit = 10, search = "", startDate, endDate } = req.query;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (status) {
      filter.status = status;
    }

    // Citizens should not see withdrawn issues from other users
    if (req.user?.role !== "admin" && req.user?.role !== "staff") {
      if (filter.status === "Withdrawn") {
        return res.status(200).json({ totalIssues: 0, currentPage: 1, totalPages: 0, issues: [] });
      }
      filter.status = filter.status || { $ne: "Withdrawn" };
    }

    if (search && String(search).trim()) {
      const q = String(search).trim();
      const or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { issueRef: { $regex: q, $options: "i" } },
      ];
      if (mongoose.Types.ObjectId.isValid(q)) {
        or.push({ _id: q });
      }
      filter.$or = or;
    }

    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      if ((start && Number.isNaN(start.getTime())) || (end && Number.isNaN(end.getTime()))) {
        return res.status(400).json({ message: "Invalid date filter." });
      }
      filter.createdAt = {};
      if (start) filter.createdAt.$gte = start;
      if (end) { end.setHours(23, 59, 59, 999); filter.createdAt.$lte = end; }
    }

    const skip = (Number(page) - 1) * Number(limit);

    const issues = await Issue.find(filter)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .populate("assignedDepartment", "name category")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const totalIssues = await Issue.countDocuments(filter);

    return res.status(200).json({
      totalIssues,
      currentPage: Number(page),
      totalPages: Math.ceil(totalIssues / Number(limit)),
      issues,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve issues."
    });
  }
};

// Get a single issue by ID
export const getIssueById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue ID." });
    const issue = await Issue.findById(req.params.id)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .populate("assignedDepartment", "name category")
      .populate("statusHistory.updatedBy", "name role")
      .populate("evidence.beforeWork.uploadedBy", "name role")
      .populate("evidence.afterWork.uploadedBy", "name role");

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    return res.status(200).json({ issue });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid issue ID or request.",
    });
  }
};

 // Upvote or remove an upvote from an issue
export const toggleUpvote = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue ID." });
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    const userId = req.user._id;

    // Check whether the user already upvoted
    const alreadyUpvoted = issue.upvotes.some(
      (id) => id.toString() === userId.toString()
    );

    if (alreadyUpvoted) {
      // Remove existing upvote
      issue.upvotes = issue.upvotes.filter(
        (id) => id.toString() !== userId.toString()
      );
    } else {
      // Add new upvote
      issue.upvotes.push(userId);
    }

    await issue.save();

    return res.status(200).json({
      message: alreadyUpvoted
        ? "Upvote removed successfully."
        : "Issue upvoted successfully.",
      upvoteCount: issue.upvotes.length,
      hasUpvoted: !alreadyUpvoted,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update upvote."
    });
  }
};

const ADMIN_TRANSITIONS = {
  Reported: ["Under Review", "Rejected"],
  "Under Review": ["Assigned", "Rejected"],
  Assigned: ["Under Review", "Rejected"],
  "In Progress": ["Under Review", "Rejected"],
  Resolved: ["Closed"],
  Disputed: ["Under Review", "Assigned", "In Progress", "Rejected", "Closed"],
  Rejected: [],
  Withdrawn: [],
  Closed: [],
};

// Update the status of an issue
export const updateIssueStatus = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue ID." });
    const { status, resolutionDetails, note } = req.body;

    const allowedStatuses = [
      "Under Review",
      "Assigned",
      "In Progress",
      "Resolved",
      "Rejected",
      "Closed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid issue status.",
      });
    }

    if (status === "Rejected" && (!note || !String(note).trim())) {
      return res.status(400).json({ message: "A reason is required when rejecting an issue." });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    if (issue.status === "Withdrawn") {
      return res.status(400).json({ message: "Withdrawn issues cannot be updated." });
    }

    const allowedNext = ADMIN_TRANSITIONS[issue.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({ message: `Invalid status transition from ${issue.status} to ${status}.` });
    }

    if (status === "Assigned" && (!issue.assignedDepartment || !issue.assignedTo)) {
      return res.status(400).json({ message: "Assign a department and staff member before setting status to Assigned." });
    }

    // Record the status update
    issue.statusHistory.push({
      status,
      updatedBy: req.user._id,
      note: (note || "").trim(),
      updatedAt: new Date(),
    });

    // Update the current status
    issue.status = status;

    if (resolutionDetails !== undefined) {
      issue.resolutionDetails = resolutionDetails;
    }

    await issue.save();

    return res.status(200).json({
      message: "Issue status updated successfully.",
      currentStatus: issue.status,
      statusHistory: issue.statusHistory,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update issue status."
    });
  }
};// Assign an issue to a department and staff member
export const assignIssue = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue ID." });
    const { departmentId, staffId } = req.body;

    if (!departmentId || !staffId) {
      return res.status(400).json({ message: "Department ID and staff ID are required." });
    }
    if (!isValidObjectId(departmentId) || !isValidObjectId(staffId)) {
      return res.status(400).json({ message: "Invalid department or staff ID." });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    if (["Resolved", "Rejected", "Withdrawn", "Closed"].includes(issue.status)) {
      return res.status(400).json({ message: "This issue cannot be assigned in its current state." });
    }

    const department = await Department.findById(departmentId);

    if (!department) {
      return res.status(404).json({
        message: "Department not found.",
      });
    }

    const staff = await User.findById(staffId);

    if (!staff || staff.role !== "staff") {
      return res.status(400).json({
        message: "Please provide a valid staff account.",
      });
    }

    if (staff.isActive === false) {
      return res.status(400).json({ message: "The selected staff account is inactive." });
    }

    if (department.category !== issue.category) {
      return res.status(400).json({
        message: "Department category does not match the issue category.",
      });
    }

    if (staff.department && String(staff.department) !== String(department._id)) {
      return res.status(400).json({ message: "Selected staff member does not belong to the selected department." });
    }

    issue.assignedDepartment = departmentId;
    issue.assignedTo = staffId;
    issue.status = "Assigned";

    issue.statusHistory.push({
      status: "Assigned",
      updatedBy: req.user._id,
      note: `Assigned to ${department.name}.`,
      updatedAt: new Date(),
    });

    await issue.save();

    const populated = await Issue.findById(issue._id)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .populate("assignedDepartment", "name category");

    return res.status(200).json({
      message: "Issue assigned successfully.",
      issue: populated,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to assign issue."
    });
  }
};
// Withdraw an issue reported by the logged-in citizen
export const withdrawIssue = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue ID." });
    const { reason } = req.body;

    // Validate withdrawal reason
    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "Please provide a reason for withdrawing the issue.",
      });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        message: "Issue not found.",
      });
    }

    // Ensure the logged-in citizen owns this issue
    if (issue.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to withdraw this issue.",
      });
    }

    // Only allow withdrawal before assignment
    if (
      issue.assignedTo ||
      issue.assignedDepartment ||
      !["Reported", "Under Review"].includes(issue.status)
    ) {
      return res.status(400).json({
        message: "This issue cannot be withdrawn because it has already been assigned or processed.",
      });
    }

    // Update issue status and save withdrawal reason
    issue.status = "Withdrawn";
    issue.withdrawalReason = reason.trim();

    // Record withdrawal in progress history
    issue.statusHistory.push({
      status: "Withdrawn",
      updatedBy: req.user._id,
      note: `Issue withdrawn by citizen. Reason: ${reason.trim()}`,
      updatedAt: new Date(),
    });

    await issue.save();

    return res.status(200).json({
      message: "Issue withdrawn successfully.",
      issue,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to withdraw issue."
    });
  }
};

export const confirmResolution = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue ID." });
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found." });
    if (String(issue.reportedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only confirm your own reported issues." });
    }
    if (issue.status !== "Resolved") {
      return res.status(400).json({ message: "Only resolved issues can be confirmed." });
    }
    if (issue.citizenConfirmation?.status === "confirmed" || issue.citizenConfirmation?.status === "disputed") {
      return res.status(400).json({ message: "This resolution has already been reviewed by you." });
    }

    issue.status = "Closed";
    issue.citizenConfirmation = { status: "confirmed", note: "", updatedAt: new Date(), updatedBy: req.user._id };
    issue.statusHistory.push({ status: "Closed", updatedBy: req.user._id, note: "Citizen confirmed the resolution.", updatedAt: new Date() });
    await issue.save();
    return res.status(200).json({ message: "Resolution confirmed successfully.", issue });
  } catch (error) {
    return res.status(500).json({ message: "Failed to confirm resolution." });
  }
};

export const disputeResolution = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue ID." });
    const { reason } = req.body;
    if (!reason || !String(reason).trim()) {
      return res.status(400).json({ message: "Please provide a reason for disputing the resolution." });
    }
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found." });
    if (String(issue.reportedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only dispute your own reported issues." });
    }
    if (issue.status !== "Resolved") {
      return res.status(400).json({ message: "Only resolved issues can be disputed." });
    }
    if (issue.citizenConfirmation?.status === "confirmed" || issue.citizenConfirmation?.status === "disputed") {
      return res.status(400).json({ message: "This resolution has already been reviewed by you." });
    }

    issue.status = "Disputed";
    issue.citizenConfirmation = { status: "disputed", note: String(reason).trim(), updatedAt: new Date(), updatedBy: req.user._id };
    issue.statusHistory.push({ status: "Disputed", updatedBy: req.user._id, note: `Citizen disputed resolution: ${String(reason).trim()}`, updatedAt: new Date() });
    await issue.save();
    return res.status(200).json({ message: "Resolution dispute submitted successfully.", issue });
  } catch (error) {
    return res.status(500).json({ message: "Failed to dispute resolution." });
  }
};