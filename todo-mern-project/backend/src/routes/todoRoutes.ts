// backend/src/routes/todoRoutes.ts
// Temporary: an in-memory list, replaced by MongoDB in Class 7.
import { Router, type Request, type Response } from "express";

const router = Router();

interface PracticeTodo {
  id: number;
  title: string;
  completed: boolean;
}

let todos: PracticeTodo[] = [
  { id: 1, title: "Learn Express", completed: true },
  { id: 2, title: "Learn MongoDB", completed: false },
];

// GET /api/todos
router.get("/", (_req: Request, res: Response) => {
  res.json({ data: todos });
});

// GET /api/todos/:id
router.get("/:id", (req: Request, res: Response) => {
  const todo = todos.find((t) => t.id === Number(req.params.id));

  if (!todo) {
    res.status(404).json({ message: "Todo not found" });
    return;
  }

  res.json({ data: todo });
});

// POST /api/todos
router.post("/", (req: Request, res: Response) => {
  const { title } = req.body;

  if (!title) {
    res.status(400).json({ message: "Title is required" });
    return;
  }

  const todo: PracticeTodo = { id: Date.now(), title, completed: false };
  todos.push(todo);

  res.status(201).json({ data: todo });
});

export default router;
