# Class 26: useState, Events & Lifting State

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 25 (Styling with Tailwind & shadcn Components — you have `Navbar`, `Skills`, `Projects` styled with `<Card>` and `<Badge>`)

## What You Will Learn
- What **state** is, and why a plain variable can’t make React re-draw the screen.
- How to remember a value with `useState<T>(initial)` and change it with the setter.
- How to respond to the user with **event handlers** (`onClick`, `onChange`).
- Why we update state **immutably** and when to use the **functional update** `setX(prev => …)`.
- How to type events (just enough — don’t panic).
- **Lifting state up**: moving shared state to the closest common parent, then passing **data down** and **callbacks up**.

---

## Where we are

Your `src/` tree so far (unchanged from Class 25 — we edit two files today):

```
src/
├── main.tsx
├── App.tsx
├── index.css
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
├── components/
│   ├── ui/            # button, card, badge, separator
│   ├── layout/
│   │   ├── Navbar.tsx     ← we edit this today
│   │   └── Footer.tsx
│   └── sections/
│       ├── Hero.tsx
│       ├── About.tsx
│       ├── Skills.tsx
│       └── Projects.tsx   ← we edit this today
```

---

## 26.1 The problem: a plain variable doesn’t re-render

Think of your component as a **whiteboard**. React draws the whiteboard once from your code. If you quietly rub out a number in your own notebook, the whiteboard doesn’t change — React never heard about it.

Here is a counter that looks correct but is broken:

```tsx
export function BrokenCounter() {
  let count = 0

  function handleClick() {
    count = count + 1
    console.log("count is now", count) // this DOES change
  }

  return <button onClick={handleClick}>Clicked {count} times</button>
}
```

Click the button a few times. The console prints `count is now 1`, `2`, `3`… but the button **always shows `Clicked 0 times`**.

Why? Two reasons:
1. React only re-draws the screen when you tell it something changed. A plain `let` change is invisible to React.
2. Even if it did re-draw, every render runs the function again from the top, so `let count = 0` would reset it back to `0`.

We need a value that **survives re-renders** and **tells React to re-draw** when it changes. That is **state**.

---

## 26.2 `useState` — memory that triggers a re-render

`useState` is a **hook** — a special function React gives us (its name always starts with `use`). Import it from React.

```tsx
import { useState } from "react"

export function Counter() {
  const [count, setCount] = useState<number>(0)

  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  )
}
```

Now the label updates: `Clicked 1 times`, `Clicked 2 times`, and so on.

Let’s read that one important line slowly:

```tsx
const [count, setCount] = useState<number>(0)
```

| Part | Meaning |
| --- | --- |
| `useState<number>(0)` | Create a piece of state. `<number>` is its type, `0` is the **initial value** (used on the first render only). |
| `count` | The **current value** — read it in your JSX. |
| `setCount` | The **setter** — call it to change the value **and** ask React to re-draw. |
| `[count, setCount]` | `useState` returns an array of exactly those two; we destructure them (Class 16). |

> The `<number>` type annotation is often optional because React infers it from the initial value (`0` is clearly a number). We show it here so the pattern `useState<T>(initial)` is obvious. For tricky cases (like “a string **or** null”) you must write the type yourself — see 26.6.

**The golden rule:** never change a state variable directly. Always go through the setter.

```tsx
count = count + 1     // ❌ React never hears about it — nothing re-draws
setCount(count + 1)   // ✅ updates the value AND re-renders
```

> Try changing the initial value to `useState(10)` and reload. The counter now starts at 10.

---

## 26.3 Event handlers: `onClick` and `onChange`

An **event handler** is a function you hand to React to run when something happens. In JSX the props are camelCase: `onClick`, `onChange`, `onSubmit`, `onMouseEnter`, and so on. You pass a **function**, you do not call it.

```tsx
<button onClick={handleClick}>Save</button>   // ✅ pass the function
<button onClick={handleClick()}>Save</button>  // ❌ calls it immediately on render
```

If you need to pass an argument, wrap it in an arrow function so it runs **on the click**, not now:

```tsx
<button onClick={() => remove(item.id)}>Delete</button>
```

`onChange` fires every time an input’s value changes — perfect for reading what the user typed:

```tsx
import { useState } from "react"

export function NameEcho() {
  const [name, setName] = useState("")

  return (
    <div className="flex flex-col gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Type your name"
        className="rounded-md border px-3 py-2"
      />
      <p>Hello, {name || "stranger"}!</p>
    </div>
  )
}
```

As you type, the paragraph updates live. `e.target.value` is the text currently in the box.

> This is called a **controlled input** — React state is the single source of truth for the field. We go much deeper in Class 27.

---

## 26.4 Immutable updates & the functional form `setX(prev => …)`

React decides whether to re-render by comparing the **old** state to the **new** one. If you mutate the old value in place, it looks the same to React and nothing updates. So we always create a **new** value.

For a simple number, `setCount(count + 1)` is fine. But watch this bug — three quick clicks only add **one**:

```tsx
function addThree() {
  setCount(count + 1)
  setCount(count + 1)
  setCount(count + 1)
}
```

All three lines read the **same** stale `count` (say `0`), so all three set it to `1`. The fix is the **functional update**: pass a function that receives the latest value and returns the next one.

```tsx
function addThree() {
  setCount((prev) => prev + 1)
  setCount((prev) => prev + 1)
  setCount((prev) => prev + 1)
}
```

Now `count` goes up by **3**, because each call receives the result of the one before.

**Rule of thumb:** if your next value depends on the previous value, use `setX(prev => …)`. Our mobile-menu toggle below is a perfect example — the next open/closed state depends on the current one.

For arrays and objects, make a **copy** instead of editing in place:

```tsx
// add an item — copy with spread, don't push
setItems((prev) => [...prev, newItem])

// update one field of an object — copy with spread
setUser((prev) => ({ ...prev, name: "Sita" }))
```

---

## 26.5 Typing events (briefly)

When you type inline `onClick={(e) => …}`, TypeScript already knows what `e` is — you don’t have to annotate it. You only need an explicit type when you write the handler as a **separate named function**:

```tsx
import { type ChangeEvent, type MouseEvent } from "react"

function handleChange(e: ChangeEvent<HTMLInputElement>) {
  console.log(e.target.value)
}

function handleClick(e: MouseEvent<HTMLButtonElement>) {
  console.log("button clicked")
}
```

| Event | Type |
| --- | --- |
| Typing in an `<input>` | `ChangeEvent<HTMLInputElement>` |
| Typing in a `<textarea>` | `ChangeEvent<HTMLTextAreaElement>` |
| Clicking a `<button>` | `MouseEvent<HTMLButtonElement>` |
| Submitting a `<form>` | `FormEvent<HTMLFormElement>` |

Don’t memorise these. Keep handlers inline while learning and let TypeScript infer. Reach for these types only when a linter complains.

---

## 26.6 Build 1 — a mobile menu in `Navbar.tsx`

On narrow screens the desktop nav links are hidden (`hidden md:flex`), so phone users can’t navigate. We’ll add a **hamburger button** that toggles a drop-down drawer of links. This is a textbook use of boolean state.

> **Where the Navbar is at:** the theme toggle is already in the bar (you added shadcn's `ModeToggle` in Class 22), and the links are still plain `<a href="#…">` anchors — React Router `<Link>`s arrive in **Class 28**. Today's new bit is the `open` state that drives the mobile menu. We keep the `ModeToggle` exactly where it is.

Replace `src/components/layout/Navbar.tsx` with:

```tsx
import { useState } from "react"
import { Menu, X } from "lucide-react"
import { navItems } from "@/data/navigation"
import { siteConfig } from "@/data/site"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"

export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <a href="#home" className="font-semibold tracking-tight">
          {siteConfig.name}
        </a>

        {/* Desktop nav — hidden on mobile */}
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

        {/* Right cluster: Resume, the theme toggle, and the mobile hamburger */}
        <div className="flex items-center gap-2">
          <a
            href={siteConfig.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted md:inline-flex"
          >
            Resume
          </a>

          <ModeToggle />

          {/* Hamburger — only on mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile drawer — only renders when open === true */}
      {open && (
        <nav className="border-t bg-background md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm hover:bg-muted"
              >
                {item.label}
              </a>
            ))}
            <a
              href={siteConfig.resumeUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              Resume
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}
```

**What to notice:**

- `const [open, setOpen] = useState(false)` — a boolean: the menu starts closed.
- `onClick={() => setOpen((v) => !v)}` — the **functional update** flips the current value. Because the next state (`!v`) depends on the current one, this is exactly when `prev => …` shines.
- `{open ? <X … /> : <Menu … />}` — the icon reflects the state: an **X** when open, a **hamburger** when closed.
- `{open && ( … )}` — conditional rendering (Class 24). When `open` is `false`, the drawer isn’t in the DOM at all.
- `onClick={() => setOpen(false)}` on each link — tapping a link closes the drawer, which feels natural on a phone.

> **Test it:** run `npm run dev`, then narrow your browser (or open the device toolbar with `F12`). The hamburger appears; tap it to reveal the links; tap a link and the menu closes. Widen the window past the `md` breakpoint and the drawer button disappears — the desktop nav is back.

---

## 26.7 The big idea: lifting state up

So far each component owns its own state. But often **two or more components need to agree on the same value**. Example: a set of filter **buttons** and the **list** they filter must share “which filter is active”.

Two siblings can’t see each other’s state. The fix is a rule with a memorable name: **lift the state up to the closest common parent**, then send it back down.

Picture a family: two children arguing over the TV remote. The solution isn’t to give each child a secret remote — it’s for the **parent** to hold the one remote and decide. In React:

- **Parent owns the state** (the single source of truth).
- **Data flows down** as props (the buttons receive “which tag is active”).
- **Events flow up** as callback props (a button calls `onSelect(tag)` to ask the parent to change it).

This “data down, callbacks up” pattern is the heart of React. Let’s use it for real.

---

## 26.8 Build 2 — a tag filter in `Projects.tsx`

Our `Projects` section maps over `projects` and shows each as a `<Card>`. Every project has a `tech` array like `["React", "TypeScript", "Tailwind"]`. We’ll add filter buttons — one per unique tech tag, plus **All** — and show only the matching projects. When nothing matches, we show a friendly empty state.

`Projects` is the closest common parent of the buttons and the list, so the active-tag state lives **there**.

Replace `src/components/sections/Projects.tsx` with:

```tsx
import { useState } from "react"
import { projects } from "@/data/projects"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"

export function Projects() {
  // The lifted state: which tag is active, or null for "All".
  const [activeTag, setActiveTag] = useState<string | null>(null)

  // Build the list of unique tech tags from every project.
  const allTags = Array.from(new Set(projects.flatMap((p) => p.tech)))

  // If a tag is active, keep only projects that include it.
  const visibleProjects = activeTag
    ? projects.filter((p) => p.tech.includes(activeTag))
    : projects

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="mb-6 text-2xl font-semibold">Projects</h2>

      {/* Filter buttons — data down (activeTag), callback up (setActiveTag) */}
      <div className="mb-8 flex flex-wrap gap-2">
        <Button
          variant={activeTag === null ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveTag(null)}
        >
          All
        </Button>
        {allTags.map((tag) => (
          <Button
            key={tag}
            variant={activeTag === tag ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTag(tag)}
          >
            {tag}
          </Button>
        ))}
      </div>

      {/* The list, filtered by the same state */}
      {visibleProjects.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {visibleProjects.map((project) => (
            <Card key={project.title}>
              <CardHeader>
                <CardTitle>{project.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <Badge key={t} variant="secondary">
                      {t}
                    </Badge>
                  ))}
                </div>
                {project.sourceUrl && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonVariants({ variant: "outline", size: "sm", className: "w-fit" })}
                  >
                    View source
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
          No projects use “{activeTag}” yet. Try another filter.
        </p>
      )}
    </section>
  )
}
```

**How the pattern shows up here:**

| Ingredient | In this code |
| --- | --- |
| Lifted state (parent owns it) | `const [activeTag, setActiveTag] = useState<string \| null>(null)` |
| Data down | each button reads `activeTag` to decide `variant` (highlighted when selected) |
| Callback up | each button’s `onClick` calls `setActiveTag(tag)` to change the parent’s state |
| Derived value | `visibleProjects` is **computed** from state — we don’t store it separately |
| Empty state | when `visibleProjects.length === 0`, show the dashed message |

Two more things worth calling out:

- **`useState<string | null>(null)`** — here the explicit type earns its keep. The value is either a tag string **or** `null` (“All”), and TypeScript can’t guess that from `null` alone.
- **Derive, don’t duplicate.** We never store a `visibleProjects` in state. It’s calculated fresh on every render from `activeTag`. Storing it too would give us two sources of truth that could disagree — a classic bug.

> **Test it:** click a tag like **React** — only React projects remain and the button highlights. Click **All** to reset. To see the empty state on demand, temporarily change the empty branch condition or click a tag no project has after you add a new tag in `data/projects.ts`.

---

## Practice Exercises

1. **Like button** — Build a small `LikeButton` component with `const [likes, setLikes] = useState(0)`. Show `❤️ {likes}`. On click, increment using the functional form `setLikes((prev) => prev + 1)`. Add a second **Reset** button that sets it back to `0`.

2. **Show/hide with a toggle** — Create a `Spoiler` component with `const [shown, setShown] = useState(false)` and a button that toggles it (`setShown((v) => !v)`). When `shown` is true, reveal a paragraph; when false, show “Click to reveal”. (Same shape as the mobile menu.)

3. **Add a “Featured only” filter to Projects** — Extend Build 2 with a second piece of state `const [featuredOnly, setFeaturedOnly] = useState(false)` and a toggle button. When on, further narrow `visibleProjects` to projects where `p.featured === true`. Make sure the tag filter and the featured filter work **together**.

4. **(Stretch) Lift a counter** — Make a parent that holds `count` in state and renders two child components: a `<Display value={count} />` (data down) and a `<Controls onIncrement={…} onReset={…} />` (callbacks up). Prove the children stay in sync because the parent owns the one source of truth.

---

## Key Takeaways
- A plain variable doesn’t re-render; **state** does. Use `const [x, setX] = useState<T>(initial)`.
- Read `x` in JSX; change it **only** through `setX`. Never mutate state directly.
- Wire user actions with **event handlers** (`onClick`, `onChange`); pass a function, don’t call it. Use `() => fn(arg)` to pass arguments.
- Update **immutably**, and use the **functional form** `setX(prev => …)` whenever the next value depends on the current one (like a toggle).
- TypeScript usually infers event types; annotate (`ChangeEvent`, `MouseEvent`) only for named handlers.
- **Lift state up** to the closest common parent when siblings must share it: **data flows down** as props, **events flow up** as callbacks. **Derive** values from state rather than duplicating them.
- Next class: **Class 27 — Forms with shadcn Field, React Hook Form & Zod**: we build the Contact form the professional way — typed values, real validation, and helpful error messages, with almost no boilerplate.
