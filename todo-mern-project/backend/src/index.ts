// backend/src/index.ts
import express, { type Express, type Request, type Response } from "express";

const app = express();

const PORT = 4005;

app.get("/api/health", (req: Request, res: Response) => {
  return res.json({
    message: "Backend is healthy",
    date: new Date().toDateString(),
  });
});

// A route: when a GET request arrives for "/", run this function.
app.get("/", (_req: Request, res: Response) => {
console.log("running....")
  return res.json({ message: "Hello from the Todo API" });
});


// Start listening. This is the line that makes it a server.
app.listen(PORT,()=>{
    console.log(`Server running on http://localhost:${PORT}`)
})


