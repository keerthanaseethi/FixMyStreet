import mongoose from 'mongoose'

const { Schema } = mongoose

/**
 * User schema for FixMyStreet — a beginner-friendly Mongoose model
 *
 * Fields explained:
 *   name          — full name, required, trimmed, shows in UI
 *   email         — must be unique and lowercased for consistent lookups
 *   password      — stored hashed later; excluded from JSON output by default
 *   role          — enum controls the three allowed roles; defaults to citizen
 * timestamps      — Mongoose adds createdAt and updatedAt automatically
 *
 * Validation notes:
 *   - name: minlength ensures a reasonable entry; message is clear for beginners
 *   - email: matches a basic email pattern; unique across the collection
 *   - password: minimum 8 chars; select: false hides it from .find()/.findOne() results
 *   - role: enum restricts values; default citizen means new users are regular reporters
 *
 * The model is exported with ES‑module syntax (default export) so it can be
 * imported directly with `import User from '../models/User.js'`.
 */

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your name.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        'Please enter a valid email address.',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password.'],
      minlength: [8, 'Password must be at least 8 characters.'],
      select: false, // never return password in query results
    },
    role: {
      type: String,
      enum: {
        values: ['citizen', 'staff', 'admin'],
        message: 'Role must be citizen, staff, or admin.',
      },
      default: 'citizen',
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // automatically add createdAt and updatedAt
  }
)

// Optional: a helper method for common lookups (kept simple, no hashing)
userSchema.statics.findByEmail = async function (email) {
  return this.findOne({ email: email.toLowerCase() })
}

const User = mongoose.model('User', userSchema)

export default User