import Department from "../models/Department.js";
import Issue from "../models/Issue.js";
import User from "../models/User.js";
import { isValidObjectId } from "../utils/validate.js";

// Create a department
export const createDepartment = async (req, res) => {
  try {
    const { name, description, category, contactEmail } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        message: "Department name and category are required.",
      });
    }

    const existingByCategory = await Department.findOne({ category });
    if (existingByCategory) {
      return res.status(409).json({
        message: "A department already exists for this category.",
      });
    }

    const existingByName = await Department.findOne({ name: String(name).trim() });
    if (existingByName) {
      return res.status(409).json({
        message: "Department name already exists.",
      });
    }

    const department = await Department.create({
      name: String(name).trim(),
      description,
      category,
      contactEmail,
    });

    return res.status(201).json({
      message: "Department created successfully.",
      department,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Department name or category already exists." });
    }
    return res.status(500).json({
      message: "Failed to create department."
    });
  }
};

// Get all departments
export const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });

    return res.status(200).json({
      count: departments.length,
      departments,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch departments."
    });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid department ID." });
    const { name, description, category, contactEmail } = req.body;
    const department = await Department.findById(req.params.id);
    if (!department) return res.status(404).json({ message: "Department not found." });

    if (category && category !== department.category) {
      const existingByCategory = await Department.findOne({ category, _id: { $ne: department._id } });
      if (existingByCategory) {
        return res.status(409).json({ message: "A department already exists for this category." });
      }
    }

    if (name && String(name).trim() !== department.name) {
      const existingByName = await Department.findOne({ name: String(name).trim(), _id: { $ne: department._id } });
      if (existingByName) {
        return res.status(409).json({ message: "Department name already exists." });
      }
      department.name = String(name).trim();
    }

    if (description !== undefined) department.description = description;
    if (category !== undefined) department.category = category;
    if (contactEmail !== undefined) department.contactEmail = contactEmail;

    await department.save();
    return res.status(200).json({ message: "Department updated successfully.", department });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Department name or category already exists." });
    }
    return res.status(500).json({ message: "Failed to update department." });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid department ID." });
    const department = await Department.findById(req.params.id);
    if (!department) return res.status(404).json({ message: "Department not found." });

    const [issueCount, staffCount] = await Promise.all([
      Issue.countDocuments({ assignedDepartment: department._id }),
      User.countDocuments({ department: department._id, role: "staff" }),
    ]);

    if (issueCount > 0 || staffCount > 0) {
      return res.status(400).json({
        message: "Department cannot be deleted because it is assigned to issues or staff members.",
      });
    }

    await department.deleteOne();
    return res.status(200).json({ message: "Department deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete department." });
  }
};