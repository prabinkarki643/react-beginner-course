// backend/src/index.ts
// This import MUST stay at the very top, above our own files. It reads .env
// and puts everything in it onto process.env.
//
// Why first? Because `import` lines run before anything else in this file.
// If we loaded .env further down, every file imported above would already
// have looked at process.env and found it empty.
import "dotenv/config";

import express, {
  type Express,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import todoRoutes from "./routes/todoRoutes";
import authRoutes from "./routes/authRoutes";
import connectDB from "./config/database";
import User from "./models/User";

const app: Express = express();
const PORT: number = Number(process.env.PORT) || 4000;

// --- Middleware ------------------------------------------------------------

// Browsers refuse cross-origin requests unless the server says they are fine.
// We name our React app's address rather than allowing everybody.
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));

// Turns a JSON request body into a JavaScript object on req.body.
// Without this line, req.body is undefined on every POST.
app.use(express.json());

// --- Routes ----------------------------------------------------------------

// A liveness check: cheap, public, and the first thing to try when something
// looks broken. Render uses it to tell whether your service is up.
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Todo API is running" });
});

app.use("/api/todos", todoRoutes);

app.use("/api/auth", authRoutes);

// TEMPORARY — delete after this class.
app.post("/api/test-user", async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const user = await User.create(body);
    res.status(201).json({
      data: user,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(400).json({ message });
  }
});

// --- 404 -------------------------------------------------------------------

// Reached only when no route above matched. Without it, Express sends an HTML
// error page, which confuses a client expecting JSON.
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: "Route not found" });
});

// --- Global error handler --------------------------------------------------

// Four parameters is what marks a function as an error handler in Express.
// It is the safety net for anything a route's try/catch missed.
app.use(
  (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
    console.error("Unhandled error:", err);

    // Mongoose rejected the data against the schema.
    if (err.name === "ValidationError") {
      res.status(400).json({ message: err.message });
      return;
    }

    // An id that is not a valid MongoDB ObjectId reached a query.
    if (err.name === "CastError") {
      res.status(400).json({ message: "Invalid ID format" });
      return;
    }

    res.status(500).json({ message: "Something went wrong on the server" });
  },
);

// --- Start -----------------------------------------------------------------

// Connect to the database FIRST, and only start listening once it worked.
// A server accepting requests it cannot answer is worse than one that has
// not started yet.
//
// There is no .catch() here on purpose: connectDB has its own try/catch and
// shuts the process down itself if the connection fails.
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
