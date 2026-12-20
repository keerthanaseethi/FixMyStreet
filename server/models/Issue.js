import mongoose from 'mongoose'

const { Schema, Types } = mongoose

/**
 * Issue schema for FixMyStreet — a beginner-friendly Mongoose model
 *
 * Fields explained:
 *   title            — short headline of the issue, at least 5 characters
 *   description      — detailed explanation, at least 10 characters
 *   category         — one of the five fixed categories (enum)
 *   location         — embedded object with address + geographic coordinates
 *   image            — optional image URL (can be empty)
 *   reportedBy       — reference to the User who created the issue (required)
 *   assignedTo       — reference to the User handling it (optional, e.g. staff/admin)
 *   status           — lifecycle state; default is "Reported"
 *   upvotes          — array of User _ids who upvoted; default empty
 *   resolutionDetails — free text filled in when resolved; optional
 *   timestamps       — Mongoose adds createdAt and updatedAt automatically
 *
 * Validation notes:
 *   - title/description: minlength with clear messages for beginners
 *   - category/status: enum restricts values; Mongoose shows the invalid value
 *   - latitude/longitude: Number with min/max; message explains valid range
 *   - reportedBy/assignedTo: ref to "User"; populate() will load full user docs
 *   - upvotes: array of refs; default [] ensures a clean array even if not provided
 *
 * The model is exported with ES‑module syntax (default export) so it can be
 * imported directly with `import Issue from '../models/Issue.js'`.
 */

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title for the issue.'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a description of the issue.'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters.'],
    },
    category: {
      type: String,
      required: [true, 'Please select a category for the issue.'],
      enum: {
        values: ['Roads', 'Sanitation', 'Water Supply', 'Drainage', 'Streetlights'],
        message: 'Category must be Roads, Sanitation, Water Supply, Drainage, or Streetlights.',
      },
    },
    location: {
      address: {
        type: String,
        required: [true, 'Please provide an address or landmark.'],
        trim: true,
      },
      latitude: {
        type: Number,
        required: [true, 'Latitude is required.'],
        min: [-90, 'Latitude must be between -90 and 90.'],
        max: [90, 'Latitude must be between -90 and 90.'],
      },
      longitude: {
        type: Number,
        required: [true, 'Longitude is required.'],
        min: [-180, 'Longitude must be between -180 and 180.'],
        max: [180, 'Longitude must be between -180 and 180.'],
      },
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    reportedBy: {
      type: Types.ObjectId,
      ref: 'User',
      required: [true, 'Issue must be linked to the reporting user.'],
    },
    assignedTo: {
      type: Types.ObjectId,
      ref: 'User',
      default: null,
    },
    assignedDepartment: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Department",
  default: null,
},
    issueRef: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['Reported', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected', 'Withdrawn', 'Disputed', 'Closed'],
        message: 'Status must be Reported, Under Review, Assigned, In Progress, Resolved, Rejected, Withdrawn, Disputed, or Closed.',
      },
      default: 'Reported',
    },
    upvotes: [
      {
        type: Types.ObjectId,
        ref: 'User',
      },
    ],
    resolutionDetails: {
      type: String,
      trim: true,
      default: '',
    },
    withdrawalReason: {
  type: String,
  trim: true,
  default: '',
},
    citizenConfirmation: {
      status: {
        type: String,
        enum: ['pending', 'confirmed', 'disputed'],
        default: 'pending',
      },
      note: { type: String, default: '' },
      updatedAt: { type: Date, default: null },
      updatedBy: { type: Types.ObjectId, ref: 'User', default: null },
    },
    evidence: {
      beforeWork: [
        {
          url: { type: String, required: true },
          uploadedBy: { type: Types.ObjectId, ref: 'User' },
          note: { type: String, default: '' },
          uploadedAt: { type: Date, default: Date.now },
        },
      ],
      afterWork: [
        {
          url: { type: String, required: true },
          uploadedBy: { type: Types.ObjectId, ref: 'User' },
          note: { type: String, default: '' },
          uploadedAt: { type: Date, default: Date.now },
        },
      ],
    },
  },
  {
    timestamps: true, // automatically add createdAt and updatedAt
  }
);

issueSchema.add({
  statusHistory: [
    {
      status: {
        type: String,
        required: true,
      },
      updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      note: {
        type: String,
        default: "",
      },
      updatedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
});

// Optional: a static helper to find issues reported by a specific user
issueSchema.statics.findByReporter = async function (reporterId) {
  return this.find({ reportedBy: reporterId }).sort({ createdAt: -1 })
}

// Optional: a static helper to find issues by status
issueSchema.statics.findByStatus = async function (status) {
  return this.find({ status }).sort({ createdAt: -1 })
}

const Issue = mongoose.model('Issue', issueSchema)

export default Issue