// backend/src/models/User.ts
// Class 7 — the User model.
import mongoose, { Schema, type Document, type Types } from "mongoose";

export type UserRole = "user" | "admin";

/**
 * The shape of one user document, for TypeScript.
 *
 * We spell out `_id` because Mongoose's base Document type leaves it loose;
 * naming it here means `user._id` is properly typed everywhere else.
 */
export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name must be under 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      // Never send the hash back by accident. Queries that genuinely need it
      // (login, change-password) must ask for it: .select("+password")
      select: false,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  // Adds createdAt and updatedAt, maintained by Mongoose.
  { timestamps: true }
);

const User = mongoose.model<IUser>("User", userSchema);

export default User;