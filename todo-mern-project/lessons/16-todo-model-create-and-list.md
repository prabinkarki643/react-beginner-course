# Class 16: The Todo Model, Create & List

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 15 (authentication complete — register, login, me, profile, password reset)

## What You Will Learn

- How one document **refers** to another, with `Schema.Types.ObjectId` and `ref`.
- Why the `owner` must come from the **token**, never from the request body.
- `POST /api/todos`, and `GET /api/todos` **scoped** so you only ever see your own.
- How to apply `requireAuth` once for a whole router.
- How to actually **prove** the scoping works, with two accounts.

---

## Where we are

Authentication is finished. The practice todos from Class 5 are still a plain array in memory, belonging to nobody.

Today the real thing:

```
src/
├── models/
│   └── Todo.ts                     # NEW
├── types/
│   └── todo.ts                     # NEW
├── validators/
│   └── todo.validator.ts           # NEW
├── controllers/
│   └── todoController.ts           # NEW — createTodo, getTodos
└── routes/
    └── todoRoutes.ts               # REPLACED — the real one
```

Delete the practice router from Class 5 — we are replacing it properly.

---

## 16.1 One document pointing at another

A todo belongs to a user. In a document database, you store the user's `_id` inside the todo:

```json
{
  "_id":   "6b02f9d0f74b6293c76b94c3",
  "title": "Buy milk",
  "owner": "6b02f9b3f74b6293c76b94c1"   ← the User's _id
}
```

That single field is the whole feature. "Show me my todos" becomes a query filtered on `owner`, and "you cannot touch that one" becomes a comparison.

In the schema:

```ts
owner: {
  type: Schema.Types.ObjectId,
  ref: "User",
  required: true,
},
```

| Part | Why |
| --- | --- |
| `Schema.Types.ObjectId` | Store a real ObjectId, not a string. MongoDB can index and match it efficiently |
| `ref: "User"` | Records *which* collection it points at. Enables `populate()` |
| `required: true` | A todo with no owner is unreachable — nobody could ever list it |

### `populate()` — and why we do not use it

`ref` lets Mongoose fetch the related document in one step:

```ts
const todo = await Todo.findById(id).populate("owner", "name email");
// todo.owner is now { _id, name, email } instead of just an id
```

It is the closest thing MongoDB has to a SQL `JOIN`, and it is genuinely useful — for an admin screen listing every todo with its owner's name, say.

We do not use it, because **our client already knows who it is**. The React app has the logged-in user from `/auth/me`; sending the same name and email attached to all twenty todos is twenty copies of data it already has. Know the tool, and know when it is waste.

> **An alternative design, for contrast:** store an array of todo ids on the user (`todos: [ObjectId]`). It seems natural — "a user has todos" — and it is usually wrong. Every new todo then means two writes instead of one, and a MongoDB document has a 16 MB ceiling, so a prolific user could eventually hit a hard wall. **Put the reference on the "many" side.** One user, many todos → the reference goes on the todo.

---

## 16.2 The Todo model

```ts
// backend/src/models/Todo.ts
// Class 16 — the Todo model. Every todo belongs to exactly one user.
import mongoose, { Schema, type Document, type Types } from "mongoose";

export type TodoPriority = "low" | "medium" | "high";

export interface ITodo extends Document {
  _id: Types.ObjectId;
  title: string;
  description?: string;
  priority: TodoPriority;
  completed: boolean;
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const todoSchema = new Schema<ITodo>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title must be under 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description must be under 500 characters"],
      default: "",
    },
    priority: {
      type: String,
      enum: {
        values: ["low", "medium", "high"],
        message: "Priority must be low, medium or high",
      },
      default: "medium",
    },
    completed: {
      type: Boolean,
      default: false,
    },
    // The link to the User who created this todo. This single field is what
    // makes "show me MY todos" possible — and what stops one student seeing
    // another student's list.
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Almost every query we run is "this owner's todos, newest first".
// This compound index makes that fast as the collection grows.
//
// Note there is no separate `index: true` on `owner` above: an index that
// starts with `owner` already serves owner-only lookups, so adding one would
// cost writes and disk for nothing.
todoSchema.index({ owner: 1, createdAt: -1 });

const Todo = mongoose.model<ITodo>("Todo", todoSchema);

export default Todo;
```

Everything here is Class 7's toolkit, with two new things.

### The `enum` with a message

```ts
priority: {
  type: String,
  enum: {
    values: ["low", "medium", "high"],
    message: "Priority must be low, medium or high",
  },
  default: "medium",
},
```

`enum` accepts either a plain array or this object form with your own message. Same reasoning as Class 7: write the sentence a human will read.

### The compound index

```ts
todoSchema.index({ owner: 1, createdAt: -1 });
```

Think about the query we will run thousands of times: *find this owner's todos, newest first*.

Without an index, MongoDB reads **every** document in the collection, keeps the matching ones, then sorts them. With 50 todos that is instant. With 50,000 across a class of students it is not.

The index covers both halves: `owner: 1` groups by owner, `createdAt: -1` keeps each owner's todos pre-sorted newest-first. MongoDB walks straight to the right section and reads it in order — no scan, no sort.

> **Why no `index: true` on the `owner` field?** Because this index already starts with `owner`, so it serves `{ owner: ... }` lookups on its own. A second index would cost disk and slow every write for nothing. A compound index starting with field X covers queries on X alone — worth remembering.

### `types/todo.ts`

Separately, the shapes of the request bodies:

```ts
// backend/src/types/todo.ts
// Shapes of the JSON bodies and query strings our Todo routes accept.
// Keeping them here means a controller never has to guess what `req.body` holds.
import type { TodoPriority } from "../models/Todo";

export interface CreateTodoBody {
  title: string;
  description?: string;
  priority?: TodoPriority;
}
```

Note what `CreateTodoBody` does **not** contain: `owner` and `completed`. The client is not allowed to set either. Writing the type this way states that intention in code, and TypeScript will object if a controller tries to read `req.body.owner`.

We will add more to this file in Class 17.

---

## 16.3 Creating a todo

```ts
// backend/src/controllers/todoController.ts
// Classes 16–17 — Todo CRUD, always scoped to the logged-in owner.
//
// The rule that runs through this whole file: the owner comes from the TOKEN,
// never from the request body or the URL. A client cannot ask for somebody
// else's todos, because it never gets to say whose todos it wants.
import type { Request, Response } from "express";
import Todo, { type ITodo } from "../models/Todo";
import type { CreateTodoBody } from "../types/todo";

// ---------------------------------------------------------------------------
// POST /api/todos                                                   (Class 16)
// ---------------------------------------------------------------------------
export const createTodo = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, priority } = req.body as CreateTodoBody;

    const todo: ITodo = await Todo.create({
      title,
      description: description ?? "",
      priority: priority ?? "medium",
      owner: req.user!.userId,
    });

    res.status(201).json({ data: todo });
  } catch (error: unknown) {
    console.error("createTodo error:", error);
    res.status(500).json({ message: "Failed to create todo" });
  }
};
```

### The line that matters

```ts
owner: req.user!.userId,
```

The owner comes from `req.user`, which `requireAuth` set in Class 12 by verifying a **cryptographically signed token**. It did not come from the request body.

Consider the alternative:

```ts
// ❌ Catastrophic
const { title, owner } = req.body;
await Todo.create({ title, owner });
```

Now anyone can create a todo belonging to anybody — or, with the same mistake on the list endpoint, *read* anybody's. The client decides whose data it is touching, which is no security at all.

**By taking the owner from the token, the client never gets to say whose todo it is.** There is no field to tamper with. That is why this is the one sentence at the top of the file.

Note also that `completed` is absent from the create — the schema's `default: false` handles it. A new todo is never already done.

> **`req.user!` is safe here** only because the route puts `requireAuth` in front. The `!` is a promise you keep in `todoRoutes.ts`, not a guarantee the type system can check. Class 12 made this point; this is where it earns its keep.

---

## 16.4 Listing your todos

A simple version today; Class 17 adds filtering, search, sorting and paging.

```ts
// ---------------------------------------------------------------------------
// GET /api/todos                                                    (Class 16)
// ---------------------------------------------------------------------------
export const getTodos = async (req: Request, res: Response): Promise<void> => {
  try {
    // Start every query from the owner. Everything else only narrows it.
    const todos: ITodo[] = await Todo.find({ owner: req.user!.userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({ data: todos });
  } catch (error: unknown) {
    console.error("getTodos error:", error);
    res.status(500).json({ message: "Failed to load todos" });
  }
};
```

One filter, and it is not optional:

```ts
Todo.find({ owner: req.user!.userId })
```

Compare with the version that destroys the app:

```ts
// ❌ Every user sees every todo
Todo.find()
```

That is not a subtle bug. It is the entire privacy of your application, and it is **one missing argument**. It also looks completely fine in testing, right up until a second person registers — which is exactly why section 16.6 exists.

> **The habit to build: start from the owner, then narrow.** Never write `Todo.find()` and add the owner later. Write the owner filter first, every time, and treat anything else as a refinement of it. In Class 17 the filter object grows, and it still *begins* with `owner`.

`.sort({ createdAt: -1 })` puts newest first — `-1` descending, `1` ascending. This is the sort our compound index was built for.

---

## 16.5 Validator and routes

```ts
// backend/src/validators/todo.validator.ts
// Classes 16–17 — rules for the Todo routes.
import { body } from "express-validator";

const PRIORITIES = ["low", "medium", "high"];

export const createTodoValidator = [
  body("title")
    .exists({ checkFalsy: true })
    .withMessage("Title is required")
    .bail()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be between 3 and 100 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description must be under 500 characters"),
  body("priority")
    .optional()
    .isIn(PRIORITIES)
    .withMessage("Priority must be low, medium or high"),
];
```

`PRIORITIES` is declared once and reused by three chains across this class and the next — the same list appearing in the model, so if the allowed values ever change there is exactly one place per file to edit.

Now the router, with a line you have not seen before:

```ts
// backend/src/routes/todoRoutes.ts
// Every todo route needs a logged-in user, so requireAuth is applied once
// here rather than repeated on all five lines.
import { Router } from "express";
import { createTodo, getTodos } from "../controllers/todoController";
import { requireAuth } from "../middleware/auth";
import { validateResult } from "../middleware/validate";
import { createTodoValidator } from "../validators/todo.validator";

const router = Router();

// Applies to every route defined below this line.
router.use(requireAuth);

router.get("/", getTodos);
router.post("/", createTodoValidator, validateResult, createTodo);

export default router;
```

### `router.use(requireAuth)`

A router is a mini-app, so `router.use(...)` works just like `app.use(...)` from Class 5 — it registers middleware for everything **defined below it**.

Every todo route needs a login. Writing `requireAuth` on all five lines would work, and would also mean that one day somebody adds a sixth route, forgets it, and quietly publishes everyone's todos.

With `router.use(requireAuth)` at the top, protection is the **default** for this file. A new route is protected because of where it lives, not because somebody remembered.

> **Position is everything, again.** `router.use(requireAuth)` only guards routes defined *after* it. Put a route above that line and it is wide open — with no visible clue, because the line is right there looking reassuring. Keep it as the first statement after `const router = Router()`.

And mount it in `index.ts`, replacing the Class 5 practice router:

```ts
import todoRoutes from "./routes/todoRoutes";

app.use("/api/auth", authRoutes);
app.use("/api/todos", todoRoutes);
```

---

## 16.6 Prove it — with two accounts

One account proves nothing. Here is the test that matters.

### Set up a second person

In Postman, register **Bikash**:

```json
{ "name": "Bikash Thapa", "email": "bikash@example.com", "password": "secret789", "phone": "9800000002" }
```

Add a **login as Bikash** request that saves his token separately:

```js
// Scripts tab
pm.test("200 OK", () => pm.response.to.have.status(200));
pm.environment.set("otherToken", pm.response.json().data.token);
```

Now you can switch between "me" and "somebody else" by changing one variable. You will use this constantly in Class 17.

### Create todos as each

As Asha (`{{token}}`), create three:

```json
{ "title": "Buy milk", "priority": "high" }
{ "title": "Write lesson notes", "priority": "low", "description": "For class 16" }
{ "title": "Milk the maths homework", "priority": "medium" }
```

**Behaviour:** 201 each time. Look closely at a response:

```json
{
  "data": {
    "_id": "6b02f9d0f74b6293c76b94c3",
    "title": "Buy milk",
    "description": "",
    "priority": "high",
    "completed": false,
    "owner": "6b02f9b3f74b6293c76b94c1",
    "createdAt": "2026-11-22T14:18:56.821Z",
    "updatedAt": "2026-11-22T14:18:56.821Z",
    "__v": 0
  }
}
```

**You never sent `owner`.** The server took it from your token. That is the lesson of this class in one field.

(`__v` is Mongoose's internal version counter. Harmless; ignore it.)

Then, with `{{otherToken}}`, create one as Bikash: `{"title": "Bikash private task"}`.

### The moment of truth

| Request | Expected |
| --- | --- |
| `GET /todos` as Asha | **3** todos, none of them Bikash's |
| `GET /todos` as Bikash | **1** todo, none of them Asha's |

Add a Postman test so this never silently breaks:

```js
// On "GET /todos as Bikash"
pm.test("200 OK", () => pm.response.to.have.status(200));
pm.test("cannot see Asha's todos", () =>
  pm.expect(pm.response.json().data.map(t => t.title)).to.not.include("Buy milk"));
```

### Now break it on purpose

Change the controller to `Todo.find()` — remove the owner filter — and re-run both requests.

**Behaviour:** both users now see **all four** todos. Your test goes red.

Look at it for a moment. One deleted argument, and every user of your application can read every other user's data. There was no error, no warning, and nothing in the terminal. Put the filter back.

> **That is why the two-account test exists.** With one account, `Todo.find()` and `Todo.find({ owner })` are indistinguishable — they return the same thing. The bug is invisible until the moment it matters, and by then it is live.

### The other failures

| Request | Expected |
| --- | --- |
| `POST /todos` with no token | 401 `Authentication required` |
| `GET /todos` with no token | 401 |
| `{"title":"ab"}` | 400 `Title must be between 3 and 100 characters` |
| `{"priority":"urgent","title":"valid title"}` | 400 `Priority must be low, medium or high` |
| `{"title":"Sneaky","owner":"6b02f9b3..."}` | **201 — and check `owner` in the response** |

That last row is today's attack. Send a todo with somebody else's `owner` in the body.

**Behaviour:** 201, and the `owner` in the response is **yours**, not the one you sent. The field was simply never read. No rule rejected it; there was nowhere for it to go.

> Class 17 adds an explicit rule rejecting `owner` on **update**, where the reasoning differs. Here, ignoring it is enough.

Commit:

```bash
git add .
git commit -m "Add Todo model with owner, create and list endpoints"
```

---

## 16.7 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| Every user sees every todo | `Todo.find()` with no owner filter | Add `{ owner: req.user!.userId }` |
| `Todo validation failed: owner: Path 'owner' is required` | `req.user` undefined — route not protected | Check `router.use(requireAuth)` is above the route |
| `Cannot read properties of undefined (reading 'userId')` | Same cause | Same fix |
| `Cast to ObjectId failed for value "undefined"` | `req.user!.userId` is undefined | `requireAuth` did not run |
| Todos created but the list is empty | Owner stored as a string in one place, ObjectId in another | Let Mongoose cast; pass `req.user!.userId` as-is |
| `owner` comes back as the value you sent | You read `owner` from `req.body` | Take it from the token only |
| 401 on every todo route with a valid token | `router.use(requireAuth)` placed after the routes | Move it to the top |
| New route is unexpectedly public | Defined above `router.use(requireAuth)` | Move it below |
| `__v` in responses | Normal Mongoose version key | Ignore it |

---

## Practice Exercises

1. **Add a due date (15 minutes)** — Add an optional `dueDate` to the Todo: a `Date`, not required. Add it to `ITodo`, to `CreateTodoBody`, to `createTodoValidator` (optional, `.isISO8601()`), and to the controller. Create a todo with `"dueDate": "2026-12-25"` and confirm what comes back. Then send `"dueDate": "not-a-date"` and confirm 400.

2. **Count them** — Add `GET /api/todos/count` returning `{ data: { total: n } }` using `Todo.countDocuments(...)`. Scope it to the owner. Verify Asha and Bikash get different numbers. **Careful:** define it *above* any `/:id` route you add in Class 17, or `:id` will match the word "count".

3. **The two-account test, written up** — Perform the `Todo.find()` experiment from 16.6. Screenshot both lists before and after. Then write a short paragraph, as if for an examiner, explaining what the bug was, why one account could never reveal it, and what you changed. This is genuinely strong material for a defence.

4. **Try `populate()`** — Temporarily change `getTodos` to `.populate("owner", "name email")` and look at the response. Write down what `owner` now contains, and two sentences on why we do not keep it: what is duplicated, and where the React app gets that data instead.

---

## Key Takeaways

- A todo refers to its user with **`Schema.Types.ObjectId` + `ref: "User"`**. One field is the whole ownership feature.
- Put the reference on the **"many" side**. An array of todo ids on the user means two writes per todo and a 16 MB ceiling.
- **`owner` comes from the token, never the request body.** The client never gets to say whose data it is touching — there is no field to tamper with.
- **Every query starts from the owner.** `Todo.find()` instead of `Todo.find({ owner })` exposes every user's data, with no error and no warning.
- A **compound index** `{ owner: 1, createdAt: -1 }` serves the query you run constantly — and covers `owner`-only lookups too, so no separate index is needed.
- **`router.use(requireAuth)`** makes protection the default for a whole file, so a future route cannot be left open by forgetfulness. It only guards routes defined **below** it.
- **Test with two accounts.** With one, the most dangerous bug in the application is literally invisible.
- `populate()` is the MongoDB answer to a `JOIN` — know it, and know that sending data the client already has is waste.
- Next class: **Class 17 — Update, Delete & Ownership**: the 403s, and the filtering, searching and paging that make the list usable.
