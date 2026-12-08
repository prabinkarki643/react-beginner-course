// backend/src/controllers/authController.ts
// Classes 10–15 — everything about accounts and passwords.
import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import User, { type IUser } from "../models/User";

// How much work bcrypt does per hash. Higher is slower to crack — and slower
// to log in. 10 is the usual balance.
const SALT_ROUNDS = 10;

/**
 * The only shape of a user we ever send to a client.
 *
 * Going through this function — instead of returning the document — means a
 * sensitive field added to the model later cannot leak by accident.
 */
const toPublicUser = (user: IUser) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// ---------------------------------------------------------------------------
// POST /api/auth/register                                           (Class 10)
// ---------------------------------------------------------------------------
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingUser: IUser | null = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ message: "An account with this email already exists" });
      return;
    }

    // Hash before storing. The original password never touches the database.
    const hashedPassword: string = await bcrypt.hash(password, SALT_ROUNDS);

    const user: IUser = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
    });

    res.status(201).json({ data: { user: toPublicUser(user) } });
  } catch (error: unknown) {
    console.error("register error:", error);
    res.status(500).json({ message: "Failed to create account" });
  }
};