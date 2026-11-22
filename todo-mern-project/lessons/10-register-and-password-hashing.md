# Class 10: Register & Password Hashing

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 9 (`validateResult` and `registerValidator` exist and work)

## What You Will Learn

- Why storing a password — in any readable form — is never acceptable.
- The difference between **hashing** and **encryption**, and what a **salt** is for.
- What **bcrypt** produces, and what **salt rounds** cost you.
- `POST /api/auth/register`, written properly from route to response.
- Why the controller must **ignore** most of what the client sent.

---

## Where we are

Class 7 left a user in your database with the password `secret123` sitting there in plain text. Today we fix that, and build the first real endpoint.

```
src/
├── controllers/
│   └── authController.ts     # NEW
├── routes/
│   └── authRoutes.ts         # NEW
├── middleware/validate.ts
├── validators/auth.validator.ts
└── models/User.ts
```

And in `index.ts`, one new line mounting the router.

---

## 10.1 Why you must never store a password

Imagine your database leaks. It happens to large companies with security teams; it will happen to a student project.

If the `users` collection holds readable passwords, the attacker now has:

- every account on **your** app
- every account on **every other site** where those people reused that password — which is most people

That second line is the real damage. You have not just failed your users; you have handed over their email, their bank, their college portal.

> **The non-negotiable rule:** you must be able to check whether a password is correct, without ever being able to read it. That sounds impossible. It is what hashing does.

### Hashing is not encryption

| | Encryption | Hashing |
| --- | --- | --- |
| Reversible? | **Yes**, with the key | **No.** Ever. |
| Same input, same output? | Yes | Yes |
| Can you get the original back? | Yes | No |
| Right for passwords? | **No** | **Yes** |

Encryption is a locked box: the right key opens it. That is useless here, because anyone who steals your database will very likely steal the key sitting next to it.

Hashing is a mincer. Put in `secret123`, get out a fixed-length string. Put the same thing in again, get the identical string. But there is no way to turn mince back into a cow.

So login works like this:

```
Registering:  "secret123"  →  hash  →  store the hash
Logging in:   "secret123"  →  hash  →  does it match the stored hash?
```

You never store, and never learn, the password itself.

### Why a plain hash is still not enough

Take SHA-256, the same mincer used everywhere:

```
"password123"  →  ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f
```

That is always the answer, for everyone, forever. Which means an attacker does not need to break the hash — they can precompute hashes for the million most common passwords once, and then just look yours up. These lists exist, free, with billions of entries. They are called **rainbow tables**.

Worse: if two of your users have the same password, their hashes are identical. One glance at your leaked database shows which accounts to attack together.

The fix is a **salt**: random data mixed in before hashing.

```
"secret123" + salt "x7Fk2p..."  →  one hash
"secret123" + salt "9Qm4Lz..."  →  a completely different hash
```

Every user gets a different random salt, so:

- A precomputed table is useless — it would need rebuilding for every salt.
- Two users with the same password get different hashes.

The salt is not secret. It is stored right alongside the hash, because you need it to check the password next time. Its job is not secrecy; it is to make bulk attacks impossible.

---

## 10.2 bcrypt

**bcrypt** does all of the above and one more thing: it is **deliberately slow**.

SHA-256 is built for speed — a modern graphics card computes billions per second, which is exactly what you do *not* want when someone is guessing passwords. bcrypt is built to be expensive, and to let you choose how expensive.

That is what **salt rounds** means. It is a power of two:

| Rounds | Hashes per second | Meaning |
| --- | --- | --- |
| 10 | roughly 10 | ~100 ms per login. The usual choice |
| 12 | roughly 2.5 | ~400 ms. More secure, noticeably slower |
| 14 | under 1 | Over a second per login |

An attacker with your database must spend that same time per guess. At 10 rounds, a list of a billion passwords takes years instead of minutes.

> **The trade-off is real.** Every extra round doubles the work — for the attacker *and* for your server on every single login. 10 is the standard balance and what we use. Do not set it to 4 because logins feel slow; that is removing the protection you came for.

### What bcrypt gives you back

```
$2b$10$G8xJhSEORX.R2abc...defXYZ123
└┬┘ └┬┘ └──────────────┬──────────┘
 │   │                 │
 │   │                 └── the 22-character salt, then the hash
 │   └── cost: 10 rounds
 └── algorithm: bcrypt (2b)
```

One 60-character string holding the algorithm, the cost **and** the salt. That is why you never manage salts yourself: `bcrypt.compare` reads the salt and cost straight out of the stored string and reuses them.

```ts
// Hashing — bcrypt generates a random salt for you
const hash = await bcrypt.hash("secret123", 10);

// Checking — bcrypt reads the salt back out of the hash
const ok = await bcrypt.compare("secret123", hash);   // true
const no = await bcrypt.compare("wrongpass", hash);   // false
```

Both are `async`, because both are deliberately slow and must not block the event loop (Class 2).

---

## 10.3 The controller

```ts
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
export const register = async (req: Request, res: Response): Promise<void> => {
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
```

> **One thing is missing on purpose.** A real register response also returns a **token**, so the user is logged in immediately. Tokens are Class 11, so we add that single line next class. Everything else here is final.

### Reading it line by line

**The destructure is the security boundary:**

```ts
const { name, email, password, phone } = req.body;
```

Four fields. That is all that is ever read. Remember the end of Class 9, where `{"role": "admin"}` passed validation? This is where it dies — `role` is never pulled out of `req.body`, so it cannot reach `User.create`, so the schema's `default: "user"` applies.

Compare the tempting shortcut:

```ts
// ❌ NEVER. This is a self-service promotion to administrator.
const user = await User.create(req.body);
```

That is one of the most common serious bugs in student projects, and it is invisible until somebody tries it. **Name the fields you want. Always.**

**Check for the duplicate yourself:**

```ts
const existingUser: IUser | null = await User.findOne({ email });
if (existingUser) {
  res.status(400).json({ message: "An account with this email already exists" });
  return;
}
```

The `unique: true` index from Class 7 would also catch this, but it throws `E11000 duplicate key error collection: todo-app.users index: email_1` — which is not a sentence to show a human. We check first and answer properly. The index stays as a safety net.

Note `IUser | null` spelled out. `findOne` genuinely returns nothing when there is no match, and `strict` mode makes you handle it.

**Hash, then save:**

```ts
const hashedPassword: string = await bcrypt.hash(password, SALT_ROUNDS);
const user: IUser = await User.create({ name, email, password: hashedPassword, phone });
```

Two lines in that order, and the plain password is never passed to `User.create`.

> **Why hash in the controller rather than a Mongoose `pre("save")` hook?** A hook is arguably tidier — it would hash automatically on every save. We do it here so you can *see* it happen. A hook that silently transforms your data is a mystery when it misfires, and in Class 13 you will hash again for a password change; having both visible in one file makes the whole flow readable.

**Return `toPublicUser(user)`, not `user`:**

```ts
res.status(201).json({ data: { user: toPublicUser(user) } });
```

Belt and braces. `select: false` already keeps the password out, but `toPublicUser` means any field added to the model in future must be *deliberately* added here before a client can ever see it. The safe default is "not sent".

**`try`/`catch` with a vague 500:**

```ts
} catch (error: unknown) {
  console.error("register error:", error);
  res.status(500).json({ message: "Failed to create account" });
}
```

The real error, with its stack, goes to your terminal. The client gets a sentence. Never send `error.message` straight to a client — Mongoose errors can contain collection names, index names and sometimes field values.

> **Every controller in this project follows this exact pattern:** destructure the fields you want, guard with early `return`s, do the work, respond, and catch with a logged error plus a vague message. Nine more controllers, all this shape.

---

## 10.4 The route

```ts
// backend/src/routes/authRoutes.ts
// The address book for /api/auth. Every line reads the same way:
//   path → validator → validateResult → controller
import { Router } from "express";
import { register } from "../controllers/authController";
import { validateResult } from "../middleware/validate";
import { registerValidator } from "../validators/auth.validator";

const router = Router();

// Public — no token needed
router.post("/register", registerValidator, validateResult, register);

export default router;
```

Mount it in `index.ts`, with the other routes:

```ts
import authRoutes from "./routes/authRoutes";

app.use("/api/auth", authRoutes);
```

That one line in `authRoutes.ts` contains the whole architecture of the course:

```
POST /api/auth/register
   → registerValidator   is the data acceptable?       no → 400, stop
   → validateResult      report any problems
   → register            do the work
```

Four files, each with one job, in a fixed order. Every endpoint from here looks exactly like this.

---

## 10.5 Try it

In Postman, add **POST `{{baseUrl}}/auth/register`** to your Auth folder.

```json
{
  "name": "Asha Rai",
  "email": "asha@example.com",
  "password": "secret123",
  "phone": "9800000001"
}
```

**Behaviour:** 201 Created.

```json
{
  "data": {
    "user": {
      "_id": "6b02f9b3f74b6293c76b94c1",
      "name": "Asha Rai",
      "email": "asha@example.com",
      "phone": "9800000001",
      "role": "user",
      "createdAt": "2026-11-22T14:18:27.992Z",
      "updatedAt": "2026-11-22T14:18:27.992Z"
    }
  }
}
```

No password. Role is `user`, which you never sent.

**Now look in Atlas.** Browse Collections → `users` → your new document:

```
password: "$2b$10$G8xJhSEORX.R2..."
```

Sixty characters starting `$2b$10$`. Read it back to yourself: **you cannot tell what that password was.** Neither can anyone who steals this database. That is the whole lesson.

### Send it the bad requests

| Request | Expected |
| --- | --- |
| The same email again | 400 `An account with this email already exists` |
| `{"name":"A","email":"bad","password":"1"}` | 400, four field errors |
| With `"role": "admin"` added | 201 — **and check Atlas: the role is still `user`** |
| Password of 100 characters | 400 — the 72-byte limit from Class 9 |

That third row is the one to actually do. Add `"role": "admin"` to an otherwise valid registration, send it, then open Atlas and confirm the stored role is `user`. You have just tested a privilege-escalation attempt and watched it fail — and you did not write a single line of code to stop it. You simply never read the field.

### Delete the Class 7 user

The plain-text one from the temporary route is still there. In Atlas, delete it. Nothing in the repository should ever have held a readable password, and nothing in your database should either.

Commit:

```bash
git add .
git commit -m "Add register endpoint with bcrypt password hashing"
```

---

## 10.6 When things go wrong

| Message | Cause | Fix |
| --- | --- | --- |
| `data and salt arguments required` | `password` is `undefined` | `express.json()` missing, or validation skipped |
| `E11000 duplicate key error` | The index caught a duplicate your check missed | Check you query on the same field; emails are lowercased |
| Password stored in plain text | `password` passed instead of `hashedPassword` | Check what you pass to `User.create` |
| Role comes back as `admin` | You used `User.create(req.body)` | Name the four fields explicitly |
| 500 on every register | Read your terminal — the real error is there | Usually a database or typo problem |
| Registering takes ~100 ms | Correct. That is bcrypt working | Do not lower the rounds |
| `Cannot find module 'bcrypt'` | Not installed | `npm install bcrypt && npm install -D @types/bcrypt` |
| bcrypt fails to install | It compiles native code | Try `npm install bcryptjs` and import that instead — slower, pure JavaScript, same API |

---

## Practice Exercises

1. **See the salt at work (10 minutes)** — Write a throwaway script that hashes `"secret123"` three times at 10 rounds and prints all three results, then checks all three with `bcrypt.compare`. The hashes are different; every comparison is `true`. Explain in two sentences how that is possible.

2. **Measure the cost** — Hash the same password at 8, 10 and 12 rounds, timing each with `Date.now()`. Record the three times. Roughly how much slower is 12 than 10, and why is that the expected answer?

3. **Attempt the escalation** — Register a user with `"role": "admin"` in the body. Confirm Atlas shows `user`. Then temporarily change the controller to `User.create(req.body)`, register another one, and confirm Atlas now shows `admin`. Put the correct code back and delete both test users. Write one sentence you could say in a viva about why you destructure.

4. **Rainbow table, by hand** — Use Node's built-in `crypto` to SHA-256 the strings `password`, `123456` and `password123`. Search for one of the resulting hashes online. Write down what you find, and what it tells you about hashing passwords without a salt.

---

## Key Takeaways

- Never store a readable password. Users reuse passwords, so your leak becomes their bank's problem.
- **Hashing is one-way**; encryption is reversible. Passwords need hashing.
- A **salt** is random data mixed in before hashing. It defeats precomputed tables and stops identical passwords producing identical hashes. It is stored with the hash and is not secret.
- **bcrypt is deliberately slow**, and salt rounds set how slow. 10 is the standard; lowering it removes the protection.
- A bcrypt hash is one string containing the algorithm, the cost and the salt — which is why `compare` needs nothing else.
- **Destructure the fields you want from `req.body`.** `User.create(req.body)` lets anyone make themselves an admin.
- Check for a duplicate email yourself so the user gets a sentence, not `E11000`. Keep the unique index as a safety net.
- Send `toPublicUser(user)`, never the document, so new sensitive fields cannot leak by default.
- Log the real error; return a vague message. Stack traces are for your terminal only.
- Next class: **Class 11 — Login & JSON Web Tokens**: the server forgets you between requests, so how does it know you are still logged in?
