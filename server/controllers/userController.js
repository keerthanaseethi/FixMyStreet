import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Department from "../models/Department.js";
import Issue from "../models/Issue.js";
import { isValidObjectId } from "../utils/validate.js";

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

export const getAdminStats = async (req, res) => {
  try {
    const [issuesByStatus, totalCitizens, totalStaff] = await Promise.all([
      Issue.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      User.countDocuments({ role: "citizen" }),
      User.countDocuments({ role: "staff" }),
    ]);

    const statusCounts = {
      Reported: 0,
      "Under Review": 0,
      Assigned: 0,
      "In Progress": 0,
      Resolved: 0,
      Rejected: 0,
      Withdrawn: 0,
    };
    issuesByStatus.forEach((item) => {
      if (item._id in statusCounts) statusCounts[item._id] = item.count;
    });

    const totalIssues = Object.values(statusCounts).reduce((a, b) => a + b, 0);
    const pendingIssues = statusCounts.Reported;

    return res.status(200).json({
      stats: {
        totalIssues,
        pendingIssues,
        underReviewIssues: statusCounts["Under Review"],
        assignedIssues: statusCounts.Assigned,
        inProgressIssues: statusCounts["In Progress"],
        resolvedIssues: statusCounts.Resolved,
        rejectedIssues: statusCounts.Rejected,
        withdrawnIssues: statusCounts.Withdrawn,
        totalCitizens,
        totalStaff,
        statusCounts,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch admin statistics." });
  }
};

export const getUsers = async (req, res) => {
  try {
    const { role, search = "" } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search.trim()) {
      const q = search.trim();
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .populate("department", "name category")
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: users.length, users });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch users." });
  }
};

export const createStaff = async (req, res) => {
  try {
    const { name, email, password, departmentId } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    let department = null;
    if (departmentId) {
      if (!isValidObjectId(departmentId)) return res.status(400).json({ message: "Invalid department ID." });
      department = await Department.findById(departmentId);
      if (!department) return res.status(404).json({ message: "Department not found." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password: hashedPassword,
      role: "staff",
      department: department ? department._id : null,
      isActive: true,
    });

    const populated = await User.findById(user._id).select("-password").populate("department", "name category");
    return res.status(201).json({ message: "Staff account created successfully.", user: populated });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create staff account." });
  }
};

export const updateStaff = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid user ID." });
    const { name, email, departmentId, isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    if (user.role !== "staff") return res.status(400).json({ message: "Only staff accounts can be updated here." });

    if (email && String(email).toLowerCase().trim() !== user.email) {
      const exists = await User.findOne({ email: String(email).toLowerCase().trim(), _id: { $ne: user._id } });
      if (exists) return res.status(409).json({ message: "Email is already in use." });
      user.email = String(email).toLowerCase().trim();
    }
    if (name !== undefined) user.name = String(name).trim();
    if (isActive !== undefined) user.isActive = Boolean(isActive);

    if (departmentId !== undefined) {
      if (!departmentId) {
        user.department = null;
      } else {
        if (!isValidObjectId(departmentId)) return res.status(400).json({ message: "Invalid department ID." });
        const department = await Department.findById(departmentId);
        if (!department) return res.status(404).json({ message: "Department not found." });
        user.department = department._id;
      }
    }

    await user.save();
    const populated = await User.findById(user._id).select("-password").populate("department", "name category");
    return res.status(200).json({ message: "Staff account updated successfully.", user: populated });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update staff account." });
  }
};

export const toggleUserActive = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid user ID." });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    if (user.role === "admin") {
      return res.status(400).json({ message: "Admin accounts cannot be deactivated here." });
    }
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot change your own account status." });
    }
    user.isActive = !user.isActive;
    await user.save();
    const populated = await User.findById(user._id).select("-password").populate("department", "name category");
    return res.status(200).json({
      message: `Account ${user.isActive ? "activated" : "deactivated"} successfully.`,
      user: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update account status." });
  }
};