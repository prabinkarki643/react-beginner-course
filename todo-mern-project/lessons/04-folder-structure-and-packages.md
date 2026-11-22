# Class 4: Folder Structure, Packages & .env

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 3 (a running server with `/api/health`, and a `.gitignore`)

## What You Will Learn

- Why a single `index.ts` stops working, and the **chain** that replaces it.
- A one-sentence job for every folder, so you never wonder where a file goes.
- Every package this course installs, and what each one is for.
- How to keep secrets in **`.env`**, and why `.env.example` is committed but `.env` never is.
- The **import-order trap** that silently breaks `.env`, and the one line that prevents it.

---

## Where we are

You have one file holding a server, three routes and a port number. Thirteen endpoints are coming, each needing validation rules, database queries and error handling. In one file that would be roughly 1,500 lines — unreadable, unsearchable, and impossible to work on with anyone else.

Today we build the skeleton everything hangs from:

```
backend/
├── package.json
├── tsconfig.json
├── .gitignore
├── .env                  # NEW — your secrets (never committed)
├── .env.example          # NEW — the template (always committed)
└── src/
    ├── index.ts          # trimmed down
    ├── config/           # NEW
    ├── models/           # NEW
    ├── validators/       # NEW
    ├── middleware/       # NEW
    ├── controllers/      # NEW
    ├── routes/           # NEW
    ├── services/         # NEW
    └── types/            # NEW
```

Empty folders today. By Class 17, every one is full.

---

## 4.1 The problem with one file

Picture `POST /api/todos` in a single file. It must:

1. Check a token was sent, and work out who is asking
2. Check the title is present and long enough
3. Check the priority is one of three allowed words
4. Save a document to the database
5. Send back the right status and shape
6. Cope with the database being down

Six different kinds of job in one function. Now multiply by thirteen endpoints, and notice that steps 1, 2 and 6 are nearly identical every time.

> **The restaurant kitchen again.** A kitchen does not have one person doing everything. There is someone on the door checking bookings, someone taking orders, someone cooking, someone at the store cupboard. Each knows one job. Work flows **through** them in a fixed order, and if a dish comes out wrong you know exactly which station to ask.

That fixed order is the single most important diagram in this course:

```
  Request
     │
     ▼
┌──────────┐   "which URL is this, and which handler owns it?"
│  ROUTE   │
└────┬─────┘
     ▼
┌──────────┐   "is this data acceptable?"      → no? 400, stop here
│VALIDATOR │
└────┬─────┘
     ▼
┌──────────┐   "who is asking?"                 → nobody? 401, stop here
│MIDDLEWARE│
└────┬─────┘
     ▼
┌──────────┐   "do the actual work"
│CONTROLLER│
└────┬─────┘
     ▼
┌──────────┐   "what does this data look like,
│  MODEL   │    and what are its rules?"
└────┬─────┘
     ▼
  Database
```

Every single request in this API walks that path. When something breaks, you do not search 1,500 lines — you ask *which station*, and open one small file.

---

## 4.2 A job for every folder

Make them:

```bash
cd backend
mkdir -p src/{config,models,validators,middleware,controllers,routes,services,types}
```

> **Windows note:** if that brace syntax does not work in your shell, use Git Bash (installed with Git), or create the folders in VS Code's sidebar.

| Folder | Its one sentence | Example file |
| --- | --- | --- |
| `config/` | Connects us to the outside world | `database.ts`, `mail.ts` |
| `models/` | What a **document** looks like, and its rules | `User.ts`, `Todo.ts` |
| `validators/` | What a **request** must look like | `todo.validator.ts` |
| `middleware/` | Jobs every request passes through | `auth.ts`, `validate.ts` |
| `controllers/` | What actually happens | `todoController.ts` |
| `routes/` | Which URL reaches which controller | `todoRoutes.ts` |
| `services/` | Reusable work that is not request handling | `mailService.ts` |
| `types/` | Shared TypeScript shapes | `todo.ts` |

Two of those are regularly confused, so read this twice:

- **Models** describe what goes **into the database**. "A todo has a title between 3 and 100 characters."
- **Validators** describe what arrives **from the internet**. "The request body must contain a title between 3 and 100 characters."

They look like duplication. They are not, and Class 9 explains exactly why you need both.

> **Naming conventions.** Models are capitalised and singular (`User.ts`, `Todo.ts`) because they export a class-like thing. Everything else is lowercase (`todoController.ts`, `authRoutes.ts`). Follow it exactly — `forceConsistentCasingInFileNames` in your `tsconfig.json` will fail your build on Render if you do not, even though it works fine on your Mac.

---

## 4.3 Everything we will install

Install the rest now, so later classes can get straight to the point.

```bash
npm install mongoose bcrypt jsonwebtoken express-validator nodemailer
npm install -D @types/bcrypt @types/jsonwebtoken
```

The full line-up, with the class that uses each:

| Package | Job | Class |
| --- | --- | --- |
| `express` | The web framework | 3 |
| `cors` | Lets your React app talk to this server | 5 |
| `dotenv` | Reads `.env` into `process.env` | 4 |
| `mongoose` | Talks to MongoDB, and defines schemas | 6–7 |
| `express-validator` | Checks incoming request data | 9 |
| `bcrypt` | Hashes passwords | 10 |
| `jsonwebtoken` | Creates and verifies login tokens | 11 |
| `nodemailer` | Sends email | 14 |

And the build-time ones: `typescript`, `tsx`, `@types/node`, `@types/express`, `@types/cors`, `@types/bcrypt`, `@types/jsonwebtoken`.

> **Why no `@types/mongoose`?** Mongoose is written in TypeScript and ships its own types. Installing `@types/mongoose` would actually give you an obsolete, conflicting set — a genuinely confusing afternoon. The same is true of `express-validator` and `nodemailer`. Rule of thumb: install the library, and only reach for `@types/` if TypeScript complains that it cannot find a declaration file.

---

## 4.4 Secrets, and where they live

Your server needs facts that are not code:

- The database address, which contains a password
- The secret used to sign login tokens
- Your email username and password

These must never appear in a source file, for three reasons:

1. **Git.** Anything in a file gets committed. Your database password ends up on GitHub, and bots scan public repositories for exactly this, within minutes.
2. **They differ by machine.** Your laptop uses a test database; the live server uses the real one. Same code, different values.
3. **Sharing.** A classmate cloning your repository must not get your password.

The answer is a `.env` file: plain text, `KEY=value`, one per line, read at start-up, **never committed**.

Create `.env` in `backend/`:

```bash
# backend/.env   — YOUR values. Never committed.
PORT=4000
CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb://127.0.0.1:27017/todo-app

JWT_SECRET=paste-your-own-long-random-string-here
JWT_EXPIRES_IN=7d

OTP_EXPIRY_MINUTES=10
```

`MONGODB_URI` is a placeholder until Class 6, and the email settings arrive in Class 14. The rest works today.

Generate a real `JWT_SECRET` now — do not invent one by typing on the keyboard:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Behaviour:** 96 random hex characters. Paste that in as your `JWT_SECRET`. Class 11 explains what it protects; for now, know that a guessable secret means anybody can forge a login as anybody else.

### `.env.example` — the committed twin

If `.env` is never committed, how does a classmate know which values they need? With a second file holding the **keys but not the secrets**:

```bash
# backend/.env.example   — the template. Always committed.

# The port this API listens on locally.
# In production, Render sets PORT for you — do not hard-code it there.
PORT=4000

# Where your React app runs. CORS will allow this origin only.
CLIENT_URL=http://localhost:5173

# Your MongoDB connection string (Class 6).
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/todo-app

# A long random string used to sign JWTs. Generate your own with:
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
JWT_SECRET=replace-me-with-a-long-random-string

# How long a login token stays valid: 7d, 24h, 30m ...
JWT_EXPIRES_IN=7d

# How many minutes a password-reset code stays valid.
OTP_EXPIRY_MINUTES=10
```

Anyone cloning your project runs one command and knows exactly what to fill in:

```bash
cp .env.example .env
```

> **Comment every line of `.env.example`.** It is the only documentation most people will read, and "what on earth is `CLIENT_URL`?" is a question you can answer once, in a file, instead of forty times in person.

Check `.gitignore` has `.env` in it — you added this in Class 3 — then prove it:

```bash
git status --short
```

**Behaviour:** `.env.example` is offered as a new file. `.env` is not mentioned at all. If `.env` does appear, stop and fix `.gitignore` before committing anything.

---

## 4.5 The trap that breaks `.env` silently

Here is the footnote from Class 2, arriving exactly as promised.

`dotenv` is what copies `.env` into `process.env`. Most tutorials call it like this:

```ts
// ❌ This looks right. It is broken.
import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/database";

dotenv.config();
```

The problem: **`import` lines all run before any other line in the file.** So the real order is:

1. `express` loads
2. `dotenv` loads
3. `./config/database` loads — **and every line inside it runs**
4. *Only now* does `dotenv.config()` run

If `config/database.ts` read `process.env.MONGODB_URI` at step 3, it found nothing. The `.env` file was loaded one step too late.

This is nastier than an ordinary bug, because **nothing crashes**. Code like this is extremely common:

```ts
const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";
```

With the broken ordering, `process.env.JWT_SECRET` is empty, so `JWT_SECRET` becomes the literal text `"fallback-secret"`. Your app then signs *and* checks every token with that same wrong value — so logging in works perfectly, tests pass, and you notice nothing. Meanwhile your tokens are signed with a string that is published in a thousand tutorials, and anyone who knows it can forge a login as any user on your system.

### The fix: one line, in the right place

Load `.env` as the **very first import**, before any of your own files:

```ts
// backend/src/index.ts
import "dotenv/config";

import express from "express";
import connectDB from "./config/database";
```

`import "dotenv/config"` is a side-effect import: it has nothing to give you, it just *does* something when loaded. Because it is first, `.env` is in `process.env` before any of your files get a chance to look.

> **Remember this by the symptom.** "My `.env` value is there when I print it in `index.ts`, but another file sees `undefined`." That is always this, and it is always fixed by moving `dotenv` to the top.

### Fail loudly when a setting is missing

A missing `MONGODB_URI` should not produce a confusing crash forty lines later. Check up front:

```ts
// backend/src/index.ts  (just after the imports)

// Without these two the app cannot work: there is nowhere to store data, and
// nothing to sign tokens with. Better to stop now with a clear message than to
// start up and fail strangely later.
if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error(
    "Missing MONGODB_URI or JWT_SECRET.\n" +
      "Copy .env.example to .env and fill both in:  cp .env.example .env"
  );
  process.exit(1);
}
```

**Behaviour:** rename your `.env` to `.env.bak` and run `npm run dev`. You get those two lines and the process stops. Rename it back and the server starts normally.

`process.exit(1)` ends the program immediately. The `1` means "finished because something went wrong" — `0` would mean success. Render reads that number in Class 18 to decide whether your deployment worked.

---

## 4.6 `index.ts` as it now stands

```ts
// backend/src/index.ts
// This import MUST stay at the very top, above our own files.
import "dotenv/config";

import express, { type Express, type Request, type Response } from "express";

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error(
    "Missing MONGODB_URI or JWT_SECRET.\n" +
      "Copy .env.example to .env and fill both in:  cp .env.example .env"
  );
  process.exit(1);
}

const app: Express = express();
const PORT: number = Number(process.env.PORT) || 4000;

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Todo API is running" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

Two changes worth noticing:

```ts
const PORT: number = Number(process.env.PORT) || 4000;
```

- `Number(...)` because everything in `process.env` is a **string**, and `app.listen("4000")` is not the same as `app.listen(4000)`.
- `|| 4000` so it still runs if `PORT` is not set.
- And it is **not hard-coded**, which matters in Class 18: Render chooses the port itself and tells you through `process.env.PORT`. Hard-coding 4000 there means your deployment is unreachable.

**Behaviour:** `npm run dev` prints `Server running on http://localhost:4000`, and `/api/health` answers as before. Nothing visible changed — but the foundations now hold.

Commit:

```bash
git add .
git commit -m "Add folder structure, packages and .env handling"
```

---

## 4.7 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| `process.env.X` is `undefined` in another file | `dotenv` not the first import | Move `import "dotenv/config";` to the top of `index.ts` |
| Works on your laptop, fails on Render | `.env` is not deployed — it is gitignored, correctly | Set the variables in Render's dashboard (Class 18) |
| `.env` appears in `git status` | Missing from `.gitignore` | Add it. If already committed, change every secret — they are in the history |
| `Cannot find module './config/database'` | Folder not created, or a typo | `ls src/` and check |
| Port is `"4000"` not `4000` | Forgot `Number(...)` | Everything from `.env` is a string |
| Server starts but exits at once | A start-up check failed | Read the message above the prompt |

---

## Practice Exercises

1. **Draw the chain (10 minutes)** — From memory, draw the five boxes from route to model, and write one sentence for each. Then, for `POST /api/todos` with a two-letter title, mark which box stops the request and which status code it sends.

2. **Where does it go?** — For each, name the folder and justify it in one sentence: (a) a function that turns a date into `"22 Nov 2026"`; (b) the rule that an email must contain an `@`; (c) the code that saves a user; (d) the description of what fields a user has; (e) the code that connects to MongoDB; (f) a check that runs before every protected route.

3. **Prove the import trap** — Create `src/scratch.ts` containing just:
   ```ts
   console.log("scratch.ts sees JWT_SECRET as:", process.env.JWT_SECRET);
   ```
   Import it from `index.ts` **above** `import "dotenv/config"` and run. Then move the import **below** and run again. Write down both outputs and explain the difference in your own words. Delete the file afterwards.

4. **Make `.env.example` useful** — Add a `SUPPORT_EMAIL` setting to both `.env` and `.env.example`, with a comment explaining what it is for. Print it from `index.ts` at start-up. Then ask a classmate to clone your repo and get it running using only `.env.example` — if they have to ask you a question, your comments are not good enough yet.

---

## Key Takeaways

- One file does not scale. Every request follows the same chain: **route → validator → middleware → controller → model**.
- Each folder has **one sentence** describing its job. If a file does not fit any of them, it is probably doing two jobs.
- **Models** describe documents; **validators** describe requests. Both are needed, for reasons Class 9 makes concrete.
- Install the library first; only add an `@types/` package if TypeScript complains. Mongoose, express-validator and nodemailer ship their own.
- Secrets live in **`.env`** (never committed). **`.env.example`** holds the same keys with fake values and a comment per line (always committed).
- **`import "dotenv/config"` must be the first import.** Load it late and `process.env` is empty for every file above it — with no error, just a silently wrong secret.
- Check essential settings at start-up and `process.exit(1)` with a clear message if they are missing.
- Next class: **Class 5 — Routes, Middleware & Errors**: the queue every request walks through, and what happens when one falls over.
