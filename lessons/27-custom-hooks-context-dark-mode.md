# Class 27: Custom Hooks, Context & Dark Mode

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 26 (useState, events & lifting state)

## What You Will Learn
- What a **custom hook** is, and the two simple **rules of hooks** you must always follow.
- How to build a reusable, typed `useLocalStorage<T>` hook that remembers data between page reloads.
- The **prop-drilling** problem — why passing props through many layers becomes painful.
- The **Context API** (`createContext`, a `Provider`, and `useContext`) and how to wrap it in a tidy `useTheme` hook.
- How to add **dark mode** by toggling a `.dark` class on the `<html>` element, driven by violet theme tokens.

---

## Where We Are

We are still building **my-portfolio**. Here is our `src/` tree at the start of this class. The three new files we add today are marked **← new**.

```
my-portfolio/
└── src/
    ├── main.tsx                 ← we edit this today
    ├── App.tsx
    ├── index.css                ← we edit this today
    ├── lib/
    │   └── utils.ts
    ├── types/
    │   └── index.ts
    ├── data/
    │   ├── site.ts
    │   ├── navigation.ts
    │   ├── profile.ts
    │   ├── skills.ts
    │   └── projects.ts
    ├── hooks/
    │   └── use-local-storage.ts     ← new
    ├── context/
    │   └── theme-context.tsx        ← new
    └── components/
        ├── ui/                       (button, card, badge, separator…)
        ├── layout/
        │   ├── Navbar.tsx           ← we edit this today
        │   └── Footer.tsx
        ├── theme-toggle.tsx          ← new
        └── sections/
            ├── Hero.tsx
            ├── About.tsx
            ├── Skills.tsx
            └── Projects.tsx
```

By the end of the hour, clicking a Sun/Moon button in the navbar will flip the whole site between light and dark — and it will **remember your choice** even after you refresh.

---

## 27.1 What Is a Custom Hook?

In Class 26 you used built-in hooks like `useState`. A **custom hook** is simply a normal function whose name starts with `use`, and which is allowed to call other hooks inside it.

Think of a hook like a **kitchen recipe card**. `useState` is a recipe the React team wrote for you. A custom hook is a recipe *you* write once, so you can reuse the same steps in many components without copying and pasting.

Two things make a function a hook:
1. Its name **starts with `use`** (e.g. `useLocalStorage`, `useTheme`). This is how React and your editor know it may contain hooks.
2. It **may call other hooks** inside it (like `useState` or `useEffect`).

### The Rules of Hooks

There are just two rules, and they never change:

| Rule | What it means | Why |
| --- | --- | --- |
| **Only call hooks at the top level** | Never call a hook inside an `if`, a loop, or a nested function. | React relies on hooks being called in the **same order** every render. |
| **Only call hooks from React functions** | Call them from components (functions returning JSX) or from other custom hooks — never from plain helper functions. | Hooks need to be tied to a component's lifecycle. |

```tsx
// ❌ Wrong — hook hidden inside an if
function Bad() {
  if (loggedIn) {
    const [count, setCount] = useState(0) // breaks the rules
  }
}

// ✅ Right — hook at the top level, every render
function Good() {
  const [count, setCount] = useState(0)
  if (loggedIn) {
    // use count here — fine
  }
}
```

Keep the two rules in mind and everything else about hooks is straightforward.

---

## 27.2 Building `useLocalStorage<T>`

The browser gives every website a small storage box called **localStorage** — a place to keep little bits of text that survive a page refresh. We will wrap it in a custom hook so any component can "remember" a value with one line.

Notice the `<T>` — that is a **generic type**. It means "this hook works with any type: a `string`, a `number`, an object, whatever you pass in." TypeScript fills in `T` from the value you give it.

Create `src/hooks/use-local-storage.ts`:

```ts
import { useEffect, useState } from "react"

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key)
    return stored ? (JSON.parse(stored) as T) : initialValue
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}
```

Let us read it slowly:

- **`useState<T>(() => …)`** — we pass a *function* to `useState`. React runs it only once, on the first render, to work out the starting value. Inside, we look in localStorage: if something is stored we `JSON.parse` it back into a real value; otherwise we fall back to `initialValue`.
- **`useEffect`** — whenever `value` changes, we save it back to localStorage as text with `JSON.stringify`. (You will learn `useEffect` in depth in Class 31; for now, read it as "run this whenever `value` changes".)
- **`as const`** — this tells TypeScript to treat the returned array as a fixed pair `[value, setValue]`, exactly like `useState` does, so you can rename them when you use it.

You use it just like `useState`, but it remembers:

```tsx
const [name, setName] = useLocalStorage<string>("username", "Guest")
```

**Try it and see what happens.** Type a value, refresh the page — it is still there. That is the whole point.

---

## 27.3 The Prop-Drilling Problem

Now imagine we want a theme (light or dark) that **many** components need — the navbar, the toggle button, maybe every section. With plain props, the theme value has to be passed down by hand through every layer:

```tsx
// The theme has to travel through components that don't even use it
<App theme={theme}>
  <Navbar theme={theme}>
    <ThemeToggle theme={theme} setTheme={setTheme} />
  </Navbar>
</App>
```

Passing a prop down through many layers just to reach a deep component is called **prop drilling**. It is like passing a note across a classroom row by row: the people in the middle do not care about the note, they just have to keep passing it.

For a value that lots of components share — theme, logged-in user, language — this quickly becomes messy. **Context** solves it.

---

## 27.4 The Context API

Context lets you put a value in one place and read it **anywhere** in the tree below, no drilling. It has three parts:

| Part | Job | Analogy |
| --- | --- | --- |
| `createContext` | Creates the shared "channel". | A radio station. |
| `Provider` | Wraps your app and **broadcasts** the value. | The radio transmitter. |
| `useContext` | Reads the value from any component inside. | A radio receiver. |

Any component wrapped by the Provider can tune in with `useContext` — no matter how deep it is.

### Building the ThemeProvider

Create `src/context/theme-context.tsx`:

```tsx
import { createContext, useContext, useEffect, type ReactNode } from "react"
import { useLocalStorage } from "@/hooks/use-local-storage"

type Theme = "light" | "dark"
type ThemeContextValue = { theme: Theme; toggleTheme: () => void }

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<Theme>("theme", "light")

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(theme)
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"))

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider")
  return ctx
}
```

What each piece does:

- **`type Theme = "light" | "dark"`** — a value that can only ever be one of these two words. TypeScript now stops us using any other string.
- **`createContext<…>(undefined)`** — we create the channel. It starts as `undefined` so we can detect when a component tries to read it *outside* the provider (see the `useTheme` guard below).
- **`ThemeProvider`** — our own component. It stores the theme with `useLocalStorage` (so the choice survives a refresh), toggles the `.dark` / `.light` class on `<html>` via `useEffect`, and broadcasts `{ theme, toggleTheme }` to everything inside it.
- **`{ children }: { children: ReactNode }`** — `children` is whatever we wrap the provider around (our whole app). `ReactNode` is the type for "any renderable React content".
- **`useTheme`** — a **typed custom hook** that reads the context. If `ctx` is `undefined` it means someone used `useTheme` outside a `ThemeProvider`, so we `throw` a clear error instead of a confusing crash later. This is a very common, professional pattern.

### Why wrap `useContext` in `useTheme`?

Two reasons:
1. **Safety** — the guard turns a silent bug into a loud, readable error message.
2. **Tidiness** — components just write `const { theme, toggleTheme } = useTheme()` and never touch `ThemeContext` directly.

---

## 27.5 The Theme Toggle Button

Now a small component that reads the context and flips the theme. Create `src/components/theme-toggle.tsx`:

```tsx
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/context/theme-context"

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  return (
    <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggleTheme}>
      {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  )
}
```

Notice how little this component needs. It never received a single prop — it simply **tuned in** with `useTheme()`. When it is dark we show a **Sun** (click to go bright); when it is light we show a **Moon** (click to go dark). The `aria-label` keeps it accessible for screen-reader users.

---

## 27.6 Wrapping the App in `<ThemeProvider>`

The Provider must sit **above** every component that wants the theme. Open `src/main.tsx` and wrap `<App />`:

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App"
import { ThemeProvider } from "@/context/theme-context"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
```

Now **anything** inside `<App />` can call `useTheme()`. In later classes we will add more providers here (a router in Class 30, React Query in Class 31), but `ThemeProvider` will keep its place.

---

## 27.7 Adding the Toggle to the Navbar

Drop `<ThemeToggle />` into the navbar's right-hand cluster (the group next to the Resume button). In `src/components/layout/Navbar.tsx`, import it and add it:

```tsx
import { ThemeToggle } from "@/components/theme-toggle"
// …other imports stay the same

// …inside the returned JSX, in the right-hand cluster:
<div className="flex items-center gap-1">
  <a
    href={siteConfig.resumeUrl}
    target="_blank"
    rel="noreferrer"
    className={buttonVariants({ size: "sm", className: "hidden md:inline-flex" })}
  >
    Resume
  </a>
  <ThemeToggle />
</div>
```

Save and look at the top-right of your site: a Sun/Moon button now sits beside **Resume**. Click it — but nothing changes visually yet, because we have not told the site what "dark" should *look* like. That is the final step.

---

## 27.8 Dark Mode with the `.dark` Class Strategy

Our `ThemeProvider` adds a `dark` class to the `<html>` element when the theme is dark. Tailwind + shadcn use that class to switch a whole set of **CSS variables** (called **theme tokens**) — colours for background, text, primary buttons, and so on.

The idea: define your colours **once** as variables. Components never hard-code a colour; they use the token (e.g. `bg-primary`, `text-foreground`). Change the token and everything using it updates.

Open `src/index.css`. The shadcn template already wrote most tokens; we set the accent to **violet** and add a `--brand` token. Note the `.dark` block, which overrides the same tokens for dark mode:

```css
@import "tailwindcss";
@import "tw-animate-css";
@custom-variant dark (&:is(.dark *));

:root {
  --radius: 0.65rem;
  --background: oklch(1 0 0);                /* white */
  --foreground: oklch(0.21 0.03 264);        /* near-slate-900 text */
  --primary: oklch(0.54 0.24 293);           /* violet-600 */
  --primary-foreground: oklch(0.98 0 0);     /* text on violet */
  --brand: oklch(0.54 0.24 293);             /* our accent */
  --brand-foreground: oklch(0.98 0 0);
  /* …card, muted, border, input, ring in slate neutrals from the template… */
}

.dark {
  --background: oklch(0.21 0.03 264);        /* deep slate */
  --foreground: oklch(0.98 0 0);             /* near-white text */
  --primary: oklch(0.68 0.19 293);           /* lighter violet for a dark bg */
  --primary-foreground: oklch(0.21 0.03 264);
  --brand: oklch(0.68 0.19 293);
  /* …the rest flip to dark neutrals… */
}

@theme inline {
  --color-brand: var(--brand);
  --color-brand-foreground: var(--brand-foreground);
  /* the template maps the rest of the tokens */
}
```

Now click the toggle: the entire site flips between light and dark, and stays where you left it after a refresh (thanks to `useLocalStorage`).

### One variable re-themes everything

Here is the payoff. Because every violet element uses the `--primary` / `--brand` token, you can change your whole brand colour by editing **one line**. Try swapping violet for an emerald green:

```css
:root {
  --primary: oklch(0.6 0.14 163);   /* was violet — now emerald */
  --brand:   oklch(0.6 0.14 163);
}
```

Save, and every button, badge, link accent and highlight across the site turns green at once — you never touched a single component. **Try changing the numbers and watch the whole site follow.** This is why we use tokens instead of hard-coding colours.

---

## Practice Exercises

1. **A `useToggle` hook** — Create `src/hooks/use-toggle.ts` exporting `function useToggle(initial = false)` that uses `useState<boolean>` and returns `[value, toggle]`, where `toggle` flips the boolean. Use it somewhere (e.g. show/hide a paragraph) and confirm it works. This reinforces "a custom hook is just a function that uses hooks".

2. **Remember the toggle** — Make your `useToggle` from exercise 1 remember its state across refreshes by building it on top of `useLocalStorage` instead of `useState`. Give it a `key` argument so two toggles do not clash.

3. **Prove the guard** — Temporarily render `<ThemeToggle />` **outside** `<ThemeProvider>` (e.g. in `main.tsx` next to it, not inside). Open the browser console and confirm you see the error `"useTheme must be used within a ThemeProvider"`. Then move it back inside. This shows *why* the guard in `useTheme` is helpful.

4. **Re-theme the site** — Change `--primary` and `--brand` in `:root` and in `.dark` to a colour you like (try an `oklch(...)` value, or a hex value). Refresh, toggle dark mode, and check that both light and dark still look good. Note how you never edited a component.

---

## Key Takeaways
- A **custom hook** is just a function whose name starts with `use` and which may call other hooks. Follow the two **rules of hooks**: call them only at the top level, and only from React functions or other hooks.
- **`useLocalStorage<T>`** wraps the browser's storage in a `useState`-style hook so values survive a page refresh; `<T>` makes it reusable for any type.
- **Prop drilling** is passing a prop through many layers that do not use it. **Context** (`createContext` → `Provider` → `useContext`) fixes this by broadcasting a value to the whole tree.
- Wrapping `useContext` in a typed **`useTheme`** hook that **throws when used outside its provider** is a clean, safe, professional pattern.
- **Dark mode** works by toggling a `.dark` class on `<html>`; because colours live in **CSS variable tokens** (`--primary`, `--brand`), editing **one variable re-themes the entire site**.
- Next class: **Controlled forms in React** — we build the first version of our Contact form, wiring inputs to state with `useState` and validating on submit.
