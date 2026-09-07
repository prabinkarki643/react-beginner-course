# Class 32 (Bonus): Under the Hood — Custom Hooks, Context & Providers

> **Time budget**: self-study (≈ 45 min read + 30 min practice)
> **Prerequisites**: the whole React phase (Classes 21–31) — especially `useState` (Class 26), `useEffect` (Class 29), and the shadcn theme recipe you pasted in Class 22
> **Status**: 🎁 **OPTIONAL / homework.** Your portfolio is already built and deployed. Nothing here is required to finish the course — it is for the curious.

## What You Will Learn
- What a **custom hook** really is, the `use*` naming rule, and the **rules of hooks**
- Build two genuinely useful hooks from scratch: `useLocalStorage<T>` and `useToggle`
- The **prop-drilling** problem — and why it becomes painful in real apps
- The **Context API**: `createContext`, `<Provider>` and `useContext`, wrapped in a tidy typed hook
- How to read shadcn's `theme-provider.tsx` **line by line** — and see it is just everything above, combined
- **When** to reach for Context, and when *not* to

---

## Why This Lesson Exists

Back in **Class 22** you pasted a file called `theme-provider.tsx` and I told you: *"Don't worry about how it works yet — just paste and use it."* You then got a professional dark/light theme in five minutes. Fair enough — that is how real developers move.

But that little file has been quietly running your whole portfolio's theming ever since. Today we open the bonnet. By the end you will realise it is **not magic at all** — it is exactly three ideas you already half-know (`useState`, `useEffect`, `localStorage`) glued together with two React tools you may have skimmed past (`createContext` and `useContext`).

> Analogy: for the whole course you have been *driving the car*. Today we lift the bonnet and name every part of the engine. You do not need this to drive — but once you have seen it, you will never be intimidated by "provider" files again.

Every example below is **standalone and runnable**. You do **not** need to touch your portfolio. Spin up a scratch project (or a fresh component) and paste them in.

---

## 32.1 Custom Hooks: Reusable Logic

### What is a hook, really?

A **hook** is just a **function whose name begins with `use`** and which uses other hooks (like `useState` or `useEffect`) inside it. That is the entire definition.

React's built-in hooks — `useState`, `useEffect`, `useContext` — all start with `use`. When *you* write a function that starts with `use` and calls those inside, you have made a **custom hook**.

Analogy: a component is a LEGO brick you can *see* on the page. A custom hook is a **reusable piece of behaviour** you cannot see — it has no JSX of its own. It bottles up some logic (say, "keep this value in `localStorage`") so any component can drink from it.

### The `use*` naming rule

The `use` prefix is **not** decoration — React uses it to apply special checks.

```tsx
function useSomething() { ... }   // ✅ React knows this is a hook
function getSomething() { ... }   // ❌ React treats it as an ordinary function
```

If you break the rules of hooks (below) inside a `use*` function, React's linter warns you. Inside a plain function, it stays silent — and you get mysterious bugs. **Always start hook names with `use`.**

### The Rules of Hooks

There are just two, and they matter:

1. **Only call hooks at the top level.** Never call a hook inside an `if`, a `for` loop, or a nested function. Call them in the same order on every render.
2. **Only call hooks from React functions.** That means from a **component** or from **another hook** — never from a plain helper function or an event handler.

```tsx
function Bad({ show }: { show: boolean }) {
  if (show) {
    const [n, setN] = useState(0)  // ❌ hook inside an if — forbidden
  }
  // ...
}

function Good({ show }: { show: boolean }) {
  const [n, setN] = useState(0)    // ✅ top level, every render
  if (show) {
    // use n here instead
  }
}
```

Why so strict? React tracks your hooks **by the order they are called**. If an `if` sometimes skips one, the order changes between renders and React loses track of which state is which. Keep them at the top, always in the same order, and you are safe.

### Build a hook: `useLocalStorage<T>`

Here is a genuinely useful custom hook. It behaves exactly like `useState`, but it also **saves the value to the browser's `localStorage`** so it survives a page refresh. (This is the same idea shadcn's theme uses to remember your choice.)

```tsx
// src/hooks/useLocalStorage.ts
import { useState, useEffect } from "react"

export function useLocalStorage<T>(key: string, initialValue: T) {
  // 1. On first render, try to read a saved value; otherwise use the initial.
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key)
    return stored ? (JSON.parse(stored) as T) : initialValue
  })

  // 2. Whenever the value changes, write it back to localStorage.
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  // 3. Hand back the same [value, setter] pair useState gives you.
  return [value, setValue] as const
}
```

Three things worth noticing:

- **`<T>`** makes the hook **generic**: it works for a `string`, a `number`, an object — whatever you store. TypeScript infers `T` from the `initialValue` you pass.
- **`useState(() => ...)`** — passing a *function* to `useState` is the "lazy initialiser": the code runs **once**, on the first render only. We do not want to read `localStorage` on every render.
- **`as const`** tells TypeScript the return is a fixed tuple `[value, setter]`, so you can destructure it just like `useState`.

Using it feels identical to `useState` — but the value persists:

```tsx
import { useLocalStorage } from "@/hooks/useLocalStorage"

function NameBox() {
  const [name, setName] = useLocalStorage<string>("username", "")

  return (
    <input
      value={name}
      onChange={(e) => setName(e.target.value)}
      placeholder="Type your name…"
    />
  )
}
```

> **Try this**: type your name, then **refresh the page**. The text is still there — because it was saved under the `"username"` key. Open DevTools → Application → Local Storage to see it stored.

### Build a tiny hook: `useToggle`

Not every hook needs `useEffect`. Some just tidy up a common pattern. `useToggle` wraps a boolean and gives you a one-line way to flip it — handy for menus, modals and "show more" panels.

```tsx
// src/hooks/useToggle.ts
import { useState, useCallback } from "react"

export function useToggle(initial = false) {
  const [on, setOn] = useState(initial)
  const toggle = useCallback(() => setOn((prev) => !prev), [])
  return [on, toggle] as const
}
```

`useCallback` simply keeps the same `toggle` function between renders (a small optimisation). Now watch how clean the component becomes:

```tsx
import { useToggle } from "@/hooks/useToggle"

function Panel() {
  const [open, toggle] = useToggle(false)

  return (
    <div>
      <button onClick={toggle}>{open ? "Hide" : "Show"} details</button>
      {open && <p>Here are the hidden details.</p>}
    </div>
  )
}
```

No `useState(false)`, no `setOpen(!open)` scattered about — just `toggle`. **That is the payoff of a custom hook: name a pattern once, reuse it everywhere.**

---

## 32.2 The Prop-Drilling Problem

Now for the problem that Context exists to solve.

Imagine your app knows the current `theme` at the top, but the component that actually *needs* it — a `ThemedButton` — sits five layers deep. Props only flow **downwards**, parent to child, so you must hand the value down through every component in between, even ones that do not care about it.

```
App (has theme)
 └── Page          ← must accept + forward theme
      └── Sidebar   ← must accept + forward theme
           └── Menu ← must accept + forward theme
                └── ThemedButton  ← finally uses theme!
```

In code, that looks like this — notice how `Page`, `Sidebar` and `Menu` all take a `theme` prop they never use, purely to pass it along:

```tsx
function App() {
  const theme = "dark"
  return <Page theme={theme} />
}

function Page({ theme }: { theme: string }) {
  return <Sidebar theme={theme} />        // just forwarding
}

function Sidebar({ theme }: { theme: string }) {
  return <Menu theme={theme} />           // just forwarding
}

function Menu({ theme }: { theme: string }) {
  return <ThemedButton theme={theme} />   // just forwarding
}

function ThemedButton({ theme }: { theme: string }) {
  return <button className={theme}>Click</button>  // the only one that needs it
}
```

This is **prop drilling** — threading a value through many layers just to reach a deep child. Analogy: it is like passing a note across a whole classroom, hand to hand, when you really wanted to announce it over the tannoy so anyone can hear it.

The pain grows with the app:

- Every layer's props list gets cluttered with values it does not use.
- Rename `theme` and you must edit every layer.
- Add a second global value (say `user`) and you drill *that* through everything too.

There has to be a better way. There is.

---

## 32.3 The Context API: One Broadcast, Many Receivers

**Context** lets a value be read by *any* component below a certain point in the tree, **without** passing it through the props of every layer in between.

Analogy: Context is a **radio station**. One `<Provider>` broadcasts a value from high up in the tree. Any component below — no matter how deep — can *tune in* with `useContext` and hear it directly. No hand-to-hand note-passing.

There are three moving parts:

| Part | What it does |
|------|--------------|
| `createContext(default)` | Creates the "radio station" (a Context object) |
| `<Context.Provider value={…}>` | The transmitter — broadcasts a value to everything inside it |
| `useContext(Context)` | The receiver — a component tunes in and reads the value |

### Step 1 — Create the context and a typed hook

We will rebuild the theme example properly. First, the context itself, plus a **tidy custom hook** (`useTheme`) that reads it and throws a helpful error if you forget the provider.

```tsx
// src/theme-context.tsx
import { createContext, useContext, useState } from "react"

// The shape of what we broadcast.
type ThemeContextValue = {
  theme: string
  setTheme: (theme: string) => void
}

// Create the station. `undefined` default lets us detect misuse (see the hook).
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

// The Provider component: holds the state and broadcasts it.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState("light")
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

// The tidy custom hook: components use THIS, never useContext directly.
export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}
```

Why wrap `useContext` in our own `useTheme` hook?

- **Tidier**: components write `const { theme } = useTheme()` instead of importing the context object and calling `useContext(ThemeContext)` everywhere.
- **Safer**: if someone uses `useTheme()` *outside* a `<ThemeProvider>`, `context` is `undefined` and we throw a clear message — instead of a confusing crash deep in the app. This "guard hook" pattern is used by almost every professional React library.

### Step 2 — Wrap the tree once

```tsx
// src/App.tsx
import { ThemeProvider } from "@/theme-context"

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  )
}
```

### Step 3 — Read it anywhere, at any depth

Now `Page`, `Sidebar` and `Menu` no longer touch `theme` at all. The deep child tunes in directly:

```tsx
import { useTheme } from "@/theme-context"

function Page() {
  return <Sidebar />        // no theme prop!
}
function Sidebar() {
  return <Menu />           // no theme prop!
}
function Menu() {
  return <ThemedButton />   // no theme prop!
}

function ThemedButton() {
  const { theme, setTheme } = useTheme()   // tuned straight in
  return (
    <button
      className={theme === "dark" ? "bg-black text-white" : "bg-white text-black"}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      Current theme: {theme} — click to flip
    </button>
  )
}
```

Compare this with 32.2: the three middle layers are now **clean**. The value travels straight from the Provider to whoever needs it, however deep. That is the whole point of Context.

> **Try this**: add a *second* deep component elsewhere in the tree that also calls `useTheme()` and shows the theme. Click the button in one — both update together, because they are tuned to the same broadcast.

---

## 32.4 Reading shadcn's `theme-provider.tsx` Line by Line

You now have every idea you need. Here is the exact file you pasted in **Class 22** (`src/components/theme-provider.tsx`). It is *nothing more* than 32.1 + 32.2 + 32.3 combined: `createContext` + `useState` + `useEffect` + `localStorage` + a `useTheme` guard hook. Let us annotate it.

```tsx
// src/components/theme-provider.tsx
import { createContext, useContext, useEffect, useState } from "react"

type Theme = "dark" | "light" | "system"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme,
  )

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"
      root.classList.add(systemTheme)
      return
    }

    root.classList.add(theme)
  }, [theme])

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme)
      setTheme(theme)
    },
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeProviderContext)
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")
  return context
}
```

Now the walkthrough, piece by piece:

**`type Theme = "dark" | "light" | "system"`**
A **union type** — the theme can only ever be one of these three exact strings. TypeScript rejects any typo like `"drak"`. (Straight from Class 20.)

**`type ThemeProviderState = { theme; setTheme }`**
The shape of what we broadcast — the current `theme` plus a function to change it. This is exactly the `ThemeContextValue` from 32.3.

**`createContext<ThemeProviderState>(initialState)`**
Creates the radio station (32.3, Step 1). The `initialState` is a harmless default used only if a component ever reads the context with no provider above it.

**`export function ThemeProvider({ children, defaultTheme, storageKey })`**
The Provider component. `children` is everything you wrap inside it (your whole app). `defaultTheme` and `storageKey` are props with sensible defaults, so `<ThemeProvider>` works with no configuration — but you *can* customise them (which is why Class 22's `main.tsx` passes `defaultTheme="system" storageKey="vite-ui-theme"`).

**`useState<Theme>(() => (localStorage.getItem(storageKey) as Theme) || defaultTheme)`**
Exactly the lazy initialiser from your `useLocalStorage` hook in 32.1. On first load it reads the saved theme from `localStorage`; if nothing is stored, it falls back to `defaultTheme`. **This is why your choice survives a refresh.**

**`useEffect(() => { … }, [theme])`**
The side effect. It runs every time `theme` changes and it does the real work of applying the theme:
- grabs the `<html>` element (`document.documentElement`);
- removes any existing `light`/`dark` class;
- if the theme is `"system"`, it asks the operating system via `matchMedia("(prefers-color-scheme: dark)")` and adds the matching class;
- otherwise it adds `"light"` or `"dark"` directly.

Adding the `dark` class to `<html>` is what makes every shadcn colour flip — the CSS variables in `index.css` react to that one class.

**`const value = { theme, setTheme: (theme) => { localStorage.setItem(...); setTheme(theme) } }`**
This is the value we broadcast. Notice the wrapped `setTheme`: whenever a component changes the theme, it **also writes it to `localStorage`** — the persistence half of your `useLocalStorage` hook, done inline.

**`<ThemeProviderContext.Provider value={value}>{children}</…>`**
The transmitter (32.3, Step 2). Every component inside `{children}` can now tune in.

**`export function useTheme() { … throw new Error(...) }`**
The tidy, safe guard hook — identical in spirit to the `useTheme` you wrote in 32.3. Components call this; it reads the context and throws a clear error if used outside the provider. This is why `mode-toggle.tsx` can simply write `const { setTheme } = useTheme()` and nothing else.

**So there is no magic.** Every single tool in this "advanced" file is something you now understand: a union type, `createContext`, `useState` with a lazy initialiser, `useEffect` for a side effect, `localStorage` for persistence, and a guard hook around `useContext`. You could have written it yourself.

---

## 32.5 When to Reach for Context (and When Not To)

Context is powerful, but it is **not** the answer to every "how do I share data?" question. Here is the rule of thumb professionals use.

### ✅ Good uses for Context — low-frequency global state

Values that lots of components need but which **change rarely**:

- **Theme** (light / dark / system) — changes only when the user clicks the toggle.
- **Authentication** — the current user, changes only on login/logout.
- **Locale / language** — changes only when the user switches language.

These are perfect: read widely, written seldom.

### ❌ Poor uses for Context

- **Server data** (lists of posts, users, products fetched from an API). That is **React Query's** job (Class 31). React Query handles caching, loading and error states, refetching and deduplication — Context does none of that. Do not reinvent it with Context.
- **High-frequency values** — anything that changes many times a second, such as mouse position, scroll offset, or a text input's live value. Every change re-renders **every** component reading the context, which can make the app sluggish. Keep fast-changing state local (in the component that owns it) instead.
- **State only one or two components need.** If a value travels just one level, plain props are simpler and clearer. Reach for Context only when prop drilling genuinely hurts.

### A quick decision guide

| Your data is… | Use |
|---------------|-----|
| Fetched from an API (posts, users) | **React Query** |
| Global, rarely changing (theme, auth, locale) | **Context** |
| Changing very often (mouse, scroll, live input) | **Local `useState`** |
| Needed by one nearby child | **Props** |

> Rule of thumb: *"Props first. Context when drilling hurts. React Query for anything from a server."*

---

## 32.6 Handy Resources & Tools

A short, hand-picked toolkit to keep learning and to find assets for your own projects. Bookmark these — you will come back to them often.

### Keep learning

| Resource | What it is |
|----------|------------|
| [React + TypeScript crash course (YouTube playlist)](https://www.youtube.com/playlist?list=PLC3y8-rFHvwi1AXijGTKM0BKtHzVC-LSK) | A free video series that revisits React with TypeScript — great for reinforcing everything in this course at your own pace. |
| [react.dev](https://react.dev) | The official React docs. The **Learn** and **Reference** sections are the best place to look things up. |

### Free assets for your projects

| Resource | Use it for |
|----------|-----------|
| [Unsplash](https://unsplash.com/) | High-quality, free stock photos and background images (this is where our portfolio images come from). |
| [Flaticon](https://www.flaticon.com/) | Free vector icons and stickers — handy when Lucide doesn't have exactly what you need. |

> **A note on licensing & credit.** These sites are free, but always check each item's licence. Unsplash photos are free to use; some Flaticon icons ask for a small attribution link. When in doubt, credit the author — it is good practice and keeps you on the right side of the rules.

---

## Practice Exercises

1. **Build `useCounter`** — Write a custom hook `useCounter(initial = 0)` in `src/hooks/useCounter.ts` that returns `{ count, increment, decrement, reset }`. Use it in a small component with three buttons. (Hint: `setCount((c) => c + 1)`.)

2. **Persist the counter** — Change your `useCounter` from Exercise 1 to build on the `useLocalStorage<number>` hook from 32.1 instead of `useState`, so the count survives a page refresh. Refresh to confirm it works.

3. **Add a second context** — Following the `ThemeContext` pattern in 32.3, create a `LocaleContext` that stores a language string (`"en"` / `"ne"`) plus a `setLocale` function, with its own `useLocale()` guard hook. Wrap it around your app **alongside** `ThemeProvider`, and show both the theme and the locale in one deep child.

4. **Trigger the guard** — Call `useTheme()` (from your 32.3 context) in a component that is rendered **outside** its `<ThemeProvider>`. Read the exact error message React shows, then move the component back inside the provider to fix it. Note *why* the guard hook made the bug obvious.

---

## Key Takeaways
- A **custom hook** is just a function whose name starts with `use` and which calls other hooks inside. It bottles up reusable behaviour with no JSX of its own.
- The **rules of hooks**: only call hooks at the **top level** (never in `if`/loops), and only from **components or other hooks**. React tracks hooks by call order.
- **`useLocalStorage<T>`** and **`useToggle`** show how a few lines of `useState`/`useEffect` become a tool you reuse everywhere.
- **Prop drilling** — threading a value through layers that do not use it — is the pain **Context** removes.
- The **Context API** is *one broadcast, many receivers*: `createContext` makes the station, `<Provider>` transmits, `useContext` tunes in. Wrap it in a **typed guard hook** that throws outside its provider.
- shadcn's `theme-provider.tsx` is **not magic** — it is `createContext` + `useState` + `useEffect` + `localStorage` + a `useTheme` guard, i.e. everything in this lesson combined.
- **Context** suits low-frequency global state (theme, auth, locale). Use **React Query** for server data and **local state** for fast-changing values.

**You now understand the machinery.** The "scary provider file" you pasted in Class 22 turned out to be tools you had already met, wearing a coat. That is true of almost all of React: peel back any advanced-looking library and you find `useState`, `useEffect`, `createContext` and props doing honest work underneath. You can now read those files with confidence — and, when the moment calls for it, write your own.

### Where to explore next
- **`useReducer`** — a tidier way to manage more complex state than `useState`; a natural next step once your contexts grow.
- **`useMemo` and `useCallback`** — performance tools for skipping unnecessary work and re-renders.
- **The React docs** at [react.dev](https://react.dev) — the "Learn" and "Reference" sections are excellent and free.
- **A real full-stack app** — if you enjoyed React, the **MERN course** adds a Node/Express backend and a database, so your portfolio can store real data.
- **Read source code** — open any small React library on GitHub and see how much of it you now recognise. That habit will teach you more than any tutorial.

Well done — that is the whole course. Now go and build something of your own. 🎉
