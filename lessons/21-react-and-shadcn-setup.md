# Class 21: React + shadcn Project Setup

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Classes 14–20 (JavaScript basics, DOM & events, modern JS/modules, and TypeScript basics)

## What You Will Learn
- What React is and why we build user interfaces from **components** (the LEGO-brick idea)
- What **Vite** is and what **HMR** (hot module replacement) gives you while you work
- How to scaffold a modern React project in **one step** with `npx shadcn@latest init -t vite`
- Your way around the key files Vite creates, and what the `@/` import alias means
- How to add your first **shadcn** component (`button`) and render a violet greeting
- The idea of a `src/data/` folder — where your content will live as you build the portfolio

---

## 21.1 Welcome to the React phase

Well done — you now know HTML, CSS, JavaScript and a little TypeScript. From today, everything comes together. Over Classes 21–33 you will build **one real project**: a personal **portfolio website** with a small **dashboard**, and deploy it to the internet.

Everything so far was practice. This is the real thing.

We build it with **React** — the most widely used tool in the world for building user interfaces. If you can build with React, you can get a front-end job.

---

## 21.2 What is React?

Imagine building a wall with **LEGO bricks**. Each brick is small, self-contained and reusable. You snap bricks together to make bigger things — a window, a door, a whole house. If one brick breaks, you replace just that brick, not the whole wall.

**React works the same way.** You build your interface from small pieces called **components**. A button is a component. A navigation bar is a component. A whole page is just lots of components snapped together.

```
        App                 ← the whole page (one big component)
        ├── Navbar          ← a component
        ├── Hero            ← a component
        ├── Skills          ← a component
        │   ├── Card        ← a smaller component, reused
        │   └── Card
        └── Footer          ← a component
```

Why is this so useful?

| Old way (plain JS) | React way (components) |
| --- | --- |
| One giant HTML file | Small, named pieces |
| Copy-paste the same markup everywhere | Write once, reuse everywhere |
| Hunt through the file to fix a button | Open `Button`, fix it once |
| Manually update the DOM on every change | React updates the screen for you |

That last row is the magic: in plain JavaScript you had to use `document.querySelector` and change the DOM by hand (remember Class 17). In React, you describe **what the screen should look like** for your current data, and React works out how to update the page. You stop touching the DOM directly.

Each component is written in a file ending in **`.tsx`** — that is TypeScript (`.ts`) plus a special syntax for describing UI called **JSX**. We meet JSX properly in Class 22; today we just get the project running.

---

## 21.3 What is Vite (and what is HMR)?

React code needs a **build tool** — a program that takes your `.tsx` files, understands your `import` statements, and turns everything into files a browser can run. It also runs a small local web server so you can preview your work.

**Vite** (pronounced "veet", French for "quick") is that tool. It is the modern standard, and it is fast.

The best part is **HMR — Hot Module Replacement**. Think of it like editing a document with **live preview always on**:

- You start Vite once with `npm run dev`.
- You keep the browser open.
- Every time you **save a file**, the page updates **instantly** — usually without even reloading, and without losing what you typed in a form.

No more pressing refresh a hundred times. Save, and the change appears. You will love it.

---

## 21.4 Scaffold the project in one step

Normally you would set up React, then TypeScript, then Tailwind, then shadcn — four separate jobs. The **shadcn CLI** does all of it for us in a single command.

> **shadcn/ui** is a collection of beautifully designed, ready-made components (buttons, cards, forms) that you copy into your own project and can edit freely. You will love it.

Open your terminal, `cd` into the folder where you keep your projects, and run:

```bash
npx shadcn@latest init -t vite
```

- `npx` runs a package without permanently installing it (you met npm in Class 19).
- `shadcn@latest` uses the newest version of the tool.
- `init` means "set up a new project".
- `-t vite` (short for `--template vite`) says "use the Vite + React + TypeScript template".

### Answering the CLI prompts

The tool now asks you a few questions. **The exact wording may vary slightly by version** — that is normal. Answer along these lines:

| Prompt | What to type / choose | Why |
| --- | --- | --- |
| Project name | `my-portfolio` | This becomes your project folder. Use this exact name. |
| Which base colour would you like to use? | `Slate` | A clean, neutral grey base. We add violet on top later. |
| (Any confirmation prompts) | Press **Enter** / choose **Yes** | Accept the sensible defaults. |

The tool then downloads everything and creates a folder called **my-portfolio**. This can take a minute — it is installing React, Vite, TypeScript, Tailwind and shadcn all at once.

> **Tip**: If a prompt offers a package manager, choose **npm**. If it asks to install dependencies for you, say **Yes** — that saves you the `npm install` step below.

### Start it up

```bash
cd my-portfolio
npm install
npm run dev
```

- `cd my-portfolio` moves your terminal **into** the new folder.
- `npm install` downloads the project's dependencies (skip if the CLI already did it).
- `npm run dev` starts Vite's dev server with HMR.

You should see something like:

```
  VITE v6.0.0  ready in 412 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h + enter to show help
```

Open **http://localhost:5173/** in your browser. You will see a starter page. It works. You have a live React app running on your machine.

> Keep this terminal running while you code. To stop the server later, press **Ctrl + C**.

---

## 21.5 The stack you just got

That one command gave you a genuinely modern, professional setup:

| Piece | What it does |
| --- | --- |
| **React 19** | Builds the UI from components |
| **Vite** | Runs the dev server + builds for production (with HMR) |
| **TypeScript** | Adds types to catch mistakes early (Class 20) — we write **`.tsx`** |
| **Tailwind CSS v4** | Style with utility classes, right in your markup |
| **shadcn/ui** | Ready-made components you copy in and own |

This is the same kind of stack used by real companies. You are not learning a toy.

---

## 21.6 A tour of the key files

Open the `my-portfolio` folder in VS Code (`code .` from inside the folder). Do not worry about every file — here are the ones that matter.

```
my-portfolio/
├── index.html            ← the single HTML page the browser loads
├── package.json          ← project name, scripts, dependencies
├── components.json        ← shadcn's settings (where components go, styling)
├── vite.config.ts         ← Vite's settings (plugins + the @/ alias)
├── tsconfig.json          ← TypeScript settings (also knows about @/)
└── src/                   ← YOUR code lives here
    ├── main.tsx           ← the entry point — starts React
    ├── App.tsx            ← the main component (edit this!)
    └── index.css          ← global styles + Tailwind + theme colours
```

**`index.html`** — surprisingly short. The important line is one empty element:

```html
<div id="root"></div>
```

That empty `<div>` is where React draws your **entire** app. Everything you see on screen gets placed inside it.

**`src/main.tsx`** — the starting pistol. It finds that `#root` element and tells React to render your `<App />` inside it:

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

You rarely edit this file. Just know: **`main.tsx` is where React grabs the page and starts.**

**`src/App.tsx`** — your main component, and the file you will edit most today.

**`src/index.css`** — global styles. At the very top you will see Tailwind switched on with one line:

```css
@import "tailwindcss";
```

This file also holds your **theme colours** as variables (light and dark mode). We will turn the accent colour **violet** in a later class.

**`components.json`** — a small settings file shadcn created. It remembers where to put new components and which style you chose. You rarely open it, but the CLI reads it every time you add a component.

**`vite.config.ts`** — Vite's configuration. It contains the React plugin, the Tailwind plugin, and the important `@` alias (see next).

---

## 21.7 The `@/` import alias

As your project grows, imports can get ugly:

```tsx
// Without an alias — how many ../ is that?!
import { Button } from "../../../components/ui/button"
```

The template sets up a shortcut: **`@/` means "the `src/` folder"**, no matter which file you are in. So the same import becomes:

```tsx
// With the @ alias — always clean, from anywhere
import { Button } from "@/components/ui/button"
```

Read `@/components/ui/button` as **"`src`/components/ui/button"**. This alias is configured for you in both `vite.config.ts` and `tsconfig.json`, so Vite and TypeScript both understand it. We use `@/` for **every** import from now on.

---

## 21.8 Add your first shadcn component

shadcn does not ship a big library you install once. Instead, you **add components one at a time**, and they get copied into your own `src/components/ui/` folder — yours to keep and edit.

Add a button. **Stop the dev server first if you like (Ctrl + C), or open a second terminal in the same folder**, then run:

```bash
npx shadcn@latest add button
```

This creates a new file: **`src/components/ui/button.tsx`**. Open it if you are curious — it is a normal `.tsx` component. You now own a professional, accessible button.

### Adding any component you need

`button` was just an example. You add **any** shadcn component the same way — swap `button` for the name you want. Over the next classes we will add several:

```bash
npx shadcn@latest add card
npx shadcn@latest add badge input textarea label   # add several at once
npx shadcn@latest add dialog dropdown-menu skeleton
```

Each one lands in `src/components/ui/`, ready to import with `@/components/ui/<name>`. You do not need to memorise them — when a class needs a component, it tells you exactly which one to add.

> **Bookmark the official docs** — they are clear, searchable and always up to date:
> - **Installation (Vite):** [ui.shadcn.com/docs/installation/vite](https://ui.shadcn.com/docs/installation/vite) — the same one-step setup you just did.
> - **All components:** [ui.shadcn.com/docs/components](https://ui.shadcn.com/docs/components) — browse the full list, each with a live demo and its exact `add` command.
> - **Example — the Button:** [ui.shadcn.com/docs/components/base/button](https://ui.shadcn.com/docs/components/base/button) — shows every variant (`default`, `outline`, `ghost`…), sizes, and code you can copy.
>
> Whenever you meet a new component in this course, look it up there to see what else it can do.

Restart the dev server if you stopped it:

```bash
npm run dev
```

---

## 21.9 Your first edit — a violet greeting

Open **`src/App.tsx`** and replace everything in it with this:

```tsx
import { Button } from "@/components/ui/button"

export default function App() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6">
      <h1 className="text-4xl font-bold tracking-tight text-violet-600">
        Hello, React!
      </h1>
      <p className="text-muted-foreground">
        My portfolio starts here.
      </p>
      <Button>Get started</Button>
    </div>
  )
}
```

**Save the file.** Thanks to HMR, the browser updates instantly. You should see:

- A large heading **"Hello, React!"** in **violet**, centred on the page
- A quieter line of text beneath it
- A styled **Get started** button

Let's read what happened, without going deep (JSX is Class 22):

- `export default function App()` — a component is just a function that **returns** what to show.
- The `text-violet-600`, `text-4xl`, `flex` bits are **Tailwind** classes doing the styling — no separate CSS file needed.
- `<Button>Get started</Button>` is the shadcn component you just added, imported with the `@/` alias.

> **Try changing this and see what happens.** Change `text-violet-600` to `text-emerald-600`, or edit `Hello, React!` to your own name. Save — the page updates the moment you do. That is HMR working for you.

---

## 21.10 The `src/data/` idea (the plan)

Here is the philosophy for the whole project — the thing that makes it feel professional.

**We keep your content separate from your components.**

Instead of typing your name, your projects and your skills directly inside components, we will put them in plain files inside a **`src/data/`** folder — for example `src/data/profile.ts` and `src/data/projects.ts`. The components then **read** from those files.

Think of it like a **stage and a script**:

- The **components** are the stage, lights and actors — how things look and behave.
- The **`data/` files** are the script — the actual words and content.

Why this matters for you:

- To update your portfolio, you edit **one small data file**, not tangled markup.
- The same component (say, a project card) can display **any** project just by feeding it different data.
- Designers and beginners can change content safely without breaking the layout.

We do not create the `data/` folder today — we build it up gradually from Class 22 onward. For now, just hold the idea: **content lives in `src/data/`, and components read from it.**

This is your portfolio's `src/` tree at the end of today:

```
my-portfolio/src/
├── main.tsx
├── App.tsx                    ← you edited this (violet greeting + Button)
├── index.css
└── components/
    └── ui/
        └── button.tsx         ← added with shadcn
```

Small, but it runs, it is styled, and it is real. Every future class adds to this tree.

---

## Practice Exercises

1. **Make it yours** — In `App.tsx`, change the heading text to `Hi, I'm <Your Name>` and change the paragraph to one sentence about what you want to build. Save and confirm the page updates instantly. Note *how* fast HMR is.

2. **Play with the theme colour** — Swap `text-violet-600` for at least three other Tailwind colours (`text-rose-600`, `text-sky-600`, `text-amber-600`). Which do you like best? Keep your favourite. Then try `text-5xl` and `text-3xl` on the heading and pick a size.

3. **Add a second button** — Add another `<Button>` beneath the first (for example `<Button variant="outline">Learn more</Button>`). Save and see the two button styles side by side. What does `variant="outline"` change?

4. **Prove you understand the alias** — In your own words (as a one-line comment at the top of `App.tsx`), write what `@/components/ui/button` points to on disk. Then confirm the file really exists at `src/components/ui/button.tsx`.

---

## Key Takeaways
- **React** builds interfaces from small, reusable **components** — like snapping together LEGO bricks. You describe what the screen should look like; React updates the DOM for you.
- **Vite** is the fast build tool and dev server; **HMR** updates the browser the instant you save, without losing your place.
- `npx shadcn@latest init -t vite` scaffolds the whole modern stack in one step: **React 19 + Vite + TypeScript + Tailwind v4 + shadcn**. We write **`.tsx`** files. CLI prompts may vary slightly by version.
- The `@/` alias means **the `src/` folder** — use it for every import.
- Add **any** shadcn component with `npx shadcn@latest add <name>` (e.g. `add button`, `add card badge`); they are copied into `src/components/ui/` for you to own.
- Bookmark the docs: [installation (Vite)](https://ui.shadcn.com/docs/installation/vite), [all components](https://ui.shadcn.com/docs/components) and per-component pages like the [Button](https://ui.shadcn.com/docs/components/base/button) — each has a live demo and its `add` command.
- Content will live in **`src/data/`** and components will read from it — we build that from next class.
- Next class: **JSX & Your First Components** — the rules of JSX, and writing your own `Navbar` and `Footer` components fed from a data file.
