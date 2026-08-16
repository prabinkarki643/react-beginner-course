# Class 22: JSX & Your First Components

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 21 (React + shadcn project set up — you have `my-portfolio` running with `npm run dev`)

## What You Will Learn
- What **JSX** is: HTML written inside TypeScript
- The core JSX rules (`{ }` for expressions, `className`, self-closing tags, camelCase events, one root element)
- What a **component** is, and why its name **must start with a capital letter**
- How to **export** a component from one file and **import** it into another
- Build your first real components: a `Navbar` and a `Footer`, powered by a `data/` folder
- Add a **dark / light theme** in minutes with shadcn's ready-made theming recipe

---

## Where We Are

In Class 21 you created the `my-portfolio` project. Right now your `src/` folder looks roughly like this:

```
src/
├── main.tsx          # boots the app and renders <App />
├── App.tsx           # the one component shown on screen (a hello button for now)
├── index.css         # Tailwind + your violet theme
├── lib/
│   └── utils.ts      # cn() helper (from shadcn)
└── components/
    └── ui/
        └── button.tsx  # the shadcn Button you added in Class 21
```

By the **end of today** it will look like this — the new files are marked:

```
src/
├── main.tsx              ← edited today (wrap app in ThemeProvider)
├── App.tsx              ← rewritten today
├── index.css
├── lib/
│   └── utils.ts
├── types/
│   └── index.ts         ← NEW (our TypeScript shapes)
├── data/
│   ├── site.ts          ← NEW (your name, links, socials)
│   └── navigation.ts    ← NEW (the nav menu)
└── components/
    ├── ui/
    │   ├── button.tsx
    │   └── dropdown-menu.tsx  ← NEW (added for the theme menu)
    ├── theme-provider.tsx     ← shadcn's theming recipe (see 22.9)
    ├── mode-toggle.tsx        ← NEW (the light/dark/system switch)
    ├── shared/
    │   └── brand-icons.tsx    ← NEW (hand-drawn GitHub + LinkedIn logos)
    └── layout/
        ├── Navbar.tsx   ← NEW
        └── Footer.tsx   ← NEW
```

Keep `npm run dev` running in your terminal the whole class. Save a file, glance at the browser, and the page updates instantly.

---

## 22.1 What is JSX?

Look at the `App.tsx` from Class 21. You will have noticed something odd: there is **HTML sitting inside a TypeScript file**.

```tsx
export default function App() {
  return <button>Hello</button>
}
```

That HTML-looking syntax is called **JSX** (JavaScript XML). It is not really HTML and it is not really a string — it is a special syntax React gives us so we can *describe what the screen should look like* using tags we already know.

Think of it like this:

| Analogy | Meaning |
|---------|---------|
| A recipe card | JSX describes what the finished dish (UI) should look like |
| A blueprint | You write the tags; React does the building |

The big win: instead of manually creating elements with `document.createElement` (like Class 17), you just *write the tags* and React puts them on the page for you.

> **Try this**: change `Hello` to your own name in `App.tsx`, save, and watch the browser update.

---

## 22.2 The JSX Rules

JSX looks like HTML but has a handful of rules. Learn these six now and everything else will make sense.

### Rule 1 — Embed values with `{ }`

Curly braces let you drop a **JavaScript/TypeScript expression** into your markup.

```tsx
export default function App() {
  const name = "Prabin"
  const year = 2026
  return <h1>Hello {name}, welcome to {year}!</h1>
}
```

**On screen:** `Hello Prabin, welcome to 2026!`

Anything that produces a *value* works inside `{ }` — a variable, a sum (`{2 + 2}`), a function call (`{new Date().getFullYear()}`). What you **cannot** put inside `{ }` is a statement like an `if` or a `for` loop (we handle those differently in Class 24).

### Rule 2 — Use `className`, not `class`

In HTML you write `class="..."`. In JSX the word `class` is already reserved by TypeScript, so React uses **`className`** instead.

```tsx
<p className="text-lg text-muted-foreground">Styled text</p>
```

> This trips up everyone once. If your Tailwind styles are not applying, check that you wrote `className`.

### Rule 3 — Close every tag

In JSX **every** tag must be closed. Tags that have no children (like `img`, `br`, `input`) must be **self-closing** with a `/`.

```tsx
<img src="/images/profile.jpg" alt="My photo" />
<br />
<input type="text" />
```

Leaving off the `/` is an error in JSX (it was allowed in plain HTML).

### Rule 4 — Events are camelCase

In HTML you might write `onclick`. In JSX it becomes **`onClick`**, and you pass it a **function**, not a string.

```tsx
<button onClick={() => alert("Clicked!")}>Click me</button>
```

Notice the `{ }` again — the value we pass is a function. Other common ones: `onChange`, `onSubmit`, `onMouseEnter`.

### Rule 5 — One root element (or a Fragment)

A component must return **one** top-level element. This is **wrong** — two elements side by side:

```tsx
// ❌ Error: two root elements
return (
  <h1>Title</h1>
  <p>Text</p>
)
```

Wrap them in one parent — a `<div>`, or an empty **Fragment** `<>…</>` when you do not want an extra `<div>` in the page:

```tsx
// ✅ Fragment — no extra element in the HTML
return (
  <>
    <h1>Title</h1>
    <p>Text</p>
  </>
)
```

### Rule 6 — Return over multiple lines with `( )`

When your JSX spans several lines, wrap it in round brackets after `return` so TypeScript reads it correctly:

```tsx
return (
  <div>
    <h1>Hello</h1>
  </div>
)
```

### Quick reference

| HTML | JSX |
|------|-----|
| `class="box"` | `className="box"` |
| `<img>` | `<img />` |
| `onclick="..."` | `onClick={fn}` |
| `for="id"` | `htmlFor="id"` |
| many root tags allowed | exactly one root (use `<>…</>`) |

---

## 22.3 What is a Component?

A **component** is just a **function that returns JSX**. That is the whole idea.

Analogy: a component is a **LEGO brick**. You build one brick (a Navbar), then reuse and combine bricks to build the whole model (your portfolio page). Each brick is self-contained and can be snapped in anywhere.

```tsx
function Welcome() {
  return <h2>Welcome to my site</h2>
}
```

There is **one rule you must never break**: a component's name **must start with a capital letter**.

```tsx
function welcome() { ... }   // ❌ React treats <welcome /> as a plain HTML tag
function Welcome() { ... }   // ✅ React treats <Welcome /> as YOUR component
```

Why? When React sees `<Welcome />` it looks for *your* function. When it sees `<welcome />` (lowercase) it assumes you mean a built-in HTML tag and ignores your code. **Capitalise your components.**

Once defined, you use a component like a tag:

```tsx
export default function App() {
  return (
    <div>
      <Welcome />
      <Welcome />   {/* reuse as many times as you like */}
    </div>
  )
}
```

---

## 22.4 Importing and Exporting Components

Real projects put each component in its **own file**. To use a component from another file, the file must **export** it and the other file must **import** it.

There are two flavours of export:

| Export style | Writing it | Importing it |
|--------------|-----------|--------------|
| **Default** (one per file) | `export default function App() {}` | `import App from "./App"` |
| **Named** (many per file) | `export function Navbar() {}` | `import { Navbar } from "./Navbar"` |

In our portfolio, `App` is a **default** export (it is the top of the tree), and every other component is a **named** export. We also use the `@/` shortcut set up in Class 21 — `@/` always means the `src/` folder, so `@/components/layout/Navbar` points to `src/components/layout/Navbar.tsx` no matter where you import from.

```tsx
import { Navbar } from "@/components/layout/Navbar"   // named import
import App from "./App"                                // default import
```

---

## 22.5 Step 1 — The `types/` File

Because we write **TypeScript**, we first describe the *shape* of our data. An `interface` is like a form with labelled boxes: it says "an item like this must have a `label` (text) and an `href` (text)". If you later forget a field or misspell one, TypeScript warns you before the app even runs.

Create **`src/types/index.ts`**:

```ts
import type { LucideIcon } from "lucide-react"
import type { ComponentType, SVGProps } from "react"

// Any icon-shaped component. Both a LucideIcon and our own hand-drawn brand
// SVGs (GitHub, LinkedIn — see the next step) satisfy this shape.
export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

export interface NavItem {
  label: string
  href: string
}

export interface SocialLink {
  label: string
  href: string
  icon: IconComponent
}

export interface SiteConfig {
  name: string
  role: string
  tagline: string
  email: string
  location: string
  resumeUrl: string
  socials: SocialLink[]
}
```

`LucideIcon` is the type of an icon from the `lucide-react` package (installed with the shadcn template). `IconComponent` is a slightly wider type — "any component that draws an SVG icon" — because in a moment we will add our own GitHub and LinkedIn logo components, and both those and Lucide icons need to fit in `SocialLink.icon`. We will grow this file in later classes; for today, this is enough.

---

## 22.6 Step 2 — The `data/` Folder

We keep the *content* of the site (your name, links, menu) separate from the components that display it. This is a habit good developers form early: **data in one place, presentation in another**. Change your name once in the data file and it updates everywhere.

### A tiny helper — brand icons

Lucide gives us hundreds of icons, but the version that ships with this shadcn setup **does not include company logos** like GitHub and LinkedIn. So we draw those two ourselves as tiny SVG components. Do not worry about the long `d="…"` path strings — they are just the shape of each logo; you never type those by hand (copy them from here).

Create **`src/components/shared/brand-icons.tsx`**:

```tsx
import type { SVGProps } from "react"

export function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.56v-1.96c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.41-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.25 5.68.42.36.79 1.07.79 2.16v3.2c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  )
}

export function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.8 0 0 .78 0 1.75v20.5C0 23.22.8 24 1.77 24h20.46c.97 0 1.77-.78 1.77-1.75V1.75C24 .78 23.2 0 22.23 0Z" />
    </svg>
  )
}
```

Now create **`src/data/site.ts`**:

```ts
import { Mail } from "lucide-react"
import { GithubIcon, LinkedinIcon } from "@/components/shared/brand-icons"
import type { SiteConfig } from "@/types"

export const siteConfig: SiteConfig = {
  name: "Your Name",
  role: "Junior Frontend Developer",
  tagline: "I build clean, modern web apps with React.",
  email: "your.name@example.com",
  location: "Kathmandu, Nepal",
  resumeUrl: "https://drive.google.com/file/d/PUT-YOUR-FILE-ID/view",
  socials: [
    { label: "GitHub", href: "https://github.com/your-username", icon: GithubIcon },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-username", icon: LinkedinIcon },
    { label: "Email", href: "mailto:your.name@example.com", icon: Mail },
  ],
}
```

`Mail` still comes from `lucide-react` (it is not a brand logo, so it is included). `GithubIcon` and `LinkedinIcon` are the two components we just drew. All three fit `SocialLink.icon` because its type is `IconComponent`.

Notice how TypeScript enforces the shape: because we wrote `: SiteConfig`, if you forgot `email` you would get a red underline. Replace `"Your Name"` and the links with your real details.

Create **`src/data/navigation.ts`**:

```ts
import type { NavItem } from "@/types"

export const navItems: NavItem[] = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
]
```

`navItems` is simply an **array** of `NavItem` objects — exactly the kind of array you learned to loop over in Class 16. The `href` values (`#about`, `#skills`) are jump-links to sections we will build in later classes.

---

## 22.7 Step 3 — Your First Real Component: `Navbar`

Now the fun part. We will build a static navigation bar that reads its brand name and links **from the data files** we just made.

We are keeping today's `Navbar` deliberately **simple**: plain `<a href={item.href}>` links, no mobile menu and no page routing yet. Those arrive later — the mobile menu in **Class 26** (useState) and React Router links in **Class 28**. We *will* add a **dark/light theme toggle** to it at the end of today (section 22.9), once the bar itself is built.

Create **`src/components/layout/Navbar.tsx`**:

```tsx
import { navItems } from "@/data/navigation"
import { siteConfig } from "@/data/site"

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Brand — read from the data file */}
        <a href="#home" className="font-semibold tracking-tight">
          {siteConfig.name}
        </a>

        {/* Desktop nav links, built from the navItems array */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Resume link */}
        <a
          href={siteConfig.resumeUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
        >
          Resume
        </a>
      </div>
    </header>
  )
}
```

Let us read the JSX rules back off this code:

- **`{siteConfig.name}`** — Rule 1 (`{ }` embeds a value). The brand text comes from the data file.
- **`className="..."`** — Rule 2 (never `class`).
- **`href={item.href}`** — Rule 1 again: `{ }` around a value, not a string in quotes.
- **`{navItems.map(...)}`** — a small preview of **Class 24**. `.map` turns the array of links into a list of `<a>` tags. The `key={item.href}` helps React tell the items apart; you will learn exactly why next class.
- The whole thing returns **one root element** (`<header>`) — Rule 5.

> **Try this**: add a new item to `navItems` in `navigation.ts` (for example `{ label: "Blog", href: "#blog" }`), save, and watch a new link appear in the bar without touching `Navbar.tsx`. That is the power of separating data from presentation.

---

## 22.8 Step 4 — The `Footer` Component

The footer shows the current year and your social links. It reads everything from `siteConfig` too.

Create **`src/components/layout/Footer.tsx`**:

```tsx
import { siteConfig } from "@/data/site"

export function Footer() {
  return (
    <footer className="border-t py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 sm:flex-row sm:justify-between">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {siteConfig.name}. Built with React.
        </p>
        <div className="flex gap-3">
          {siteConfig.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
              className="text-muted-foreground hover:text-foreground"
            >
              <s.icon className="size-5" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
```

Two neat details:

- **`{new Date().getFullYear()}`** — a function call inside `{ }`. The year is never out of date because it is calculated when the page loads.
- **`<s.icon className="size-5" />`** — remember, `icon` on each social was a `LucideIcon` (a component). Because component names must be capitalised, we store it as `s.icon` and render it as a self-closing tag. Each social shows its own icon.

---

## 22.9 Step 5 — Add a Dark / Light Theme (shadcn's way)

Here is one of the nicest things about shadcn/ui: **theming is built in**. Every shadcn colour (`bg-background`, `text-foreground`, `bg-primary`…) already has a light value and a dark value defined in `src/index.css`. To switch between them, we just need to add or remove the class `dark` on the `<html>` element. shadcn even gives us the code to do it — we simply paste in two small files.

> Don't worry about *how* these two files work internally yet (they use `createContext`, `useEffect`, and so on). Today you just **paste and use** them. The optional **Class 32** opens them up and explains every line.

### 1. The theme provider

Create **`src/components/theme-provider.tsx`** and paste shadcn's official recipe exactly:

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

In plain words: it remembers the chosen theme (even after a refresh, using `localStorage`) and adds the right class to `<html>`. `"system"` follows the visitor's operating-system setting.

### 2. The toggle button

The toggle is a little dropdown menu (Light / Dark / System), so first add shadcn's `dropdown-menu` component:

```bash
npx shadcn@latest add dropdown-menu
```

Then create **`src/components/mode-toggle.tsx`**:

```tsx
// src/components/mode-toggle.tsx
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTheme } from "@/components/theme-provider"

export function ModeToggle() {
  const { setTheme } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="icon" />}>
        <Sun className="size-5 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
        <Moon className="absolute size-5 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
        <span className="sr-only">Toggle theme</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>Light</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>Dark</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>System</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

The sun icon shows in light mode and the moon in dark mode — the Tailwind `dark:` classes swap them automatically. The `render={<Button … />}` prop tells the dropdown trigger "use my shadcn `Button` as the clickable element" — that is how shadcn's Base UI components let you swap in your own element.

### 3. Wrap the app so the theme reaches every component

Open **`src/main.tsx`** and wrap `<App />` in the `ThemeProvider`:

```tsx
// src/main.tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App"
import { ThemeProvider } from "@/components/theme-provider"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <App />
    </ThemeProvider>
  </StrictMode>,
)
```

### 4. Drop the toggle into the Navbar

Finally, show the toggle in the bar. In **`Navbar.tsx`**, add the import at the top:

```tsx
import { ModeToggle } from "@/components/mode-toggle"
```

…and replace the single **Resume** link with a small right-hand cluster that holds both the Resume link and the toggle:

```tsx
{/* Right side: Resume + theme toggle */}
<div className="flex items-center gap-2">
  <a
    href={siteConfig.resumeUrl}
    target="_blank"
    rel="noreferrer"
    className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
  >
    Resume
  </a>
  <ModeToggle />
</div>
```

Save everything. A **theme button** now sits in your navbar — click it and choose **Dark**. The whole page flips to dark colours instantly, because every shadcn colour already knew its dark value. Reload the page: your choice sticks. **That is shadcn theming — a few pasted lines and you have professional dark mode.**

> **Short on time?** The theme is a self-contained 5-minute paste. If a class runs long, set it as homework and move on — nothing later depends on it.

---

## 22.10 Step 6 — Wire It Together in `App.tsx`

Finally, replace the hello-button `App.tsx` with our real layout: the `Navbar` at the top, a temporary `<main>` in the middle, and the `Footer` at the bottom. The real page sections (Hero, About, Skills, Projects, Contact) arrive over the next classes — for now a placeholder heading marks the spot.

Open **`src/App.tsx`** and replace everything with:

```tsx
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"

export default function App() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        {/* Real sections (Hero, About, Skills…) arrive in the next classes */}
        <h1 className="mx-auto max-w-6xl px-4 py-24 text-3xl font-bold">
          My portfolio — coming together, one component at a time.
        </h1>
      </main>
      <Footer />
    </div>
  )
}
```

Save. In the browser you should now see:

- a **sticky navigation bar** at the top with your name on the left, About / Skills / Projects / Contact in the middle (on wider screens), and a **Resume** button plus a **theme toggle** on the right;
- a large **placeholder heading**;
- a **footer** with the year, your name, and three social icons.

Click the theme button and pick **Dark** — the whole page should switch instantly.

That is three components — `App`, `Navbar`, `Footer` — snapped together like LEGO bricks, all fed by one `data/` folder.

> **Try this**: resize the browser narrow. The middle links hide (`hidden … md:flex`) because we have not built the mobile menu yet — that is Class 26's job.

---

## Practice Exercises

1. **Personalise your data** — In `src/data/site.ts`, change `name`, `email`, `location` and the three social `href`s to your own. Confirm your name now appears in both the Navbar brand and the Footer, from a single edit.

2. **Add a nav link** — Add `{ label: "Home", href: "#home" }` as the *first* item in `navItems` (in `navigation.ts`). Save and check the new link appears at the start of the bar — without editing `Navbar.tsx`.

3. **Spot the JSX rule** — Create a tiny throwaway component in `App.tsx` above the default export that breaks a rule on purpose (for example write `class` instead of `className`, or return two elements without a wrapper). Read the error, then fix it. Note which rule from 22.2 you broke.

4. **A greeting component** — Write a new named-export component `Greeting` in its own file `src/components/Greeting.tsx` that returns `<p>` with a message using a `{ }` expression (for example the current year). Import it into `App.tsx` and render `<Greeting />` inside `<main>`. Remember: capital `G`, and use a **named** import.

---

## Key Takeaways
- **JSX** is HTML-in-TypeScript. Embed values with `{ }`, use `className` (not `class`), self-close tags like `<img />`, write events in camelCase (`onClick`), and return exactly **one root element** (use a Fragment `<>…</>` when needed).
- A **component** is a function that returns JSX. Its name **must start with a capital letter** or React treats it as a plain HTML tag.
- Use **`export`** (default for `App`, named for the rest) and **`import`** with the `@/` alias to move components between files.
- Separating **data** (`data/`) from **presentation** (`components/`) means one edit updates the whole site.
- **shadcn ships theming**: paste `theme-provider.tsx` + `mode-toggle.tsx`, wrap the app, and you have persistent dark/light mode — no CSS to write.
- Next class: **Props, composition & the data folder** — we make components reusable by passing them data through **props**, and build the `Hero` and `About` sections from a typed `profile.ts`.
