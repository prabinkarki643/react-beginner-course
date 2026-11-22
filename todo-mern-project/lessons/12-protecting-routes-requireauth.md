# Class 12: Protecting Routes

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 11 (login returns a token, and your Postman `{{token}}` fills in automatically)

## What You Will Learn

- The **`Authorization: Bearer <token>`** header, and why it is spelled exactly that way.
- How to write **`requireAuth`**, and how it attaches `req.user` for every controller after it.
- How to teach TypeScript about a property Express has never heard of.
- `GET /api/auth/me`, and why it exists when the token already holds the id.
- **401 versus 403**, properly — and `requireRole` for admin-only routes.

---

## Where we are

Your users have tokens. Your server does not look at them. Every route is still wide open.

Today:

```
src/
├── middleware/
│   └── auth.ts                   # NEW — requireAuth, requireRole
├── types/
│   └── express.d.ts              # NEW — teaches TypeScript about req.user
├── controllers/authController.ts # + getMe
└── routes/authRoutes.ts          # + GET /me
```

---

## 12.1 How a token travels

The token goes in a header. The format is fixed by convention, and it is fussy:

```http
GET /api/todos HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Three parts, each of which people get wrong:

| Part | Must be |
| --- | --- |
| Header name | `Authorization` — one word, American spelling, no "e" |
| Scheme | `Bearer`, capital B, then **exactly one space** |
| Token | The whole thing, no quotes, no `Bearer` repeated |

> **"Bearer" means what it says.** The holder of this token is treated as its owner — no questions asked, exactly like cash. There is nothing in a bearer token tying it to a particular person or device. Whoever has it, is you. That is why it must travel over HTTPS in production (Class 18) and why it must never be logged.

### Why a header, and not a cookie or the body?

- **Not the body** — `GET` and `DELETE` requests have no body.
- **Not the query string** — `?token=...` ends up in server logs, browser history and the `Referer` header sent to other sites. Tokens must not be written down anywhere.
- **A header** travels with every method, is not logged by default, and is trivial to attach once in an Axios interceptor (Class 19).

A **cookie** is the other serious option, and it has a real advantage: with `httpOnly`, JavaScript cannot read it, so a cross-site scripting bug cannot steal it. It also brings CORS credentials and CSRF protection to deal with. We use the header, store the token in `localStorage` in Class 20, and will be honest about the trade-off when we get there — it is a good viva answer either way.

---

## 12.2 `requireAuth`

This is middleware, exactly as Class 5 described: it either calls `next()` or it answers.

```ts
// backend/src/middleware/auth.ts
// Class 12 — the gatekeeper. Put it in front of any route that needs a login.
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { UserRole } from "../models/User";

// index.ts loads .env before this file runs, so the value is here by now.
const JWT_SECRET: string = process.env.JWT_SECRET || "";

export interface TokenPayload {
  userId: string;
  role: UserRole;
}

/**
 * Reads "Authorization: Bearer <token>", verifies the signature, and puts
 * the decoded payload on req.user so controllers know who is calling.
 *
 * 401 means "I do not know who you are".
 */
export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader: string | undefined = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const token: string = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;

    req.user = { userId: decoded.userId, role: decoded.role };
    next();
  } catch {
    // Covers a tampered signature, a malformed token and an expired one.
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
```

> **`TokenPayload` has moved here**, out of `authController.ts`. Both files need the same shape — one to *sign* it, one to *verify* it — and describing it twice is how the two drift apart. Delete the local copy from `authController.ts` and import this one instead:
>
> ```ts
> // backend/src/controllers/authController.ts
> import type { TokenPayload } from "../middleware/auth";
> ```

### Reading it

**The header check:**

```ts
if (!authHeader || !authHeader.startsWith("Bearer ")) {
```

Two problems caught at once: no header at all, and a header in the wrong format. Checking `startsWith("Bearer ")` — note the trailing space — means `split(" ")[1]` on the next line is safe.

**Verifying:**

```ts
const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
```

`jwt.verify` does three jobs in one call: it recomputes the signature and compares it, it checks `exp` has not passed, and it returns the payload. If any check fails it **throws** — which is why the whole thing is in a `try`.

The `as TokenPayload` is a promise you are making to TypeScript. `verify` returns a loose type because it cannot know what you put in; you are asserting that it is the shape you signed. That is safe here precisely because the signature proved the payload is the one your own server created.

**Attaching the user:**

```ts
req.user = { userId: decoded.userId, role: decoded.role };
next();
```

This is the line that makes everything afterwards possible. Every controller downstream can now ask *who is calling* without re-reading the header or touching the database.

**One bare `catch`:**

```ts
} catch {
  res.status(401).json({ message: "Invalid or expired token" });
}
```

`catch` with no variable — we genuinely do not need it. A tampered signature, a malformed string and an expired token all get the same answer, for the same reason as Class 11's identical login failures: the client learns only that the token did not work.

> **Why not say "token expired" specifically?** It is tempting, and front ends do like knowing whether to refresh. But it tells an attacker holding a stolen token whether it is merely old or actually fake — and the practical response is identical either way: log in again.

---

## 12.3 Teaching TypeScript about `req.user`

Write the middleware as above and TypeScript refuses:

> `Property 'user' does not exist on type 'Request'.`

It is right. Express's `Request` type knows nothing about our application. There is a tempting fix:

```ts
// ❌ Works, and throws away the reason you are using TypeScript
(req as any).user = { ... };
```

`any` switches off checking. Every controller reading `req.user.userId` then gets no help, no autocomplete, and no warning when you typo `userid`.

The proper fix is **declaration merging** — adding to an existing type rather than replacing it:

```ts
// backend/src/types/express.d.ts
// Class 12 — teaching TypeScript about the `req.user` we add in requireAuth.
//
// Express's own Request type knows nothing about our app. This file widens it
// so `req.user` is recognised everywhere, instead of `(req as any).user`.
import type { UserRole } from "../models/User";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: UserRole;
      };
    }
  }
}

export {};
```

Three oddities, all required:

**`.d.ts`** — a declaration file. It describes types and produces no JavaScript.

**`declare global`** — reach out to the global scope and add to a type declared elsewhere. Because `Request` is an `interface`, TypeScript *merges* our version with Express's instead of overwriting it.

**`export {}`** — looks pointless but is not. It marks the file as a module, which is what makes `declare global` legal. Remove it and you get a confusing error.

### Why `user?` is optional

Note the question mark. `req.user` is only set by `requireAuth`, so on a public route it genuinely is not there — and an optional type is the truth.

The consequence shows up in every protected controller:

```ts
// TypeScript: "req.user is possibly undefined"
const todos = await Todo.find({ owner: req.user.userId });
```

In a controller that only ever runs behind `requireAuth`, we assert it exists with `!`:

```ts
const todos = await Todo.find({ owner: req.user!.userId });
```

`!` is the **non-null assertion**: "I know this looks optional; I promise it is here." You will see `req.user!.userId` throughout Classes 13–17.

> **`!` is a promise you have to keep.** It is only safe because the route puts `requireAuth` in front. Use `req.user!` in a controller you forgot to protect, and it crashes at runtime with `Cannot read properties of undefined`. The assertion does not create the guarantee — the route does.

---

## 12.4 `GET /api/auth/me`

```ts
// ---------------------------------------------------------------------------
// GET /api/auth/me                                                  (Class 12)
// ---------------------------------------------------------------------------
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    // requireAuth ran first, so req.user is guaranteed to be here.
    const user: IUser | null = await User.findById(req.user!.userId);

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({ data: { user: toPublicUser(user) } });
  } catch (error: unknown) {
    console.error("getMe error:", error);
    res.status(500).json({ message: "Failed to load profile" });
  }
};
```

And the route — `requireAuth` goes **first**:

```ts
// Protected — requireAuth must pass first
router.get("/me", requireAuth, getMe);
```

Two questions worth answering.

**Why hit the database when the token holds the id?** Because the token holds *only* the id and role. Names, emails and phone numbers are not in there (Class 11 explained why), and a token issued seven days ago would carry stale copies if they were. `/auth/me` is the app's way of asking "who am I, as of right now".

In Class 20 your React app calls this on page load: the browser has a token in `localStorage` but no idea whose it is, so it asks. One request, and the app knows whether to show a login button or a dashboard.

**Why can `user` be null when the token is valid?** The account was deleted after the token was issued. The token is still perfectly valid — signed and unexpired — but there is nobody behind it. A rare case, and `strict` mode makes you handle it.

---

## 12.5 401 versus 403

The distinction from Class 1, now with code behind it. Get this right and you will answer one of the most common viva questions well.

| | 401 Unauthorised | 403 Forbidden |
| --- | --- | --- |
| Means | **I do not know who you are** | **I know who you are, and no** |
| Cause | No token, bad token, expired token | Valid token, insufficient rights |
| Who sends it | `requireAuth` | `requireRole`, and ownership checks |
| Can the client fix it? | Yes — log in | No — logging in again changes nothing |

> **The office analogy.** 401 is the locked front door: you have no badge, so nobody knows you. 403 is being let in, walking to the door marked *Payroll*, and your badge not opening it. The building knows exactly who you are. That is the point.

The practical consequence, in Class 20: a 401 should trigger "log out and redirect to the login page", because a fresh login fixes it. A 403 should show a message, because logging in again will produce the identical refusal. Send the wrong one and your app logs people out whenever they touch something not theirs.

---

## 12.6 `requireRole`

Our Todo app barely needs roles — but the pattern is three lines and you should recognise it.

```ts
/**
 * Role check. Always use it AFTER requireAuth:
 *   router.delete("/:id", requireAuth, requireRole("admin"), deleteAnything);
 *
 * 403 means "I know exactly who you are, and you are still not allowed".
 */
export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: "You do not have permission to perform this action" });
      return;
    }

    next();
  };
};
```

Note that `requireRole` is **a function that returns middleware**, not middleware itself. That is what lets you configure it per route:

```ts
router.get("/admin/users", requireAuth, requireRole("admin"), listAllUsers);
router.get("/reports", requireAuth, requireRole("admin", "user"), getReports);
```

`requireRole("admin")` is *called* at start-up and hands back the middleware Express will run per request. Write `requireRole` without the brackets and Express receives the factory instead of the middleware, and nothing works.

> **Order is not optional.** `requireRole` reads `req.user`, which only exists because `requireAuth` ran. Put it first and every request gets 401, even an admin's. Hence the `if (!req.user)` guard — a safety net for exactly that mistake.

### Roles are not ownership

Important, and it is the gap Class 17 fills.

`requireRole` answers *what kind of user is this?* It cannot answer *is this particular todo theirs?* — that depends on the record being touched, which middleware cannot know.

```ts
// requireRole cannot help here. "user" is the right role; it is the wrong user.
if (todo.owner.toString() !== req.user!.userId) {
  res.status(403).json({ message: "You can only edit your own todos" });
  return;
}
```

Role checks live in middleware. Ownership checks live in the controller, after the record is fetched. Both answer 403; they are asking different questions.

---

## 12.7 Try it

Add **GET `{{baseUrl}}/auth/me`** to your Auth folder, and set its Authorization to **Bearer Token** with `{{token}}` — or better, set that on the whole collection as Class 8 described.

| Request | Expected |
| --- | --- |
| `/auth/me` with a valid token | 200 with your user |
| `/auth/me` with Authorization switched off | 401 `Authentication required` |
| `/auth/me` with `Bearer nonsense` | 401 `Invalid or expired token` |
| `/auth/me` with `Basic abc123` | 401 `Authentication required` — wrong scheme |
| `/auth/me` with the token but no `Bearer ` prefix | 401 `Authentication required` |

Notice which message you get. The first two rows fail at the *header* check; the next two fail at *verification*. Two different lines of your middleware, two different messages — and both 401 to the client.

### Now use the forged token from Class 11

Take the jwt.io token where you changed `"role": "user"` to `"role": "admin"` and send it.

**Behaviour:** 401 `Invalid or expired token`.

The payload says admin. The signature does not match the payload. `jwt.verify` throws, and your middleware refuses. **You have just defended against a privilege-escalation attack**, and the defence was one honest `jwt.verify` call plus a secret you kept to yourself.

### And prove the expiry

Set `JWT_EXPIRES_IN=10s` in `.env`, restart, log in, then wait fifteen seconds and call `/auth/me`.

**Behaviour:** 401 `Invalid or expired token`. Set it back to `7d`.

Commit:

```bash
git add .
git commit -m "Add requireAuth, requireRole and GET /auth/me"
```

---

## 12.8 When things go wrong

| Message | Cause | Fix |
| --- | --- | --- |
| `Property 'user' does not exist on type 'Request'` | `types/express.d.ts` missing or not picked up | Create it; make sure `tsconfig.json` includes `src/**/*` |
| `declare global` error | Missing `export {}` | Add it at the end of the `.d.ts` file |
| `req.user is possibly undefined` | Correct — it is optional | Use `req.user!` in a route you know is protected |
| `Cannot read properties of undefined (reading 'userId')` | `req.user!` in a route with no `requireAuth` | Add `requireAuth` to that route |
| 401 on every request, even with a good token | `requireRole` before `requireAuth`, or secret mismatch | Fix the order; restart after editing `.env` |
| 401 with the token pasted correctly | Missing `Bearer ` prefix, or a line break in the token | Use Postman's Authorization tab, not a manual header |
| `requireRole` never refuses anyone | Written without brackets | `requireRole("admin")`, not `requireRole` |
| `jwt malformed` | The token is empty or truncated | Check `{{token}}` is actually set |
| Works in Postman, 401 in React | Interceptor not attaching the header | Class 19 |

---

## Practice Exercises

1. **Protect the practice router (10 minutes)** — Put `requireAuth` on your practice `GET /api/todos` from Class 5. Confirm it returns 401 with no token and 200 with one. Then log `req.user` inside the handler and confirm you can see the `userId` and `role` of whoever is calling.

2. **A route only an admin can reach** — Add `GET /api/auth/admin-check` with `requireAuth, requireRole("admin")` that returns `{ data: { message: "You are an admin" } }`. Confirm your normal user gets **403**. Then, in Atlas, edit your user's `role` to `admin`, **log in again** (the old token still says `user`), and confirm 200. Write one sentence explaining why a new login was necessary.

3. **Why not `any`** — Temporarily replace `req.user = {...}` with `(req as any).user = {...}` and delete `types/express.d.ts`. In a controller, write `req.user.userd` (note the typo). Does TypeScript complain? Restore the proper version and try the same typo. Write down the difference, and what it tells you about `any`.

4. **401 or 403?** — For each, give the status and one sentence of justification: (a) no `Authorization` header; (b) an expired token; (c) a valid token, but the route needs an admin; (d) a valid token, trying to delete somebody else's todo; (e) a token signed with a different secret; (f) a valid admin token on a route that does not exist.

---

## Key Takeaways

- Tokens travel in `Authorization: Bearer <token>` — exact name, capital B, one space. Never in a query string.
- A **bearer** token works for whoever holds it. Use HTTPS in production and never log one.
- **`requireAuth`** verifies the token and sets `req.user`. That single line is what lets every later controller know who is calling.
- `jwt.verify` checks the signature *and* the expiry, and **throws** on failure — so it belongs in a `try`.
- Teach TypeScript about `req.user` with **declaration merging** in a `.d.ts` file. Never reach for `as any`.
- `req.user` is optional, so protected controllers use `req.user!` — a promise kept by putting `requireAuth` on the route.
- **401 = I do not know you** (fixable by logging in). **403 = I know you, and no** (logging in changes nothing).
- `requireRole("admin")` is a function returning middleware, and must come **after** `requireAuth`.
- **Roles are not ownership.** Middleware can check what kind of user you are; only a controller can check whether a record is yours.
- Next class: **Class 13 — Profile & Change Password**: letting people manage the account they can now log into.
