// backend/src/config/database.ts
// Class 6 — connecting to MongoDB Atlas with Mongoose.
import mongoose from "mongoose";

/**
 * Opens the single, shared connection to MongoDB.
 *
 * Mongoose keeps one connection pool for the whole process, so we call this
 * once at start-up (from index.ts) and every model uses it afterwards.
 */
const connectDB = async (): Promise<void> => {
  try {
    const mongoURI: string = process.env.MONGODB_URI || "";

    if (!mongoURI) {
      throw new Error("MONGODB_URI is not defined in environment variables");
    }

    await mongoose.connect(mongoURI);
    console.log("MongoDB connected successfully");
  } catch (error: unknown) {
    // `error` is typed `unknown` because anything can be thrown in JavaScript,
    // not just an Error. This checks before reading .message.
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("MongoDB connection failed:", message);

    // Stop the whole process. An API with no database cannot answer a single
    // useful request, so starting up anyway would only hide the problem.
    // Exit code 1 means "finished because something went wrong".
    process.exit(1);
  }
};

export default connectDB;