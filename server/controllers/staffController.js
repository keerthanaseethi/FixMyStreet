import uploadImage from "../services/uploadImage.js";
import Issue from "../models/Issue.js";

export const getAssignedIssues = async (req, res) => {
  try {
    const { status, category, search = "" } = req.query;
    const filter = { assignedTo: req.user._id };
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (String(search).trim()) {
      const q = String(search).trim();
      const or = [{ title: { $regex: q, $options: "i" } }, { description: { $regex: q, $options: "i" } }, { issueRef: { $regex: q, $options: "i" } }];
      if (q.match(/^[a-fA-F0-9]{24}$/)) or.push({ _id: q });
      filter.$or = or;
    }
    const issues = await Issue.find(filter)
      .populate("reportedBy", "name email")
      .populate("assignedDepartment", "name category")
      .sort({ updatedAt: -1 });
    return res.status(200).json({ count: issues.length, issues });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch assigned issues." });
  }
};

export const getStaffStats = async (req, res) => {
  try {
    const base = { assignedTo: req.user._id };
    const [totalAssigned, inProgress, resolved, reportedAssigned, recentlyUpdated] = await Promise.all([
      Issue.countDocuments(base),
      Issue.countDocuments({ ...base, status: "In Progress" }),
      Issue.countDocuments({ ...base, status: { $in: ["Resolved", "Closed"] } }),
      Issue.countDocuments({ ...base, status: "Assigned" }),
      Issue.find(base).populate("reportedBy", "name").sort({ updatedAt: -1 }).limit(5),
    ]);
    return res.status(200).json({
      stats: {
        totalAssigned,
        newAssignments: reportedAssigned,
        inProgress,
        resolved,
        recentlyUpdated,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch staff statistics." });
  }
};

const canStaffAccessIssue = (issue, userId) => issue.assignedTo && String(issue.assignedTo) === String(userId);

export const getAssignedIssueById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue ID." });
    const issue = await Issue.findById(req.params.id)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .populate("assignedDepartment", "name category")
      .populate("statusHistory.updatedBy", "name role")
      .populate("evidence.beforeWork.uploadedBy", "name role")
      .populate("evidence.afterWork.uploadedBy", "name role");
    if (!issue) return res.status(404).json({ message: "Issue not found." });
    const assignedId = issue.assignedTo?._id || issue.assignedTo;
    if (String(assignedId) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only access issues assigned to you." });
    }
    return res.status(200).json({ issue });
  } catch (error) {
    return res.status(400).json({ message: "Invalid issue ID or request." });
  }
};

export const updateAssignedIssueStatus = async (req, res) => {
  try {
    const { status, note, resolutionDetails } = req.body;
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found." });
    if (!canStaffAccessIssue(issue, req.user._id)) {
      return res.status(403).json({ message: "You can only update issues assigned to you." });
    }

    const allowed = { Assigned: ["In Progress"], "In Progress": ["Resolved"] };
    const nextAllowed = allowed[issue.status] || [];
    if (!nextAllowed.includes(status)) {
      return res.status(400).json({ message: `Invalid status transition from ${issue.status} to ${status}.` });
    }
    if (status === "In Progress" && (!note || !String(note).trim())) {
      return res.status(400).json({ message: "Please add an investigation/progress note when starting work." });
    }
    if (status === "Resolved" && (!note || !String(note).trim())) {
      return res.status(400).json({ message: "A resolution note is required when resolving an issue." });
    }

    issue.status = status;
    issue.statusHistory.push({
      status,
      updatedBy: req.user._id,
      note: (note || "").trim(),
      updatedAt: new Date(),
    });
    if (resolutionDetails !== undefined) issue.resolutionDetails = resolutionDetails;
    if (status === "Resolved" && note && !resolutionDetails) issue.resolutionDetails = String(note).trim();

    await issue.save();
    const populated = await Issue.findById(issue._id)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .populate("assignedDepartment", "name category")
      .populate("statusHistory.updatedBy", "name role")
      .populate("evidence.beforeWork.uploadedBy", "name role")
      .populate("evidence.afterWork.uploadedBy", "name role");
    return res.status(200).json({ message: "Issue status updated successfully.", issue: populated });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update issue status." });
  }
};

export const uploadIssueEvidence = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue ID." });
    const { type, note } = req.body;
    if (!["beforeWork", "afterWork"].includes(type)) {
      return res.status(400).json({ message: "Evidence type must be beforeWork or afterWork." });
    }
    if (!req.file) return res.status(400).json({ message: "Please upload an image file." });

    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found." });
    if (!canStaffAccessIssue(issue, req.user._id)) {
      return res.status(403).json({ message: "You can only upload evidence for issues assigned to you." });
    }
    if (["Resolved", "Rejected", "Withdrawn", "Closed"].includes(issue.status)) {
      return res.status(400).json({ message: "Evidence cannot be uploaded for this issue in its current state." });
    }

    const imageUrl = await uploadImage(req.file.buffer);
    const entry = { url: imageUrl, uploadedBy: req.user._id, note: (note || "").trim(), uploadedAt: new Date() };
    if (!issue.evidence) issue.evidence = { beforeWork: [], afterWork: [] };
    issue.evidence[type].push(entry);
    issue.statusHistory.push({
      status: issue.status,
      updatedBy: req.user._id,
      note: `${type === "beforeWork" ? "Before-work" : "After-work"} evidence uploaded.${note ? ` ${String(note).trim()}` : ""}`,
      updatedAt: new Date(),
    });
    await issue.save();

    const populated = await Issue.findById(issue._id)
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .populate("assignedDepartment", "name category")
      .populate("statusHistory.updatedBy", "name role")
      .populate("evidence.beforeWork.uploadedBy", "name role")
      .populate("evidence.afterWork.uploadedBy", "name role");
    return res.status(200).json({ message: "Evidence uploaded successfully.", issue: populated });
  } catch (error) {
    return res.status(500).json({ message: "Failed to upload evidence." });
  }
};