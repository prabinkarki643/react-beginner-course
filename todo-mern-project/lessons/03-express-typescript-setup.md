# Class 3: Your First Express Server in TypeScript

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 2 (you can run a Node script, and you know what `package.json` holds)

## What You Will Learn

- What **Express** is, and why nobody writes a server with Node's raw `http` module.
- How to set up a **TypeScript** project from an empty folder, line by line.
- What every setting in `tsconfig.json` means.
- How to run TypeScript directly with **tsx**, and why not `ts-node` or `nodemon`.
- How to write your first routes and see them answer in a browser.

---

## 3.1 Where we are

An empty folder. By the end of this hour, a program that listens on a port and answers HTTP requests — the thing you have been talking to since Class 1.

Today we create:

```
backend/
├── package.json         # NEW
├── tsconfig.json        # NEW
├── .gitignore           # NEW
└── src/
    └── index.ts         # NEW — the whole server, for now
```

By Class 18 `src/` will hold twenty files. Today it holds one, and we will feel exactly why it cannot stay that way.

---

## 3.2 Node can already be a server. It is just miserable.

Node has a built-in `http` module. Here is a working server using only Node — no packages at all:

```js
// raw-server.js — just to look at. You will not keep this.
const http = require("http");

const server = http.createServer((req, res) => {
  if (req.url === "/todos" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ data: [] }));
  } else if (req.url === "/todos" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => { body += chunk; });
    req.on("end", () => {
      const parsed = JSON.parse(body);
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ data: parsed }));
    });
  } else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Not found" }));
  }
});

server.listen(4000);
```

Look at what that cost us for **two** routes:

- A hand-written `if`/`else` chain checking the URL and method
- Setting `Content-Type` by hand, every single time
- `JSON.stringify` by hand, every single time
- Collecting the request body one chunk at a time, by hand

Now imagine thirteen routes, with a `/todos/:id` that has an id buried in the middle of the path.

**Express** is a thin layer over exactly this. The same two routes:

```ts
app.get("/todos", (req, res) => {
  res.json({ data: [] });
});

app.post("/todos", (req, res) => {
  res.status(201).json({ data: req.body });
});
```

Express gives us four things: **routing** (match a method and path), **`req`/`res` helpers** (`res.json` sets the header and stringifies), **middleware** (Class 5), and **error handling**.

> **It is still Node underneath.** Express is not a different technology — it is a package that makes the raw `http` module pleasant. Everything you learned in Class 1 about methods, paths and status codes applies unchanged.

---

## 3.3 Starting the project

Make the folder and initialise it:

```bash
mkdir -p todo-mern-project/backend
cd todo-mern-project/backend
npm init -y
```

**Behaviour:** a `package.json` appears.

### Install what we run

```bash
npm install express cors dotenv
```

| Package | Job |
| --- | --- |
| `express` | The web framework |
| `cors` | Lets your React app talk to this server (Class 5) |
| `dotenv` | Reads settings out of a `.env` file (Class 4) |

### Install what we build with

```bash
npm install -D typescript tsx @types/node @types/express @types/cors
```

| Package | Job |
| --- | --- |
| `typescript` | The compiler |
| `tsx` | Runs TypeScript directly, and restarts on save |
| `@types/node` | Type descriptions for Node itself (`process`, `fs`) |
| `@types/express` | Type descriptions for Express |
| `@types/cors` | Type descriptions for cors |

> **What is an `@types/` package?** Express is written in plain JavaScript, so it carries no type information. The `@types/express` package is a community-maintained file of descriptions — "`res.json` takes an object and returns a Response" — that teaches TypeScript what Express can do. Install the library, then install its types. Some libraries (Mongoose, for one) ship their own types and need no `@types/` package.

Check your `package.json` now. The first three are in `dependencies`, the last five in `devDependencies`. That is the split from Class 2, and it is correct: `typescript` is not needed once the code is running live.

---

## 3.4 `tsconfig.json`, line by line

Create it by hand — the generated one is 100 lines of comments:

```json
// backend/tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "rootDir": "./src",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

> **Careful:** real JSON does not allow comments. That first line is here for you, not for the file — do not type it in.

| Setting | What it means |
| --- | --- |
| `target` | Which version of JavaScript to produce. `ES2022` is comfortably supported by Node 20+. |
| `module` | Which module system to emit. **`commonjs`** — so our `import` lines become `require` for Node. |
| `lib` | Which built-in types to assume exist. No `"dom"` here: there is no `document` on a server. |
| `rootDir` | Where our source lives. |
| `outDir` | Where the compiled JavaScript goes. |
| `strict` | **The important one.** Turns on every safety check. |
| `esModuleInterop` | Lets `import express from "express"` work with a CommonJS package. |
| `skipLibCheck` | Do not type-check inside `node_modules`. Much faster, and their bugs are not yours. |
| `forceConsistentCasingInFileNames` | Stops `./User` and `./user` both working on a Mac and then failing on Linux — including on Render. |
| `resolveJsonModule` | Allows importing a `.json` file. |
| `sourceMap` | When something crashes, the line number points at your `.ts` file, not the compiled output. |

### Why `strict: true` is not optional

With `strict` off, TypeScript lets this through:

```ts
const user = await User.findOne({ email });
console.log(user.name);          // crashes if no user was found
```

With `strict` on, it refuses to compile:

> `'user' is possibly 'null'.`

That is TypeScript catching, before your code ever runs, exactly the bug that would show up as a 500 error at 11pm. `findOne` genuinely can return nothing, and `strict` forces you to say what happens then:

```ts
const user: IUser | null = await User.findOne({ email });
if (!user) {
  res.status(404).json({ message: "User not found" });
  return;
}
console.log(user.name);          // safe — TypeScript now knows it exists
```

> **You will be tempted to turn `strict` off** the first time it shouts at you. Do not. Every complaint it makes is a crash you would otherwise have met later, with a real user watching.

---

## 3.5 Running TypeScript

Node cannot run a `.ts` file. Something has to convert it first. There are two ways:

1. **Compile, then run** — `tsc` turns `src/*.ts` into `dist/*.js`, then `node dist/index.js` runs it. This is what we do in production (Class 18).
2. **Run it directly** — a tool compiles in memory each time you save. This is what we want while developing.

For the second, we use **tsx**. Add the scripts:

```json
// backend/package.json  (just the scripts block)
"scripts": {
  "dev": "tsx watch src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js",
  "typecheck": "tsc --noEmit"
}
```

| Script | When you use it |
| --- | --- |
| `npm run dev` | All day, every day. Restarts the moment you save. |
| `npm run typecheck` | Before committing. Checks types, writes nothing. |
| `npm run build` | Produces `dist/` for deployment. |
| `npm start` | Runs the built code. This is Render's start command. |

> **Why tsx and not `ts-node` + `nodemon`?** That older pair is what most tutorials show, and it is what the earlier course used. It breaks with current TypeScript versions — you get `TypeError: Cannot read properties of undefined (reading 'fileExists')`. `tsx` is faster, needs no configuration, and `tsx watch` already does the restarting, so `nodemon` is not needed at all. If you find a tutorial using `ts-node`, you now know why it will not work for you.

---

## 3.6 The first server

```ts
// backend/src/index.ts
import express, { type Express, type Request, type Response } from "express";

const app: Express = express();
const PORT: number = 4000;

// A route: when a GET request arrives for "/", run this function.
app.get("/", (_req: Request, res: Response) => {
  res.json({ message: "Hello from the Todo API" });
});

// Start listening. This is the line that makes it a server.
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

Run it:

```bash
npm run dev
```

**Behaviour:** the terminal prints `Server running on http://localhost:4000` — **and then sits there**. It does not return you to the prompt. That is correct and is the whole point: the program is alive, waiting for requests. Press `Ctrl+C` to stop it.

Open **http://localhost:4000** in your browser.

**Behaviour:** you see `{"message":"Hello from the Todo API"}`. Your own backend just answered its first request.

### Reading those four lines

```ts
const app: Express = express();
```
`express()` creates an application — the object that collects your routes and knows how to answer.

```ts
app.get("/", (_req, res) => { ... });
```
"When a **GET** arrives for the path **/**, run this function." The function is called a **route handler**, and gets two arguments:

| Argument | What it is |
| --- | --- |
| `req` | The **request**. What they asked for: path, headers, body, query. |
| `res` | The **response**. How you answer: `res.json()`, `res.status()`, `res.send()`. |

> **Why `_req` and not `req`?** The underscore is a convention meaning "I know this exists, I am not using it." Without it, some linters warn about an unused variable. Where we do use the request, we write `req` normally.

```ts
app.listen(PORT, () => { ... });
```
Claim port 4000 and start accepting connections. The callback runs once, when it is ready.

> **What is a port?** One computer, one network address, but many programs that might want to talk. A **port number** says which program. Your React dev server uses 5173, this API uses 4000. Two programs cannot hold the same port at once — which is the cause of the `EADDRINUSE` error in the table below.

---

## 3.7 More routes, and reading the URL

Add these above `app.listen`:

```ts
// backend/src/index.ts  (add these routes)

// A health check — is the server alive?
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Todo API is running" });
});

// A route parameter: the ":id" part is a placeholder.
app.get("/api/echo/:id", (req: Request, res: Response) => {
  res.json({ youAskedFor: req.params.id });
});

// Query strings: the part after "?"
app.get("/api/search", (req: Request, res: Response) => {
  res.json({ searchingFor: req.query.q ?? "nothing" });
});
```

Save. tsx restarts by itself. Now visit each:

| Visit | You see |
| --- | --- |
| `http://localhost:4000/api/health` | `{"status":"ok","message":"Todo API is running"}` |
| `http://localhost:4000/api/echo/123` | `{"youAskedFor":"123"}` |
| `http://localhost:4000/api/echo/hello` | `{"youAskedFor":"hello"}` |
| `http://localhost:4000/api/search?q=milk` | `{"searchingFor":"milk"}` |
| `http://localhost:4000/api/search` | `{"searchingFor":"nothing"}` |

Two ways of getting information out of a URL, and the difference matters:

- **`req.params`** — from the path itself. `/api/echo/:id` means "whatever is in that slot, call it `id`". Used for **identifying** a thing: `/todos/123`.
- **`req.query`** — from after the `?`. Used for **options**: `/todos?completed=true&page=2`.

That is the REST convention from Class 1, now in code.

> **Everything arrives as a string.** `req.params.id` is `"123"`, not `123`. `req.query.page` is `"2"`. A URL is text; it has no idea what a number is. Converting safely is Class 9's job.

### The health route is not a toy

`/api/health` looks pointless now, but keep it. It is the first thing you check when something is wrong — if it answers, the server is alive and the fault is elsewhere; if it does not, nothing else is worth testing. In Class 18, Render will call it to decide whether your deployment worked.

---

## 3.8 Keeping secrets out of Git

Before you commit anything, create `.gitignore` in `backend/`:

```gitignore
# backend/.gitignore

# Secrets — never commit this file
.env

# Dependencies
node_modules/

# Build output
dist/

# Logs
*.log

# OS
.DS_Store
```

`.env` does not exist yet — it arrives in Class 4 — but the rule goes in **first**. Once a password has been committed, deleting it later does not help: it stays in the repository's history forever, readable by anyone who clones it.

Commit now:

```bash
git init
git add .
git commit -m "Set up Express + TypeScript backend"
```

**Behaviour:** Git reports a handful of files. If it mentions thousands, `node_modules` is being tracked — stop, fix `.gitignore`, then run `git rm -r --cached node_modules` and commit again.

---

## 3.9 When things go wrong

You will meet most of these today.

| Message | What it means | Fix |
| --- | --- | --- |
| `EADDRINUSE: address already in use :::4000` | Another program already has port 4000 — usually a server you forgot to stop | Press `Ctrl+C` in the old terminal, or change `PORT` |
| `Cannot find module 'express'` | Not installed, or you are in the wrong folder | `npm install`, and check you are in `backend/` |
| `Cannot find module './routes/todoRoutes'` | A path typo, or wrong capitals | Check the spelling. `User.ts` and `user.ts` are different files |
| `Cannot find name 'process'` | `@types/node` missing | `npm install -D @types/node` |
| `Could not find a declaration file for module 'express'` | `@types/express` missing | `npm install -D @types/express` |
| `'user' is possibly 'null'` | `strict` doing its job | Check for null before using it — do not disable `strict` |
| `TypeError: Cannot read properties of undefined (reading 'fileExists')` | You are using `ts-node` | Use `tsx` instead |
| Browser shows `Cannot GET /api/helth` | Your typo, not a bug | Check the path spelling |
| Terminal returns to the prompt immediately | The server crashed on start-up | Scroll up — the real error is above |

---

## Practice Exercises

1. **Three routes of your own (10 minutes)** — Add `GET /api/about` returning your name and college as JSON, `GET /api/time` returning the current time with `new Date().toISOString()`, and `GET /api/add/:a/:b` returning the sum of the two numbers. For the last one, notice what happens if you do not convert the strings to numbers — try `/api/add/2/3` and explain the result.

2. **Break `strict` on purpose** — Add this and read the error carefully:
   ```ts
   const name: string = undefined;
   ```
   Then fix it two different ways: once by changing the type, once by changing the value. Which is better, and why?

3. **Status codes** — Add `GET /api/teapot` that responds with status **418** and a JSON body of your choosing, using `res.status(418).json({...})`. Check the status in your browser's Network tab, not just the body on screen.

4. **Prove `.gitignore` works** — Create a file called `.env` containing `SECRET=hello`. Run `git status`. Confirm Git does not offer to add it. Then temporarily remove the `.env` line from `.gitignore`, run `git status` again, and see the difference. Put the line back before you commit anything.

---

## Key Takeaways

- **Express** is a thin, pleasant layer over Node's raw `http` module. It handles routing, `req`/`res` helpers, middleware and errors — but it is still Node underneath.
- A TypeScript backend needs `typescript` and `tsx` as devDependencies, plus an `@types/` package for every library that does not ship its own types.
- **`strict: true` is not negotiable.** Every complaint it makes is a crash you would otherwise meet in production.
- Run with **`tsx watch`** in development; `ts-node` + `nodemon` is the old pairing and it breaks with current TypeScript.
- `req.params` identifies a thing (`/todos/:id`); `req.query` carries options (`?page=2`). Both always arrive as **strings**.
- Keep **`/api/health`**. It is the first thing you check when something breaks, and Render will use it in Class 18.
- `.gitignore` goes in **before** the first commit. A secret committed once stays in the history forever.
- Next class: **Class 4 — Folder Structure, Packages & .env**: one file becomes twenty, and we work out where everything belongs.
