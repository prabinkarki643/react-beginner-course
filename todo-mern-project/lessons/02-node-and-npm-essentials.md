# Class 2: Node.js & npm for the Backend

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 1 (you can describe a request and a response, and name the common status codes)

## What You Will Learn

- What **Node.js** actually is, and why JavaScript can run without a browser.
- What exists on a server that does not exist in a browser — and the other way round.
- What `package.json` really holds, and the difference between **dependencies** and **devDependencies**.
- `require` versus `import`, and which one this course uses.
- Why a server must be **asynchronous**, and what `async`/`await` is doing underneath.

---

## 2.1 JavaScript escaped the browser

For its first ten years, JavaScript could only run inside a web page. It had no way to open a file, no way to listen on a network port, no life outside a tab.

In 2009 somebody took Chrome's JavaScript engine — **V8** — out of the browser and wrapped it in a program that could do those things. That program is **Node.js**.

> **The analogy.** JavaScript is the *language*. V8 is the *engine* that understands it. A browser and Node are two different *vehicles* built around the same engine. A car and a speedboat can share an engine while going to completely different places — and neither has the other's controls. A boat has no steering wheel for a road; a browser has no way to read a hard disk.

So the language you already know is the language you will write today. What changes is **what is available around it**.

### What you gain, and what you lose

| In a browser | In Node.js |
| --- | --- |
| `window`, `document`, `alert` | ❌ Not there — there is no page |
| `localStorage`, `fetch` on a page | ❌ No browser storage. (`fetch` does exist in modern Node) |
| ❌ Cannot read files | `fs` — read and write files on the disk |
| ❌ Cannot listen for connections | `http`, `net` — be a server |
| ❌ Cannot read environment settings | `process.env` — read configuration |
| ❌ Cannot run programs | `child_process` — run other programs |

Try it. Make a file called `test.js` anywhere:

```js
// test.js
console.log("Hello from Node");
console.log("Node version:", process.version);
console.log("This file lives at:", __dirname);
console.log("Does window exist?", typeof window);
```

Run it:

```bash
node test.js
```

**Behaviour:** you get four lines. The version is something like `v22.11.0`, `__dirname` is the folder you are in, and the last line prints `undefined` — because there is no `window` here. In a browser, that same last line would print `object`. Same language, different world.

> **Check your version now.** `node -v` must show **20.19 or higher**. If it is lower, install the current LTS from [nodejs.org](https://nodejs.org) before Class 3, or nothing in this course will run.

---

## 2.2 Modules: splitting code across files

You met `import` and `export` in the React course. Node supports two module systems, and you need to recognise both because the internet is full of each.

### CommonJS — Node's original system

```js
// maths.js
function add(a, b) {
  return a + b;
}
module.exports = { add };
```

```js
// app.js
const { add } = require("./maths");
console.log(add(2, 3));   // 5
```

### ES Modules — the modern system, same as React

```ts
// maths.ts
export function add(a: number, b: number): number {
  return a + b;
}
```

```ts
// app.ts
import { add } from "./maths";
console.log(add(2, 3));   // 5
```

**We write the second kind.** You already know it, and it is what TypeScript expects.

> **A detail that matters later.** We write `import`, but TypeScript compiles it down to `require` for Node. That conversion is invisible — except in exactly one place, which bites almost everybody once. `import` lines all run **before** any other code in the file, no matter where they appear. That is why, in Class 4, the line that loads our settings file has to be the very first import, above everything else. Remember that this footnote exists; it will make sense when you see it.

---

## 2.3 npm and `package.json`

**npm** is the Node Package Manager: a command for installing other people's code, and a public library of over two million packages.

Every Node project has a `package.json` at its root. Create one:

```bash
mkdir node-practice
cd node-practice
npm init -y
```

**Behaviour:** a `package.json` appears with sensible defaults. The `-y` means "say yes to every question".

```json
{
  "name": "node-practice",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "license": "ISC"
}
```

It is the project's identity card and its instruction sheet. Four fields matter to us:

| Field | What it is for |
| --- | --- |
| `name`, `version` | What this project is called |
| `scripts` | Shortcut commands you can run with `npm run <name>` |
| `dependencies` | Packages your app needs **to run** |
| `devDependencies` | Packages you need only **while building** |

### dependencies vs devDependencies

Install something both ways and watch the difference:

```bash
npm install express        # a dependency
npm install -D typescript  # a devDependency  (-D is short for --save-dev)
```

```json
"dependencies": {
  "express": "^5.3.0"
},
"devDependencies": {
  "typescript": "^7.0.2"
}
```

The split is about what your **server in production** actually needs.

- Express must be installed on the live server — without it, your app cannot handle a single request. **Dependency.**
- TypeScript is only needed to *turn your code into JavaScript*. By the time the code is running live, that job is finished. **devDependency.**

> **Why bother?** When you deploy in Class 18, Render can skip devDependencies and install far less. Smaller, faster, fewer things that can break. Getting this wrong does not break anything today, which is exactly why people get it wrong.

### What that `^` means

`"express": "^5.3.0"` does not mean "exactly 5.3.0". The caret means **"5.3.0 or any newer version that does not change the first number"**.

| Written | Accepts | Rejects |
| --- | --- | --- |
| `^5.3.0` | 5.3.1, 5.4.0, 5.9.9 | 6.0.0 |
| `~5.3.0` | 5.3.1, 5.3.9 | 5.4.0 |
| `5.3.0` | only 5.3.0 | everything else |

This follows **semantic versioning** — `MAJOR.MINOR.PATCH`:

- **PATCH** (5.3.**0** → 5.3.1): a bug fix. Safe.
- **MINOR** (5.**3**.0 → 5.4.0): something new added. Still safe — nothing you used was removed.
- **MAJOR** (**5**.3.0 → 6.0.0): something changed or was removed. **Your code may break.**

That is why the caret stops before the major version.

### `package-lock.json` and `node_modules`

Two things appear after `npm install`:

- **`node_modules/`** — the actual downloaded code. Thousands of files, often hundreds of megabytes. **Never commit it.** It is in `.gitignore`, and it is rebuilt by running `npm install`.
- **`package-lock.json`** — a record of the *exact* version of every package installed, including packages your packages depend on. **Always commit it.** It is what guarantees your laptop, your classmate's laptop and the live server all run identical code.

> **Memorise this pair.** `node_modules` out, `package-lock.json` in. Committing `node_modules` is the single most common mistake in a first backend project, and it makes a repository unusable.

### Scripts

Instead of typing long commands, name them:

```json
"scripts": {
  "dev": "tsx watch src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js"
}
```

Then run `npm run dev`. You have used these already — `npm run dev` in the React course was exactly this.

> **One exception:** `npm start` works without the word `run`, because `start` is a special name npm knows about. `npm run start` works too.

---

## 2.4 Why servers must be asynchronous

This is the idea that explains the shape of every line of code you will write for the rest of the course.

**Node runs your JavaScript on a single thread.** One thing at a time. No parallel execution of your code.

That sounds like a disaster for a server. If reading from the database takes 50 milliseconds, and the code simply *waited*, then one slow request would freeze every other user.

Imagine a café with one member of staff:

- **Blocking (synchronous):** take an order, walk to the kitchen, stand there watching the coffee brew, carry it back, and only then look at the next customer. The queue does not move.
- **Non-blocking (asynchronous):** take an order, pass it to the kitchen, immediately serve the next customer, and deliver each coffee whenever the kitchen says it is ready.

Node is the second café. While it is waiting for the database, it is free to start handling other requests. That is how one process serves thousands of people at once.

The rule that falls out of this:

> **Anything that waits must be awaited.** Database queries, sending email, reading a file, calling another API — none of these return an answer immediately. Every one of them is a Promise.

### What `await` is really doing

```ts
const user = await User.findOne({ email });
console.log(user.name);
```

`await` does **not** mean "stop everything and wait". It means:

> "Pause *this function* here. Node, go and do other work. Come back and continue from this exact line when the answer arrives."

Hence the rule you already know: `await` only works inside a function marked `async`.

```ts
// ❌ Wrong — a Promise, not a user. You get the box, not what is inside.
const user = User.findOne({ email });
console.log(user.name);   // undefined

// ✅ Right
const user = await User.findOne({ email });
console.log(user.name);   // "Asha Rai"
```

> **Forgetting `await` is the most common bug in this course**, and it is sneaky, because nothing crashes. You just get `undefined`, or a value that is mysteriously a `Promise`. When something is `undefined` and you cannot see why, check for a missing `await` first.

### Handling failure

Awaited things can fail. The network drops, the database refuses, the email bounces. Wrap them:

```ts
try {
  const user = await User.findOne({ email });
  console.log(user);
} catch (error: unknown) {
  console.error("Something went wrong:", error);
}
```

Notice `error: unknown`, not `error: any`. In JavaScript you can throw *anything* — a string, a number, an object. TypeScript refuses to assume it is an `Error`, so you check before using it:

```ts
const message = error instanceof Error ? error.message : "Unknown error";
```

You will see that exact line in `config/database.ts` in Class 6. It is not ceremony; it is the honest way to read a message off something that might not have one.

---

## 2.5 Putting it together

Make `practice.js` in your `node-practice` folder:

```js
// practice.js
const fs = require("fs/promises");

// Pretend this is a slow database lookup.
function fetchUser(id) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ id, name: "Asha Rai" }), 300);
  });
}

async function main() {
  console.log("1. Starting");

  const user = await fetchUser(7);
  console.log("2. Got the user:", user.name);

  await fs.writeFile("output.txt", `User: ${user.name}\n`);
  console.log("3. Wrote output.txt");

  const contents = await fs.readFile("output.txt", "utf-8");
  console.log("4. Read it back:", contents.trim());
}

main();
console.log("5. This line runs BEFORE number 2. Think about why.");
```

```bash
node practice.js
```

**Behaviour:** the output order is `1`, `5`, `2`, `3`, `4`. Line 5 appears second, even though it is last in the file.

That is the whole lesson in one output. When `main()` hit its first `await`, it paused and handed control back — so Node ran the next available line, which was number 5. Then, 300 milliseconds later, it resumed `main()` exactly where it left off.

A file called `output.txt` now exists in your folder. You just wrote to a disk from JavaScript, which no browser on earth would let you do.

---

## Practice Exercises

1. **Explore `process` (10 minutes)** — Write a script that prints `process.version`, `process.platform`, `process.cwd()` and `process.argv`. Then run it as `node yourfile.js hello world` and work out what `process.argv` contains and why the first two entries look the way they do.

2. **Predict the order** — Before running it, write down the order you expect these four lines to print. Then run it and explain any difference.
   ```js
   console.log("A");
   setTimeout(() => console.log("B"), 0);
   Promise.resolve().then(() => console.log("C"));
   console.log("D");
   ```

3. **A tiny JSON report** — Create a `todos.json` file by hand with four todo objects (title, priority, completed). Write a Node script that reads it with `fs/promises`, parses it, and prints: the total count, how many are complete, and the titles of the high-priority ones. Use `async`/`await` and wrap it in a `try`/`catch`.

4. **Break it deliberately** — Take your script from exercise 3 and remove one `await`. Run it and write down exactly what you see. Then point `readFile` at a file that does not exist and write down what the `catch` block prints. Being able to recognise both of these on sight will save you hours later.

---

## Key Takeaways

- **Node.js** runs JavaScript outside the browser. Same language, different surroundings: you gain files, networking and `process.env`; you lose `window` and `document`.
- `package.json` holds your project's identity, its `scripts`, and two kinds of package. **Dependencies** are needed to run; **devDependencies** only to build.
- `^5.3.0` accepts minor and patch updates but never a major one, because a major version is allowed to break your code.
- **Commit `package-lock.json`. Never commit `node_modules`.**
- Node is **single-threaded and non-blocking**. Anything that waits returns a Promise, so anything that waits must be **awaited** — and a missing `await` gives you `undefined` rather than an error.
- Catch with `error: unknown` and check `instanceof Error` before reading `.message`.
- Next class: **Class 3 — Your First Express Server in TypeScript**: an empty folder becomes a server that answers a real HTTP request.
