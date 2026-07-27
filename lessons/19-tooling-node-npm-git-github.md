# Class 19: Tooling — Node, npm, Git & GitHub

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Classes 14–18 (JavaScript — variables, functions, arrays, objects, modules, async & fetch)

## What You Will Learn
- What Node.js is, and how running JavaScript in Node differs from the browser
- Creating a project with `npm init`, and reading `package.json` (dependencies, devDependencies, semver)
- Installing and running tools with `npm install`, `npm run` and `npx`
- Why `node_modules` is never committed to Git
- Why version control matters, and the core loop: `git add` → `git commit`
- Branching, merging, and pushing to GitHub — including the modern GitHub CLI

This is an **overview**. You will not memorise every command today. The goal is to *recognise* these tools so that when the React phase (from Class 21) fires them at you, they already feel familiar.

---

## 19.1 What is Node.js?

Up to now, every line of JavaScript you have written has lived inside a web page and been run by your browser. But JavaScript is just a language — there is no rule saying it must stay in the browser.

**Node.js is a programme that runs JavaScript on your computer, outside the browser.** It uses the same engine that powers Google Chrome (V8), but wraps it so JavaScript can read files, run command-line tools and start servers.

| Where JavaScript runs | What it can do |
|-----------------------|----------------|
| **Browser** (Chrome, Firefox) | Change the page, listen to clicks, call APIs over `fetch`. No access to your files. Has `window` and `document`. |
| **Node.js** (your terminal) | Read and write files, run command-line tools. **No `window`, no `document`, no DOM.** |

You are **not** going to write servers in this course — this is a front-end course. We need Node for one reason only: **every modern front-end tool runs on it.** Vite, TypeScript, Tailwind, shadcn — all are command-line programmes written in JavaScript that need Node to run.

> **Analogy:** the browser is the kitchen where you cook web pages. Node.js is the workshop out the back where you sharpen the knives and build the trolleys. Different jobs, both needed.

You already installed Node in Class 1. Check it:

```bash
node -v
npm -v
```

**Expected output** (two version numbers; anything `v18` or above is fine):

```
v20.11.0
10.2.4
```

If you get an error, reinstall the LTS version from [nodejs.org](https://nodejs.org).

---

## 19.2 Running a `.js` file with Node

Create a folder (e.g. `Desktop/node-playground`), open it in VS Code, and make `hello.js`:

```js
// hello.js
const name = "Triton";
console.log(`Hello from Node, ${name}!`);

const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map((n) => n * 2);
console.log("Doubled:", doubled);
```

Open the terminal (`View → Terminal` or `` Ctrl+` ``) and run:

```bash
node hello.js
```

**Expected output:**

```
Hello from Node, Triton!
Doubled: [ 2, 4, 6, 8, 10 ]
```

No HTML, no browser, no `<script>` tag — Node loaded your file straight into its JavaScript engine.

> **Try this:** add `console.log(document);` to `hello.js` and re-run. You will get `ReferenceError: document is not defined` — proof that the DOM does not exist in Node.

---

## 19.3 What is npm?

**npm** stands for **N**ode **P**ackage **M**anager. It ships with Node and does two jobs:

1. **Downloads packages** — chunks of reusable code other developers have published.
2. **Manages your project** — records which packages you depend on so anyone can rebuild it.

A **package** is a folder of JavaScript published on the npm registry ([npmjs.com](https://www.npmjs.com/)). Some you will meet later in this course:

| Package | What it does |
|---------|--------------|
| `react` | The React library itself |
| `vite` | The build tool that runs our dev server |
| `typescript` | The TypeScript compiler |
| `tailwindcss` | The utility-first CSS framework |
| `zod` | Data validation |

---

## 19.4 Creating a project with `npm init`

Every npm project starts with a `package.json` file. Let's make one:

```bash
mkdir greeter-app
cd greeter-app
npm init -y
```

The `-y` flag means "say yes to all the defaults" so you are not asked ten questions. Open the folder in VS Code and look at the generated `package.json`:

```json
{
  "name": "greeter-app",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC"
}
```

> **Think of `package.json` as a recipe card.** It names the project, lists the ingredients (packages) it needs, and the commands (scripts) you can run to cook it.

---

## 19.5 Anatomy of `package.json`

The fields you will actually care about:

| Field | What it does |
|-------|--------------|
| `name` | The project name (lowercase, no spaces). |
| `version` | The version, in the form `MAJOR.MINOR.PATCH` (e.g. `1.4.2`). |
| `scripts` | Custom commands you run with `npm run`. |
| `dependencies` | Packages your **finished app needs to run** (e.g. React). |
| `devDependencies` | Packages **only needed while developing** (e.g. TypeScript, Vite). |

### dependencies vs devDependencies

- A user running your finished React app needs **React** itself in the bundle → `dependencies`.
- A user does **not** need the TypeScript compiler at runtime — the code is already compiled to JavaScript before it reaches them → `devDependencies`.

The split keeps production builds smaller and clearer.

---

## 19.6 Semantic versioning, `^` and `~`

Open any real `package.json` and versions look like this:

```json
"dependencies": {
  "react": "^18.3.1",
  "axios": "~1.7.2"
}
```

Versions follow **semantic versioning** (semver): `MAJOR.MINOR.PATCH`.

| Part | Bumped when… |
|------|--------------|
| **MAJOR** (`18.x.x`) | Breaking changes — old code might stop working. |
| **MINOR** (`x.3.x`) | New features added, old code still works. |
| **PATCH** (`x.x.1`) | Bug fixes only. |

The symbol in front tells npm how flexible it may be when updating:

| Symbol | Meaning | Example range |
|--------|---------|---------------|
| `^18.3.1` | Any **minor or patch** update, no major change. | `>=18.3.1 <19.0.0` |
| `~1.7.2` | Only **patch** updates. | `>=1.7.2 <1.8.0` |
| `18.3.1` | Exact version, never change. | only `18.3.1` |

`^` is the default `npm install` adds, and it is the right choice most of the time.

---

## 19.7 Installing packages

Inside `greeter-app`, install one production dependency and one dev-only tool:

```bash
# A production dependency — code your app needs to run
npm install chalk

# A dev-only dependency — only needed while developing
npm install --save-dev prettier
```

Shorthand forms you will see everywhere:

```bash
npm i chalk            # same as npm install chalk
npm i -D prettier      # same as npm install --save-dev prettier
```

Three things just happened:

1. A `node_modules/` folder appeared — full of downloaded code.
2. A `package-lock.json` file appeared — a lockfile recording the **exact** versions used.
3. Your `package.json` gained:

```json
"dependencies": {
  "chalk": "^5.3.0"
},
"devDependencies": {
  "prettier": "^3.3.3"
}
```

> `package.json` says "any 5.x of chalk is fine". `package-lock.json` says "but right now, in this project, we use exactly 5.3.0". **Commit both files to Git.**

---

## 19.8 npm scripts and `npm run`

The `scripts` block lets you give friendly names to commands. Edit `package.json` so it includes:

```json
{
  "name": "greeter-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node index.js",
    "format": "prettier --write ."
  },
  "dependencies": { "chalk": "^5.3.0" },
  "devDependencies": { "prettier": "^3.3.3" }
}
```

(The `"type": "module"` line lets you use `import` in your `.js` files.) Create `index.js`:

```js
// index.js
import chalk from "chalk";

const name = process.argv[2] ?? "world";
console.log(chalk.green(`Hello, ${name}!`));
```

Now run:

```bash
npm start
npm start -- Prabin
```

**Expected output:**

```
Hello, world!
Hello, Prabin!
```

Rules of thumb:

- `npm start` and `npm test` are special — you can drop the `run`.
- Every other script needs `npm run <name>` (e.g. `npm run format`).
- Anything after `--` is passed on to the underlying command.

---

## 19.9 `npx` — run a package without installing it

Sometimes you want a tool **once** without adding it to your project. `npx` downloads it, runs it, and forgets it:

```bash
# Scaffold a new React + Vite project (you will use this in Class 21)
npx create-vite@latest my-app

# Initialise shadcn/ui in an existing project
npx shadcn@latest init
```

You will see `npx` constantly when bootstrapping projects. The rule:

- **One-off tool?** Use `npx`.
- **Tool this project uses every day?** `npm install --save-dev` it.

---

## 19.10 `node_modules` and `.gitignore`

After a few installs, `node_modules/` can hold **thousands of files** and grow to hundreds of megabytes.

**Golden rules:**

1. **Never** edit anything inside `node_modules/` — it gets wiped on the next `npm install`.
2. **Never** commit `node_modules/` to Git. It is huge, machine-specific and fully re-creatable.
3. Anyone who clones your project rebuilds it with one command: `npm install`.

Create a `.gitignore` in the project root so Git ignores it:

```
node_modules
dist
.env
.DS_Store
```

**Every Node project gets a `.gitignore` with `node_modules` in it from day one.** We will use Git properly right now.

---

## 19.11 Why version control?

Imagine playing a long video game. You spend three hours building a base, then a dragon destroys it. Without saves you start from scratch. With saves, you reload and try again.

**Git is the save-game system for your code.** Each time you "save" (a **commit**), Git snapshots every file. Later you can:

- Look at any old snapshot.
- Compare two versions to see exactly what changed.
- Revert if something goes wrong.
- Try a risky experiment on a separate save slot (a **branch**) without touching the main one.

**GitHub** is a website that hosts your Git repositories online so you can back them up, share them and collaborate. **Git is the tool, GitHub is the cloud service.** Real projects use both together.

Confirm Git is installed (from Class 1):

```bash
git --version
```

**Expected output** (any recent version):

```
git version 2.42.0
```

### First-time setup (once per machine)

Git labels every commit with your name and email:

```bash
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
git config --global init.defaultBranch main
```

> Use the **same email you use on GitHub** so your commits link to your profile.

---

## 19.12 Your first commit

Git moves your files through three areas:

```
Working directory   →   Staging area   →   Repository
   (your edits)         (git add)          (git commit)
```

Turn the `greeter-app` folder into a repository and make a first save:

```bash
cd greeter-app
git init
git status         # files show as "Untracked"
git add .          # stage everything (the . means "this whole folder")
git commit -m "Initial commit: greeter app skeleton"
```

**Expected output (commit):**

```
[main (root-commit) e7a1b2c] Initial commit: greeter app skeleton
 4 files changed, 27 insertions(+)
 create mode 100644 .gitignore
 create mode 100644 index.js
 create mode 100644 package.json
 create mode 100644 package-lock.json
```

Now `git status` says `nothing to commit, working tree clean`. See your history:

```bash
git log --oneline
```

You should see one line: your commit's short ID and message.

---

## 19.13 Writing good commit messages

A commit message is a note to your future self explaining **why** a change happened. Write it in the **imperative mood**, as if completing *"If applied, this commit will…"*:

| Good | Bad |
|------|-----|
| `Add login form` | `Added login form` |
| `Fix typo in README` | `fixed some stuff` |
| `Remove unused chalk import` | `update` |
| `Refactor greet function` | `final final v2 FIXED` |

Simple rule: **first line 50 characters or fewer, capitalised, no full stop.**

---

## 19.14 Branching and merging

A **branch** is an independent line of work — a separate save slot for trying something new without disturbing your stable code.

```bash
# Create a branch and switch to it in one go
git switch -c feature/coloured-output

# List branches (the * marks the current one)
git branch
```

Make a change (e.g. add a line to `index.js`), then commit it **on the branch**:

```bash
git add index.js
git commit -m "Add yellow tagline to greeting"
```

`main` is untouched. When you are happy, switch back and **merge**:

```bash
git switch main
git merge feature/coloured-output
git branch -d feature/coloured-output   # delete the finished branch
```

| Merge outcome | What it means |
|---------------|---------------|
| **Fast-forward** | `main` had no new commits, so Git just moves the `main` pointer forward. Clean and linear. |
| **Merge commit** | `main` had its own new commits, so Git creates a commit joining the two histories. |

> **Why branch in a solo project?** Because real teams always work in branches. Forming the habit now saves your bacon later.

---

## 19.15 Pushing to GitHub

Now push this local repository to the cloud. You already signed in with the GitHub CLI in Class 1 (`gh auth status` should say *Logged in as …*). There are two ways — the modern one first, which **this course prefers**.

### Path A (recommended) — one command with the GitHub CLI

From the project folder:

```bash
gh repo create greeter-app --public --source . --remote origin --push
```

| Flag | Meaning |
|------|---------|
| `greeter-app` | Name of the new repo on GitHub |
| `--public` | Make it public (use `--private` to keep it to yourself) |
| `--source .` | Use the current folder as the source |
| `--remote origin` | Add the new URL as the remote called `origin` |
| `--push` | Push the current branch to it right now |

**Expected output:**

```
✓ Created repository yourname/greeter-app on GitHub
✓ Added remote https://github.com/yourname/greeter-app.git
✓ Pushed commits to https://github.com/yourname/greeter-app.git
```

Open the URL — your files are live on GitHub. No password prompt, because `gh auth login` (Class 1) already authorised both `gh` and `git push`.

### Path B (traditional) — click first, then push

The older flow you will still see in tutorials — handy if `gh` is not installed:

1. On [github.com](https://github.com), click **New repository**, name it `greeter-app`.
2. **Do not** tick "Add a README" — we already have a local project. Click **Create repository**.
3. Copy the **HTTPS** URL it shows you, then in the terminal:

```bash
git remote add origin https://github.com/yourname/greeter-app.git
git branch -M main
git push -u origin main
```

The `-u` means "remember this remote branch, so future `git push` needs no extra typing." You only need it on the first push.

### Cloning the other way

To bring an existing GitHub project **down** onto your machine:

```bash
git clone https://github.com/some-user/some-project.git
cd some-project
npm install
```

That is how you start work on every shadcn template and open-source project.

---

## 19.16 The daily commands you will actually use

```bash
git status                # What has changed?
git add .                 # Stage everything
git commit -m "Message"   # Save a snapshot
git log --oneline         # See history
git switch -c new-branch  # Create + switch to a branch
git switch main           # Switch to an existing branch
git merge other-branch    # Merge another branch into the current one
git push                  # Send commits to GitHub
git pull                  # Get the latest commits from GitHub
git clone <url>           # Copy a remote repo locally
```

Bookmark this block. 90% of your Git life is right here.

---

## Practice Exercises

1. **Build a tiny greeter project** — Create a folder `morning-greeter`, run `npm init -y`, add `"type": "module"`. Install `chalk`, create an `index.js` that prints a coloured "Good morning, `<name>`!" using the first command-line argument, add a `greet` script, and run `npm run greet -- Prabin`.

2. **Read a real `package.json`** — Open `https://github.com/vitejs/vite/blob/main/package.json` in your browser. Find three packages in `devDependencies` you do not recognise, and write a one-sentence description of each in a `notes.md` file. Note which versions use `^` and which are exact.

3. **Take your portfolio public** — `cd` into the portfolio page from Class 13, run `git init`, add a `.gitignore` (`node_modules`, `.DS_Store`, `.env`), commit `"Initial commit: portfolio page"`, then push with `gh repo create my-portfolio --public --source . --remote origin --push`. Confirm it appears at `github.com/yourname/my-portfolio`.

4. **Practise a branch flow** — In your portfolio repo, run `git switch -c feature/new-section`, add a "Skills" section to your HTML and commit on the branch. Switch back to `main`, merge the branch, delete it, then `git push` and check the commit in GitHub's history tab.

---

## Key Takeaways
- **Node.js** runs JavaScript outside the browser — no DOM, but access to files and command-line tools. Every front-end tool we use runs on it.
- **`npm init -y`** scaffolds `package.json`, the recipe card of every JavaScript project.
- **`dependencies`** ship with your app; **`devDependencies`** are only needed while you build it; **semver** (`^`, `~`) controls how flexible npm is when updating.
- **`npm run <script>`** runs a named command; **`npx`** runs a package once without installing it; **`node_modules/`** is always in `.gitignore`.
- **Git** snapshots your code, **GitHub** stores it in the cloud — the loop is **edit → `git add` → `git commit` → `git push`**.
- **Branches** let you experiment safely; **merges** bring the work back; the GitHub CLI's `gh repo create … --push` publishes a repo in one line.
- Next class: **TypeScript Basics** — the language we will use for every line of React from Class 21 onwards.
</content>
</invoke>
