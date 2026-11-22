# Class 17: Update, Delete & Ownership

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 16 (create and list work, and you have two accounts in Postman)

## What You Will Learn

- The **find, check, then act** pattern — and why the order cannot be swapped.
- Returning **403** on every attempt to touch somebody else's record.
- Why `DELETE` answers **204** with an empty body.
- Filtering, **case-insensitive search**, sorting, and pagination with a `meta` block.
- Running two queries at once with **`Promise.all`**.

---

## Where we are

You can create and list. You cannot edit, complete or delete anything — and the list returns everything at once, which stops being usable at about fifty todos.

By the end of today the API is **finished**. Class 18 only deploys it.

```
src/
├── controllers/todoController.ts   # + getTodoById, updateTodo, deleteTodo; getTodos rewritten
├── validators/todo.validator.ts    # + todoIdValidator, updateTodoValidator, listTodosValidator
├── types/todo.ts                   # + UpdateTodoBody, ListTodosQuery, ListMeta
└── routes/todoRoutes.ts            # + 3 routes
```

---

## 17.1 Find, check, then act

Every route with an `:id` follows the same three steps, in this order:

```
1. FIND    the record by id       → not there?      404
2. CHECK   the owner is you       → somebody else?  403
3. ACT     read / update / delete → then respond
```

```ts
// ---------------------------------------------------------------------------
// GET /api/todos/:id                                                (Class 17)
// ---------------------------------------------------------------------------
export const getTodoById = async (req: Request, res: Response): Promise<void> => {
  try {
    const todo: ITodo | null = await Todo.findById(req.params.id);

    if (!todo) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }

    if (todo.owner.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only view your own todos" });
      return;
    }

    res.status(200).json({ data: todo });
  } catch (error: unknown) {
    console.error("getTodoById error:", error);
    res.status(500).json({ message: "Failed to load todo" });
  }
};
```

### `.toString()` is not optional

```ts
if (todo.owner.toString() !== req.user!.userId) {
```

`todo.owner` is an **ObjectId** object. `req.user!.userId` is a **string** that came out of a JWT payload. Compare them directly and you get:

```ts
todo.owner !== req.user!.userId        // ❌ ALWAYS true — even for the owner
```

An object is never `===` a string, so this check would reject **everybody**, including the rightful owner. Worse is the version where you flip it by accident and it accepts everybody.

`.toString()` turns the ObjectId into its 24-character hex string, and now you are comparing like with like.

> **This is a genuinely common bug**, and it fails in a confusing direction: every request gets 403, including your own, and the code *looks* right. If every ownership check is refusing you, suspect a missing `.toString()` before anything else.

### Why not filter by owner in the query?

You could do this instead:

```ts
const todo = await Todo.findOne({ _id: req.params.id, owner: req.user!.userId });
if (!todo) {
  res.status(404).json({ message: "Todo not found" });
  return;
}
```

One query, and it is genuinely a respectable choice. It is also what a security-conscious team might prefer, because **it never admits the record exists** — somebody else's todo and a non-existent todo both return 404, which reveals nothing.

We use find-then-check because it teaches the distinction the course cares about: **404 means not there, 403 means not yours**. That is clearer to learn from, and it gives the React app a message worth showing.

> **Be ready to discuss this trade-off**, because it is a good viva question. Returning 403 is more helpful and slightly more revealing: an attacker learns that *some* todo with that id exists. Given ids are random 24-character values, that is close to worthless information — but say so deliberately rather than by accident.

---

## 17.2 Update

```ts
// ---------------------------------------------------------------------------
// PUT /api/todos/:id                                                (Class 17)
// ---------------------------------------------------------------------------
export const updateTodo = async (req: Request, res: Response): Promise<void> => {
  try {
    const todo: ITodo | null = await Todo.findById(req.params.id);

    if (!todo) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }

    // Find first, check the owner, THEN change anything. Doing the ownership
    // test after the update would be far too late.
    if (todo.owner.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only edit your own todos" });
      return;
    }

    const { title, description, priority, completed } = req.body as UpdateTodoBody;

    if (title !== undefined) todo.title = title;
    if (description !== undefined) todo.description = description;
    if (priority !== undefined) todo.priority = priority;
    if (completed !== undefined) todo.completed = completed;

    await todo.save();

    res.status(200).json({ data: todo });
  } catch (error: unknown) {
    console.error("updateTodo error:", error);
    res.status(500).json({ message: "Failed to update todo" });
  }
};
```

### The order is the security

Read that comment again, because it is the whole class:

> Find first, check the owner, THEN change anything.

Here is the version that looks tidier and is broken:

```ts
// ❌ Updates first, asks permission afterwards
const todo = await Todo.findByIdAndUpdate(req.params.id, req.body, { new: true });
if (todo && todo.owner.toString() !== req.user!.userId) {
  res.status(403).json({ message: "Not yours" });
  return;
}
```

The 403 is sent, so it *looks* secure. But the write already happened. The attacker has edited your todo and been told off afterwards — and the data is changed in the database. **Check before you write, always.**

### `!== undefined`, not truthiness

```ts
if (completed !== undefined) todo.completed = completed;
```

This matters for exactly the field you would expect to be tricky.

```ts
if (completed) todo.completed = completed;   // ❌ cannot ever un-complete a todo
```

`false` is falsy, so `{"completed": false}` would be silently ignored, and a user could tick a todo off but never un-tick it. The same applies to `{"description": ""}` for clearing a description.

**Use `!== undefined` whenever `false`, `0` or `""` is a legitimate value.** "Was this field sent?" and "is this field truthy?" are different questions.

### `.save()` rather than `findByIdAndUpdate`

We already have the document — we fetched it to check the owner. Modifying and saving it avoids a second round trip, and `.save()` runs schema validation automatically with no `runValidators` option to remember (Class 13).

---

## 17.3 Delete

```ts
// ---------------------------------------------------------------------------
// DELETE /api/todos/:id                                             (Class 17)
// ---------------------------------------------------------------------------
export const deleteTodo = async (req: Request, res: Response): Promise<void> => {
  try {
    const todo: ITodo | null = await Todo.findById(req.params.id);

    if (!todo) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }

    if (todo.owner.toString() !== req.user!.userId) {
      res.status(403).json({ message: "You can only delete your own todos" });
      return;
    }

    await todo.deleteOne();

    // 204 means "done, and there is deliberately nothing to send back".
    res.status(204).send();
  } catch (error: unknown) {
    console.error("deleteTodo error:", error);
    res.status(500).json({ message: "Failed to delete todo" });
  }
};
```

### Why 204 and not 200?

**204 No Content** means "it worked, and there is deliberately nothing in the body." The thing you might describe no longer exists, so there is nothing sensible to return.

Note `res.status(204).send()` — **not** `.json()`. A 204 with a body is a contradiction, and some HTTP clients will refuse to parse it. On the React side (Class 22), the mutation checks the status and never looks at the body.

> **Deleting the same id twice gives 204 then 404.** Is that wrong? Strictly, a purist would argue `DELETE` should be idempotent — same request, same result — and so the second call should also be 204, since the end state is identical. Both designs are defensible. We return 404 because "that todo does not exist" is more useful to a developer than a silent success. Have the argument ready.

### Hard delete versus soft delete

`deleteOne()` removes the document permanently. There is no undo.

Real products often **soft delete** instead: add `deletedAt`, set it rather than removing the record, and filter it out of every query. That gives you an undo, an audit trail, and recovery from a mistake — at the cost of adding `deletedAt: null` to every single query, and a bug that forgets it shows deleted data to users.

We hard delete because it is simpler and a todo is not precious. **Mention soft delete in your future-enhancements slide** — it shows you know the option exists.

---

## 17.4 Blocking an owner change

Class 16 ignored `owner` in the request body. On **update**, we go further and refuse the request outright:

```ts
// Stops a client trying to hand their todo to somebody else.
body("owner").not().exists().withMessage("Owner cannot be changed"),
```

Why the difference? On create, `owner` is simply never read — there is nowhere for it to go, so ignoring it is enough. On update, somebody sending `owner` is **unambiguously trying something**, and silently succeeding at the other fields while quietly dropping that one is confusing. A 400 says plainly: that field is not yours to set.

> **This is the request an attacker tries first** once they realise todos have owners. It is worth a line of validation and a test.

Note it is in the *validator*, not the controller. "This field must not be present" is a statement about the shape of the request — exactly what validators are for.

---

## 17.5 The validators

```ts
import { body, param, query } from "express-validator";

/** Reused by every route with an :id in the path. */
export const todoIdValidator = [
  param("id").isMongoId().withMessage("Invalid todo id"),
];

export const updateTodoValidator = [
  ...todoIdValidator,
  body("title")
    .optional()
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
  body("completed")
    .optional()
    .isBoolean()
    .withMessage("Completed must be true or false")
    .toBoolean(),
  // Stops a client trying to hand their todo to somebody else.
  body("owner").not().exists().withMessage("Owner cannot be changed"),
];
```

### `isMongoId()` saves you from an ugly 500

Without it, `GET /api/todos/banana` reaches `Todo.findById("banana")`, Mongoose cannot cast it to an ObjectId, and it throws a `CastError`. Our global error handler (Class 5) catches that and answers 400 `Invalid ID format` — so it works, but by accident, via an exception.

With `isMongoId()` the request is rejected at the door with a message naming the field. Cleaner, cheaper, and consistent with every other validation error.

The spread, `...todoIdValidator`, reuses the same rule rather than writing it twice.

### `.toBoolean()` matters here

`{"completed": "true"}` — a **string**, which is easy to send by accident from a form. `.isBoolean()` accepts it, and `.toBoolean()` converts it to a real `true`. Without the conversion you store the string `"true"` in a Boolean field, and Mongoose's cast rules will eventually surprise you.

---

## 17.6 Making the list usable

Now the real `getTodos`, replacing Class 16's simple version.

```ts
// ---------------------------------------------------------------------------
// GET /api/todos                                                    (Class 16)
// ?completed=true&priority=high&search=milk&sort=newest&page=1&limit=10
// ---------------------------------------------------------------------------
export const getTodos = async (req: Request, res: Response): Promise<void> => {
  try {
    const { completed, priority, search, sort } = req.query as ListTodosQuery;

    // Start every query from the owner. Everything else only narrows it.
    const filter: QueryFilter<ITodo> = { owner: req.user!.userId };

    if (completed !== undefined) filter.completed = completed === "true";
    if (priority) filter.priority = priority;
    if (search) {
      // "i" makes the match case-insensitive: "MILK" finds "milk".
      filter.title = { $regex: search, $options: "i" };
    }

    const sortOption: Record<string, SortOrder> =
      sort === "oldest"
        ? { createdAt: 1 }
        : sort === "priority"
          ? { priority: 1, createdAt: -1 }
          : { createdAt: -1 };

    const page: number = Number(req.query.page) || 1;
    const limit: number = Number(req.query.limit) || 10;
    const skip: number = (page - 1) * limit;

    // Both queries are independent, so run them at the same time rather than
    // waiting for the first to finish before starting the second.
    const [todos, total] = await Promise.all([
      Todo.find(filter).sort(sortOption).skip(skip).limit(limit),
      Todo.countDocuments(filter),
    ]);

    const totalPages: number = Math.ceil(total / limit);

    const meta: ListMeta = {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };

    res.status(200).json({ data: todos, meta });
  } catch (error: unknown) {
    console.error("getTodos error:", error);
    res.status(200).json({ message: "Failed to load todos" });
  }
};
```

> **Spot the deliberate mistake** in that last `catch` — the status should be **500**, not 200. Fix it as you type. Returning 200 with an error message is exactly the bug Class 8 warned about: the client checks the status, sees success, and tries to read `data` that is not there. Every other `catch` in this file gets it right; compare them.

Add the new types:

```ts
// backend/src/types/todo.ts
export interface UpdateTodoBody {
  title?: string;
  description?: string;
  priority?: TodoPriority;
  completed?: boolean;
}

export interface ListTodosQuery {
  completed?: string;
  priority?: TodoPriority;
  search?: string;
  sort?: "newest" | "oldest" | "priority";
  page?: string;
  limit?: string;
}

/** The pagination block we attach to every list response. */
export interface ListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}
```

And the Mongoose type imports:

```ts
// QueryFilter is Mongoose 9's type for "an object you can pass to .find()".
// (In Mongoose 8 and earlier it was called FilterQuery.)
import type { QueryFilter, SortOrder } from "mongoose";
```

### Building the filter

```ts
const filter: QueryFilter<ITodo> = { owner: req.user!.userId };
```

It **starts** from the owner, and every option only narrows it further. The habit from Class 16, now with the filter growing.

```ts
if (completed !== undefined) filter.completed = completed === "true";
```

`req.query` values are strings, so `completed` is `"true"` or `"false"` — and remember from Class 14 that the string `"false"` is **truthy**. `completed === "true"` is the only correct conversion.

```ts
if (priority) filter.priority = priority;
if (search) filter.title = { $regex: search, $options: "i" };
```

Plain truthiness is fine for these, because `""` should mean "no filter" rather than "match empty".

### The search

```ts
filter.title = { $regex: search, $options: "i" };
```

`$regex` matches **anywhere** in the title, so `milk` finds both "Buy milk" and "Milk the maths homework". `$options: "i"` makes it case-insensitive, so `MILK` works too.

> **Two honest limitations.** First, a `$regex` search cannot use an index, so on a very large collection it scans — MongoDB's **text indexes** are the proper answer at scale. Second, special regex characters from the user are passed through: searching for `.*` matches everything. It is harmless for reading your own todos, but on a public search endpoint you would escape them. Both are worth a sentence in your defence.

### Sorting

```ts
const sortOption: Record<string, SortOrder> =
  sort === "oldest"
    ? { createdAt: 1 }
    : sort === "priority"
      ? { priority: 1, createdAt: -1 }
      : { createdAt: -1 };
```

Three named options, and **anything unrecognised falls back to newest first**. That matters: never pass a user's string straight into a sort object. `sort=newest|oldest|priority` is also enforced by the validator, so the default is a second line of defence.

> **`priority: 1` sorts alphabetically**, which gives high → low → medium. Not what anyone wants. Properly you would store a number (1, 2, 3) alongside the label, or use an aggregation to map it. It is a neat, honest "known limitation" for your report — and exercise 4 asks you to fix it.

### Pagination

```ts
const page: number = Number(req.query.page) || 1;
const limit: number = Number(req.query.limit) || 10;
const skip: number = (page - 1) * limit;
```

`skip` is how many to jump over; `limit` is how many to return.

| page | limit | skip | Returns |
| --- | --- | --- | --- |
| 1 | 10 | 0 | 1st–10th |
| 2 | 10 | 10 | 11th–20th |
| 3 | 5 | 10 | 11th–15th |

The `|| 1` and `|| 10` defaults mean a request with no parameters still works — important, because Class 16's clients did not send any.

> **`skip` gets slow on huge collections**, because MongoDB counts through the skipped documents. Page 10,000 is genuinely expensive. The scalable alternative is **cursor-based pagination** ("give me the 20 after this id"), which is how infinite scroll works. For a todo list, `skip` is entirely correct — but know the name of the thing you would reach for instead.

### `Promise.all`

```ts
const [todos, total] = await Promise.all([
  Todo.find(filter).sort(sortOption).skip(skip).limit(limit),
  Todo.countDocuments(filter),
]);
```

Two queries that do not depend on each other. Written sequentially:

```ts
const todos = await Todo.find(filter)...;      // 40ms
const total = await Todo.countDocuments(filter); // 40ms
// total: 80ms
```

With `Promise.all` both start immediately and you wait for the slower one: **40ms**. This is Class 2's non-blocking lesson paying a dividend — `await` does not mean "wait"; it means "pause this function". Two awaits in a row needlessly serialise work that could overlap.

> **Only for independent work.** If the second query needed a result from the first, `Promise.all` would be wrong. Here, both use the same `filter` and neither needs the other.

Note `countDocuments(filter)` uses the **same filter**, so `total` is "how many match your search", not "how many you own". That is what makes `totalPages` correct while a search is active.

### The `meta` block

```json
{
  "data": [ ... ],
  "meta": { "page": 2, "limit": 10, "total": 23, "totalPages": 3, "hasNextPage": true, "hasPrevPage": true }
}
```

Without this, the React app cannot render pagination — it has ten todos and no idea whether more exist. `hasNextPage` and `hasPrevPage` are computed here precisely so the client does not have to do arithmetic to decide whether to grey out a button. Class 22 uses them directly.

---

## 17.7 The routes, and why order matters

```ts
router.use(requireAuth);

router.get("/", listTodosValidator, validateResult, getTodos);
router.post("/", createTodoValidator, validateResult, createTodo);
router.get("/:id", todoIdValidator, validateResult, getTodoById);
router.put("/:id", updateTodoValidator, validateResult, updateTodo);
router.delete("/:id", todoIdValidator, validateResult, deleteTodo);
```

Plus `listTodosValidator`, which validates the query string:

```ts
export const listTodosValidator = [
  query("completed").optional().isBoolean().withMessage("Completed must be true or false"),
  query("priority").optional().isIn(PRIORITIES).withMessage("Priority must be low, medium or high"),
  query("search").optional().trim().isLength({ max: 100 }).withMessage("Search must be under 100 characters"),
  query("sort").optional().isIn(["newest", "oldest", "priority"]).withMessage("Sort must be newest, oldest or priority"),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be 1 or more").toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100").toInt(),
];
```

> **`limit` is capped at 100 on purpose.** Without a ceiling, `?limit=999999` makes your server load the entire collection into memory to satisfy one request — a one-line denial of service that anybody could find by accident.

### `/:id` must come last

`:id` matches **any** single path segment, including words. So if you add `GET /todos/count` **below** `GET /todos/:id`, Express matches `:id` first with `id = "count"`, and `isMongoId()` rejects it as an invalid todo id.

**Specific paths first, parameters last.** This bites everybody once, usually on a route called `/search` or `/count`, and the error message points at the wrong place entirely.

---

## 17.8 The complete API

The whole thing, finished:

| Method | Path | Auth | Success | Notes |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | — | 200 | Liveness |
| POST | `/api/auth/register` | — | 201 | Returns user + token |
| POST | `/api/auth/login` | — | 200 | Returns user + token |
| GET | `/api/auth/me` | Bearer | 200 | Current user |
| PATCH | `/api/auth/profile` | Bearer | 200 | Name and phone only |
| POST | `/api/auth/change-password` | Bearer | 200 | Needs current password |
| POST | `/api/auth/forgot-password` | — | 200 | Always the same reply |
| POST | `/api/auth/reset-password` | — | 200 | Email + code + new password |
| GET | `/api/todos` | Bearer | 200 | `{ data, meta }` |
| POST | `/api/todos` | Bearer | 201 | Owner from the token |
| GET | `/api/todos/:id` | Bearer | 200 | 403 if not yours |
| PUT | `/api/todos/:id` | Bearer | 200 | 403 if not yours |
| DELETE | `/api/todos/:id` | Bearer | 204 | Empty body |

And the status codes it uses:

| Code | Sent when |
| --- | --- |
| 200 | Normal success |
| 201 | Register, or todo created |
| 204 | Todo deleted |
| 400 | Bad data, bad id, wrong current password, bad reset code |
| 401 | No token, bad token, expired token, wrong login |
| 403 | Valid token, somebody else's todo |
| 404 | No such route, or no such todo |
| 500 | A bug. Read the terminal |

---

## 17.9 The ownership test

**The one thing nobody should skip.** Run it now, and again every time you touch these routes.

With Asha's token, note the `_id` of one of her todos. Then switch to `{{otherToken}}` (Bikash, from Class 16) and send three requests:

| Request as Bikash | Required |
| --- | --- |
| `GET /todos/{asha's id}` | **403** `You can only view your own todos` |
| `PUT /todos/{asha's id}` with `{"title":"Hijacked"}` | **403** `You can only edit your own todos` |
| `DELETE /todos/{asha's id}` | **403** `You can only delete your own todos` |

All three must be 403. Add tests so a collection run checks it forever:

```js
pm.test("403 Forbidden", () => pm.response.to.have.status(403));
```

Then confirm in Atlas that Asha's todo is **unchanged and still there**. A 403 that arrives after the write has happened is not a 403 that protects anything.

> **If any of those three succeeds, your application is not fit to show anyone.** Every user can read and delete every other user's data. This is the single most important test in the course, and it is the one students most often leave out — because with one account it is invisible, and with two it takes thirty seconds.

### The rest of the failures

| Request | Expected |
| --- | --- |
| `GET /todos/not-a-real-id` | 400 `Invalid todo id` |
| `GET /todos/000000000000000000000000` | 404 `Todo not found` |
| `PUT` with `{"owner":"..."}` | 400 `Owner cannot be changed` |
| `PUT` with `{"completed":false}` on a completed todo | 200, and it really is `false` |
| `DELETE` the same id twice | 204, then 404 |
| `?priority=urgent` | 400 |
| `?sort=sideways` | 400 |
| `?limit=99999` | 400 |
| `?search=MILK` | 200, and it finds lowercase "milk" |
| `?page=2&limit=2` with 3 todos | 200, 1 item, `hasPrevPage: true`, `hasNextPage: false` |

That fourth row is worth doing deliberately — it is the `!== undefined` bug from 17.2, and it is the kind of thing a user reports as "I cannot un-tick my todos".

Commit:

```bash
git add .
git commit -m "Add todo update, delete, ownership checks, filtering and pagination"
```

---

## 17.10 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| 403 for everybody, including the owner | Comparing ObjectId to string | Add `.toString()` |
| Anyone can edit anyone's todo | Ownership check missing, or after the write | Find, check, **then** act |
| Todo changed despite a 403 | `findByIdAndUpdate` before the check | Reorder |
| `completed: false` ignored | Truthiness check | Use `!== undefined` |
| `{"completed":"true"}` stored as a string | Missing `.toBoolean()` | Add it to the validator |
| `/todos/count` returns "Invalid todo id" | Defined after `/:id` | Specific routes first |
| `CastError` 500s | Missing `isMongoId()` | Add the validator |
| `totalPages` wrong during a search | `countDocuments` without the filter | Use the same `filter` |
| Page 2 returns the same items as page 1 | `skip` not applied, or computed wrong | `(page - 1) * limit` |
| List takes twice as long as expected | Two sequential `await`s | Use `Promise.all` |
| Search finds nothing with different capitals | Missing `$options: "i"` | Add it |
| 204 response breaks the client | Used `.json()` on a 204 | Use `.send()` |

---

## Practice Exercises

1. **Run the ownership test and document it (15 minutes)** — Perform all three 403 requests, screenshot each, and confirm in Atlas that the todo is untouched. Then write a short paragraph explaining what you tested, why it matters, and why one account could not have revealed the problem. This belongs in your project report and your defence.

2. **A toggle endpoint** — Add `PATCH /api/todos/:id/toggle` that flips `completed` and returns the updated todo. It needs no body. Follow find-check-act, and remember where it must sit relative to `/:id`. Explain in one sentence why `PATCH` is the right method here.

3. **Prove `Promise.all` is faster** — Temporarily rewrite `getTodos` with two sequential `await`s, timing the pair with `Date.now()`. Record the time, restore `Promise.all`, and record it again. Create thirty todos first so the difference is visible. Write down both numbers.

4. **Fix the priority sort** — `priority: 1` sorts alphabetically, giving high → low → medium. Add a `priorityOrder` number field (1 = high, 2 = medium, 3 = low) set whenever priority is written, and sort on that instead. Confirm high priority now comes first. Then write one sentence on what you would have to do to the todos already in your database.

---

## Key Takeaways

- **Find, check, then act.** A 403 sent after the write has already happened protects nothing.
- Compare ownership with **`.toString()`** — an ObjectId is never `===` a string, so without it every check refuses everybody.
- **404 means not there; 403 means not yours.** Filtering by owner in the query (returning 404 for both) is also valid and slightly more private — know the trade-off.
- `DELETE` answers **204 with `.send()`**, not `.json()`. A 204 must have no body.
- Use **`!== undefined`**, not truthiness, whenever `false`, `0` or `""` is a legitimate value — otherwise a todo can be completed but never un-completed.
- Refuse `owner` on update with `body("owner").not().exists()`. It is the first thing an attacker tries.
- **Every query starts from the owner**, and filters only narrow it.
- `$regex` with `$options: "i"` gives case-insensitive search — at the cost of not using an index.
- Always provide a **fallback sort** and **cap `limit`**, or `?limit=999999` is a one-line denial of service.
- **`Promise.all`** for independent queries. Two sequential `await`s double your response time for nothing.
- Send a **`meta` block** so the client can render pagination without doing arithmetic.
- **Specific routes before `/:id`**, or `:id` swallows `/count` and `/search`.
- Next class: **Class 18 — Deploy to Render**: your API gets a public URL and stops being something only you can use.
