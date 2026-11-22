# Class 5: Routes, Middleware & Errors

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 4 (folder structure, `.env` loading as the first import, `/api/health` answering)

## What You Will Learn

- What **middleware** really is, and what `next()` does.
- Why `req.body` is `undefined` until you add one line.
- How to write your own middleware, and how to split routes into their own files.
- What **CORS** is, why the browser blocks you, and how to allow your React app.
- The **404 catch-all** and the **global error handler** — and why order decides whether they work.

---

## Where we are

`index.ts` has a health route and nothing else. Today it gains the plumbing every later class depends on, and reaches almost its final shape.

```
src/
├── index.ts              # middleware, 404, error handler
└── routes/
    └── todoRoutes.ts     # NEW — a temporary practice router
```

The todos today are a plain array in memory. No database until Class 6 — one new idea at a time.

---

## 5.1 Middleware is a queue

In Class 4 you drew the chain: route → validator → middleware → controller. **Middleware** is the name for any function sitting in that queue.

> **The airport analogy.** You do not walk from the door to the aeroplane. You pass check-in, then security, then passport control, then the gate. Each desk does one job and either **waves you through** or **stops you**. If security stops you, you never reach the gate — and the gate never learns you existed.

Every middleware has the same shape:

```ts
(req, res, next) => {
  // do something
  next();   // pass to the next desk
}
```

Two choices, and exactly one must happen:

- **`next()`** — I am done, carry on down the queue.
- **`res.json(...)` / `res.status(...).json(...)`** — I am answering now. The queue stops here.

> **Do neither and the request hangs forever.** The browser spins until it times out, with no error in your terminal. If a request never comes back and nothing is logged, look for a middleware that forgot to call `next()`.

Express runs middleware **in the order you register it**. That is not a detail; it is the whole mechanism, and it is why the order of lines in `index.ts` matters so much.

---

## 5.2 The one line everyone forgets

Try this. Add a temporary route to `index.ts`:

```ts
app.post("/api/test", (req: Request, res: Response) => {
  console.log("Body received:", req.body);
  res.json({ youSent: req.body });
});
```

Send it something. (Postman arrives properly in Class 8; for now, `curl` in a second terminal.)

```bash
curl -X POST http://localhost:4000/api/test \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy milk"}'
```

**Behaviour:** the terminal prints `Body received: undefined`, and the response is `{}`.

Nothing is broken. A request body arrives as a **stream of bytes**, and Express refuses to assume what it is — it could be JSON, a file upload, or a form. You have to say.

Add this before your routes:

```ts
// Turns a JSON request body into a JavaScript object on req.body.
// Without this line, req.body is undefined on every POST.
app.use(express.json());
```

**Behaviour:** the same curl now prints `Body received: { title: 'Buy milk' }` and responds `{"youSent":{"title":"Buy milk"}}`.

`app.use(...)` registers middleware for **every** request. `express.json()` is middleware that reads the body, parses it, and puts the result on `req.body`.

> **This is the single most common beginner bug in Express.** `req.body is undefined` on a POST means one of two things: you forgot `app.use(express.json())`, or the client did not send `Content-Type: application/json`. Check both, in that order.

Delete the test route once you have seen it work.

---

## 5.3 Writing your own middleware

A logger, so you can see every request as it arrives:

```ts
// A tiny logger: runs for every request, then passes it on.
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`${req.method} ${req.url}`);
  next();
});
```

Add `type NextFunction` to your express import:

```ts
import express, {
  type Express,
  type Request,
  type Response,
  type NextFunction,
} from "express";
```

**Behaviour:** visit `/api/health` and the terminal prints `GET /api/health`. Every request now leaves a trace, which makes the next thirteen classes far easier to debug.

A more useful version that also reports how long the work took:

```ts
app.use((req: Request, res: Response, next: NextFunction) => {
  const startedAt = Date.now();

  // "finish" fires once the response has been fully sent.
  res.on("finish", () => {
    const ms = Date.now() - startedAt;
    console.log(`${req.method} ${req.url} → ${res.statusCode} (${ms}ms)`);
  });

  next();
});
```

**Behaviour:** `GET /api/health → 200 (3ms)`.

Notice the shape: it does its work, then calls `next()` **immediately** — it does not wait for the response. The `res.on("finish", ...)` callback runs later, on its own. The request was never held up.

> **We will not keep this logger in the final project**, to keep `index.ts` short. But write it today: middleware stops being mysterious the moment you have written one.

---

## 5.4 Splitting routes out

Routes do not belong in `index.ts`. Express has a `Router` — a mini-app you fill with routes and then mount.

```ts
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
```

Mount it in `index.ts`:

```ts
import todoRoutes from "./routes/todoRoutes";

app.use("/api/todos", todoRoutes);
```

**Behaviour:** `GET http://localhost:4000/api/todos` returns both todos. `GET /api/todos/1` returns one. `GET /api/todos/99` returns `{"message":"Todo not found"}` with status 404.

The paths inside the router are **relative to where it is mounted**. `router.get("/")` becomes `/api/todos`; `router.get("/:id")` becomes `/api/todos/:id`. The router has no idea what prefix it will be given, which is exactly what makes it reusable.

> **Notice `res.status(404).json(...); return;`** — the `return` is not optional. Without it, the function carries on and tries to send a *second* response, and Node throws `Cannot set headers after they are sent to the client`. In Express 5 you will write this pattern on every guard clause. Get used to the shape now.

---

## 5.5 CORS: why the browser blocks you

Your React app runs on `http://localhost:5173`. Your API runs on `http://localhost:4000`. Different ports mean **different origins**, and browsers refuse cross-origin requests by default.

Try it from the browser console on any page:

```js
fetch("http://localhost:4000/api/health").then(r => r.json()).then(console.log)
```

**Behaviour:** an error like `Access to fetch at 'http://localhost:4000/api/health' from origin '...' has been blocked by CORS policy`.

Three things to understand before fixing it:

1. **The browser blocks this, not your server.** Your server answered perfectly — look at your terminal, the request is logged. The browser received the reply and refused to hand it to the JavaScript.
2. **It is a security feature, not a bug.** Without it, any website you visited could quietly make requests to your bank's API using your logged-in session.
3. **`curl` and Postman are unaffected.** They are not browsers and have no same-origin rule. This is why an endpoint can work perfectly in Postman and fail in React — and why "it works in Postman" does not mean CORS is configured.

The fix is to have the server say which origin it trusts:

```ts
import cors from "cors";

// Browsers refuse cross-origin requests unless the server says they are fine.
// We name our React app's address rather than allowing everybody.
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
```

**Behaviour:** the same `fetch` from `localhost:5173` now succeeds.

> **Why not `app.use(cors())` with no options?** That allows **every** website on the internet to call your API from a user's browser. Fine for a public, read-only API; wrong for one holding people's accounts. Naming the origin costs nothing and is the habit to build.

This is why `CLIENT_URL` was in `.env` back in Class 4 — in Class 23 it changes to your real deployed domain, with no code change.

---

## 5.6 The 404 catch-all

What happens on a path nobody defined?

```bash
curl http://localhost:4000/api/nonsense
```

**Behaviour:** a chunk of HTML — `<!DOCTYPE html>...<pre>Cannot GET /api/nonsense</pre>`.

That is Express's default, and it is wrong for us. A React app calling `res.json()` on that gets a parse error, and the real problem (a typo in a URL) is completely hidden.

Add a catch-all **after all your routes**:

```ts
// Reached only when no route above matched. Without it, Express sends an HTML
// error page, which confuses a client expecting JSON.
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: "Route not found" });
});
```

**Behaviour:** the same request now returns `{"message":"Route not found"}` with status 404.

> **Position is everything.** This has no path, so it matches *everything*. Put it above your routes and it swallows your entire API — every request returns 404 and you will stare at perfectly good route code wondering why. It must be the last thing before the error handler.

---

## 5.7 The global error handler

Some failures are not your controller's fault. The database drops, JSON arrives malformed, a library throws. Without a safety net, Express answers with an HTML stack trace — which leaks your file paths to whoever asked.

An error handler is just middleware with **four** parameters. That fourth one is how Express recognises it:

```ts
// Four parameters is what marks a function as an error handler in Express.
// It is the safety net for anything a controller's try/catch missed.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction): void => {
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
});
```

Three things it does, each deliberate:

1. **`console.error`** — the full error, with its stack, goes to *your* terminal. That is where you debug.
2. **Named cases first** — `ValidationError` and `CastError` come from Mongoose (Classes 6–7) and are the client's fault, so they get 400, not 500.
3. **A vague 500 for everything else** — the client is told something went wrong and nothing more. Never send a stack trace to a client: it reveals your folder structure, library versions and sometimes database contents.

> **Why those two `_` parameters?** Even unused, `_req` and `_next` must be there. Express counts the parameters to decide what kind of middleware this is. Remove `_next` and it has three parameters — an ordinary middleware — and it will never be called for errors. This catches people out, so count them.

Test it. Add a route that throws:

```ts
app.get("/api/boom", () => {
  throw new Error("Something exploded");
});
```

**Behaviour:** the response is `{"message":"Something went wrong on the server"}` with status 500, while your terminal shows the full stack trace. Delete the route once you have seen it.

> **One limitation, fixed later.** This catches errors thrown in *synchronous* code. An error inside an `async` function is a rejected Promise, which Express 5 handles — but we will not rely on it. From Class 10, every controller wraps its work in its own `try`/`catch`, which is clearer for learning and lets each one send a sensible message. This handler stays as the last line of defence.

---

## 5.8 The order, which is the lesson

`index.ts` now reads top to bottom as the journey a request takes:

```ts
// backend/src/index.ts
import "dotenv/config";

import express, {
  type Express,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import todoRoutes from "./routes/todoRoutes";

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error(
    "Missing MONGODB_URI or JWT_SECRET.\n" +
      "Copy .env.example to .env and fill both in:  cp .env.example .env"
  );
  process.exit(1);
}

const app: Express = express();
const PORT: number = Number(process.env.PORT) || 4000;

// --- Middleware ---
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

// --- Routes ---
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Todo API is running" });
});

app.use("/api/todos", todoRoutes);

// --- 404 (after every route) ---
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: "Route not found" });
});

// --- Error handler (always last) ---
app.use((err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error("Unhandled error:", err);

  if (err.name === "ValidationError") {
    res.status(400).json({ message: err.message });
    return;
  }

  if (err.name === "CastError") {
    res.status(400).json({ message: "Invalid ID format" });
    return;
  }

  res.status(500).json({ message: "Something went wrong on the server" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

Learn this running order:

| Position | What | Why there |
| --- | --- | --- |
| 1 | `cors` | Must run before anything answers |
| 2 | `express.json()` | Routes need `req.body` to already exist |
| 3 | Your routes | The actual work |
| 4 | 404 catch-all | Only if nothing above matched |
| 5 | Error handler | Four parameters, always last |

Commit:

```bash
git add .
git commit -m "Add CORS, JSON parsing, routers, 404 and error handling"
```

---

## 5.9 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| `req.body` is `undefined` | No `express.json()`, or no `Content-Type` header | Add the middleware; send the header |
| Every route returns 404 | 404 catch-all registered above the routes | Move it below them |
| Error handler never runs | It has three parameters | It needs four, including `_next` |
| `Cannot set headers after they are sent` | Two responses in one handler | Add `return` after every early `res.…` |
| Request hangs, nothing logged | A middleware called neither `next()` nor `res.…` | Find it and call one |
| CORS error in browser, fine in Postman | Normal — Postman has no origin rule | Configure `cors` with your `CLIENT_URL` |
| CORS error even with `cors` set up | `CLIENT_URL` does not exactly match | `http` vs `https`, trailing slash, wrong port |
| Routes in the router 404 | Mounted at the wrong prefix | Check `app.use("/api/todos", ...)` and the paths inside |

---

## Practice Exercises

1. **A request counter (10 minutes)** — Write middleware that keeps a running total of requests and logs `Request #7: GET /api/health`. Register it above your routes. Then move it *below* them and explain what changes and why.

2. **A guard that stops the queue** — Write middleware that looks for a header `x-api-key`. If it is missing, respond 401 with `{ message: "API key required" }`; if present, call `next()`. Apply it to `/api/todos` only, with `app.use("/api/todos", yourGuard, todoRoutes)`. Test both cases with curl's `-H` flag.

3. **Finish the practice router** — Add `PUT /api/todos/:id` (update the title, 404 if no such id) and `DELETE /api/todos/:id` (remove it, respond **204** with no body). Check with curl that the delete really returns 204 and an empty body, and that deleting the same id twice gives 404 the second time.

4. **Break the order on purpose** — Move the 404 catch-all to just above `app.use("/api/todos", todoRoutes)`. Try to fetch a todo. Write down what happens and, in one sentence, why. Put it back.

---

## Key Takeaways

- **Middleware is a queue.** Each function either calls `next()` or sends a response. Doing neither hangs the request with no error.
- **`app.use(express.json())` is required** for `req.body` to exist on a POST. This is the most common beginner bug in Express.
- `app.use(path, router)` mounts a router; paths inside it are relative to that prefix.
- Always `return` after an early `res.status(...).json(...)`, or you will meet `Cannot set headers after they are sent`.
- **CORS is enforced by the browser, not your server.** Name your `CLIENT_URL` rather than allowing everyone. "It works in Postman" proves nothing about CORS.
- The **404 catch-all** goes after every route; the **error handler** has four parameters and goes last.
- Never send a stack trace to a client. Log it, and answer with a vague 500.
- Next class: **Class 6 — MongoDB Atlas & Mongoose**: the in-memory array disappears, and data finally survives a restart.
