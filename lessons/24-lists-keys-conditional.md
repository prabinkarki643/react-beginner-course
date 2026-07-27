# Class 24: Lists, Keys & Conditional Rendering

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 23 (Props, Composition & the Data Folder)

## What You Will Learn
- How to turn an array of data into a list of elements with `.map()`.
- What the `key` prop is, why React needs it, and why you should use a **stable id** — not the array index — for dynamic lists.
- Three ways to show or hide things: the `&&` shortcut, the ternary `? :`, and an **early return**.
- How to build an **empty-state** message for when a list has no items.
- Extend our portfolio with **Skills** and **Projects** sections, both driven by data.

---

## Where We Are

In Class 23 we added typed data and read it through props. Here is the `src/` tree we are building on today:

```
src/
├── main.tsx
├── App.tsx
├── index.css
├── types/
│   └── index.ts          # NavItem, SiteConfig, ProfileContent… (we add two more today)
├── data/
│   ├── site.ts
│   ├── navigation.ts
│   └── profile.ts        # (we add skills.ts + projects.ts today)
└── components/
    ├── layout/
    │   ├── Navbar.tsx
    │   └── Footer.tsx
    └── sections/
        ├── Hero.tsx
        └── About.tsx      # (we add Skills.tsx + Projects.tsx today)
```

Today we add **two data files** and **two new sections**. Everything is still plain HTML with Tailwind classes — the pretty shadcn `Card` and `Badge` components arrive next class.

---

## 24.1 Why we need lists

So far, each component has shown a fixed amount of content. But real websites show **collections**: a list of skills, a grid of projects, a table of users.

Think of a wedding guest list. You do not write out one line of the invitation card by hand for each guest — you write **one template** and stamp it once per guest. React works exactly the same way: you describe **one** element, then tell React "do this for every item in my array".

In JavaScript (remember Class 16) the tool for "transform every item in an array" is `.map()`. In React, we use `.map()` to turn an array of **data** into an array of **elements**.

```tsx
const fruits = ["Apple", "Mango", "Banana"]

export default function FruitList() {
  return (
    <ul>
      {fruits.map((fruit) => (
        <li>{fruit}</li>
      ))}
    </ul>
  )
}
```

**Expected output** on the page:

- Apple
- Mango
- Banana

Notice the pattern: curly braces `{ }` let us drop JavaScript into JSX, and `.map()` returns a new array of `<li>` elements. React renders each one.

> **Try it**: add another fruit to the array and save. A new bullet appears — you never touched the JSX.

---

## 24.2 The `key` prop — and why the browser warns you

Run the code above and open the browser console. You will see a warning:

```
Warning: Each child in a list should have a unique "key" prop.
```

React needs a way to tell list items apart. When your data changes — an item is added, removed, or reordered — React compares the old list with the new list to work out the smallest change to make. The `key` is the **name tag** React uses to match "this element then" with "this element now".

Give each item a unique `key`:

```tsx
const fruits = ["Apple", "Mango", "Banana"]

export default function FruitList() {
  return (
    <ul>
      {fruits.map((fruit) => (
        <li key={fruit}>{fruit}</li>
      ))}
    </ul>
  )
}
```

The warning disappears.

### Rules for keys

| Rule | Reason |
|------|--------|
| A key must be **unique among siblings** | React tells items apart within one list |
| A key should be **stable** (the same item keeps the same key) | So React reuses the right element |
| Put the key on the **outermost** element returned by `.map()` | That is the item React is tracking |
| Keys are **not** passed to the component as a prop | They are only for React's internal bookkeeping |

### Why not the array index?

You will often see people use the loop index as a key:

```tsx
{fruits.map((fruit, index) => (
  <li key={index}>{fruit}</li>   // ⚠️ avoid for lists that change
))}
```

This works only if the list **never changes order and items are never inserted or removed**. The moment you add, delete, or reorder items, the indexes shift underneath the data. React then matches the wrong old element to the wrong new one, which causes subtle bugs — especially with form inputs inside a list (the text ends up on the wrong row).

**The safe rule for beginners:**

- Data has a real unique id (like `id` from an API) → use that: `key={item.id}`.
- Data is a fixed list of unique strings (like our skills) → the string itself is fine: `key={skill}`.
- Only fall back to the index when the list is small, static, and never reordered.

We will meet real `id`s in Class 31 when we fetch data from an API. For now our portfolio data uses unique titles, so those make good keys.

---

## 24.3 Add the two new types

Open `src/types/index.ts` and add these two interfaces below the ones from Class 23:

```ts
import type { LucideIcon } from "lucide-react"

// …existing NavItem, SiteConfig, ProfileContent, etc. above…

export interface SkillCategory {
  title: string
  icon: LucideIcon
  skills: string[]
}

export interface ProjectItem {
  title: string
  description: string
  image: string
  tech: string[]
  liveUrl?: string
  sourceUrl?: string
  featured?: boolean
}
```

Two things to notice:

- `skills: string[]` is an **array of strings** — we will `.map()` over it inside a `.map()`.
- The `?` on `liveUrl`, `sourceUrl` and `featured` means **optional**. A project might not have a live link yet. This is the switch we will use for conditional rendering later.

---

## 24.4 Create the data files

Create `src/data/skills.ts`:

```ts
import { Code2, Layout, Wrench } from "lucide-react"
import type { SkillCategory } from "@/types"

export const skillCategories: SkillCategory[] = [
  { title: "Languages", icon: Code2, skills: ["HTML", "CSS", "JavaScript", "TypeScript"] },
  { title: "Frontend", icon: Layout, skills: ["React", "React Router", "Tailwind CSS", "shadcn/ui"] },
  { title: "Tooling", icon: Wrench, skills: ["Git & GitHub", "Vite", "npm"] },
]
```

Create `src/data/projects.ts`:

```ts
import type { ProjectItem } from "@/types"

export const projects: ProjectItem[] = [
  {
    title: "This Portfolio",
    description:
      "The site you're looking at — built with Vite, React, Tailwind and shadcn/ui, deployed on Firebase.",
    image: "/images/projects/portfolio.png",
    tech: ["React", "TypeScript", "Tailwind", "shadcn/ui"],
    liveUrl: "https://your-portfolio.web.app",
    sourceUrl: "https://github.com/your-username/my-portfolio",
    featured: true,
  },
  {
    title: "Weather Lookup",
    description: "A small practice app that fetches and displays data from a public API.",
    image: "/images/projects/weather.png",
    tech: ["React", "Axios", "React Query"],
    sourceUrl: "https://github.com/your-username/weather-lookup",
  },
]
```

Notice the first project is `featured: true` and **has** a `liveUrl`. The second has **no** `liveUrl` and no `featured` at all. We will make the UI react to those differences.

> The `image` paths point at `public/images/projects/…`. If you have not added those files yet, the pictures will show as broken — that is fine for now; add placeholder PNGs whenever you like.

---

## 24.5 The Skills section — a list inside a list

Create `src/components/sections/Skills.tsx`:

```tsx
import { skillCategories } from "@/data/skills"

export function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="mb-8 text-2xl font-semibold">Skills</h2>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {skillCategories.map((category) => (
          <div key={category.title} className="rounded-xl border p-5">
            <div className="mb-3 flex items-center gap-2">
              <category.icon className="size-5 text-primary" />
              <h3 className="font-medium">{category.title}</h3>
            </div>

            <ul className="flex flex-wrap gap-2">
              {category.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-md bg-muted px-2.5 py-1 text-sm text-muted-foreground"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
```

This has **two** `.map()`s, one inside the other:

1. The **outer** map walks `skillCategories` and draws one bordered box per category. Its key is `category.title`.
2. The **inner** map walks that category's `skills` array and draws one small tag per skill. Its key is `skill`.

Each `.map()` needs its **own** key. The outer key is unique among categories; the inner key is unique among that category's skills. They live in separate lists, so they never clash.

`<category.icon />` looks unusual: `category.icon` holds an actual component (a Lucide icon we stored in the data), so we render it like any component. Capitalisation matters — a lowercase tag would be treated as an HTML element.

**Expected behaviour**: three bordered cards, each with an icon and title, and a row of grey skill tags that wrap onto new lines on narrow screens.

---

## 24.6 Conditional rendering — three tools

Sometimes we want to show something **only when a condition is true**. React gives us three everyday patterns.

### 1. The `&&` shortcut (show, or show nothing)

```tsx
{project.featured && <span>Featured</span>}
```

Read it as: "if `project.featured` is true, render the `<span>`; otherwise render nothing". This is perfect for an optional badge.

> **Careful with numbers**: `{count && <p>…</p>}` prints a stray `0` when `count` is `0`, because `0` is falsy but still a valid thing to render. Prefer `{count > 0 && …}`. Booleans like `featured` are safe.

### 2. The ternary `condition ? a : b` (this **or** that)

```tsx
{project.liveUrl ? (
  <a href={project.liveUrl}>Live demo</a>
) : (
  <span>Coming soon</span>
)}
```

Read it as: "if there is a `liveUrl`, show the link; otherwise show 'Coming soon'". Use a ternary when you need **one of two** outcomes.

### 3. Early return (bail out at the top)

When a **whole component** has nothing to show, return early before the main JSX:

```tsx
export function Projects() {
  if (projects.length === 0) {
    return <p>No projects yet — check back soon.</p>
  }

  return <section>…the real list…</section>
}
```

This keeps the main JSX clean: by the time we reach it, we **know** there is at least one project.

| Pattern | Use when | Shape |
|---------|----------|-------|
| `&&` | Show something or nothing | `{cond && <X/>}` |
| Ternary `? :` | Choose between two things | `{cond ? <A/> : <B/>}` |
| Early return | The whole component has no data | `if (empty) return <Empty/>` |

---

## 24.7 The Projects section — putting it all together

Create `src/components/sections/Projects.tsx`:

```tsx
import { projects } from "@/data/projects"

export function Projects() {
  // Early return: an empty-state message when there is nothing to show.
  if (projects.length === 0) {
    return (
      <section id="projects" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="mb-8 text-2xl font-semibold">Projects</h2>
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          <p className="font-medium">No projects yet.</p>
          <p className="text-sm">Once I ship something, it will show up here.</p>
        </div>
      </section>
    )
  }

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="mb-8 text-2xl font-semibold">Projects</h2>

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <article key={project.title} className="overflow-hidden rounded-xl border">
            <div className="relative">
              <img
                src={project.image}
                alt={project.title}
                className="h-44 w-full object-cover"
              />
              {/* && : the badge only appears when featured is true */}
              {project.featured && (
                <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
                  Featured
                </span>
              )}
            </div>

            <div className="flex flex-col gap-3 p-5">
              <h3 className="text-lg font-semibold">{project.title}</h3>
              <p className="text-sm text-muted-foreground">{project.description}</p>

              {/* a small list of tech tags */}
              <ul className="flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex gap-3">
                {/* ternary-style: each link only shows if that URL exists */}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Live demo
                  </a>
                )}
                {project.sourceUrl && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline"
                  >
                    Source code
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
```

Read through the conditionals we used:

- **Early return** at the top gives us the empty-state UI. Every list-driven screen should have one — an empty page with no explanation looks broken to users.
- `{project.featured && …}` shows the "Featured" badge only on the first project.
- `{project.liveUrl && …}` and `{project.sourceUrl && …}` show each link only when that URL exists. The first project shows **both** links; the "Weather Lookup" project shows **only** "Source code", because it has no `liveUrl`.

> **Try it**: temporarily change `src/data/projects.ts` to `export const projects: ProjectItem[] = []`. Save and look at the Projects section — the empty-state message appears. Put your projects back afterwards. This is exactly how you would test an empty state before real data arrives.

Next class we swap these hand-written boxes for shadcn's `<Card>` and `<Badge>` components, which give us the same layout with less markup and a consistent style.

---

## 24.8 Wire the sections into App.tsx

Finally, import and render both sections. Open `src/App.tsx` and add them below `About`:

```tsx
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { Hero } from "@/components/sections/Hero"
import { About } from "@/components/sections/About"
import { Skills } from "@/components/sections/Skills"
import { Projects } from "@/components/sections/Projects"

export default function App() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <About />
        <Skills />
        <Projects />
      </main>
      <Footer />
    </div>
  )
}
```

Run `npm run dev`. Scroll down and you should now see a **Skills** grid of three cards and a **Projects** grid of two cards, with the "Featured" badge on the first project and the correct links under each.

(We add the `Contact` section in Class 28, so it is not imported yet.)

---

## Practice Exercises

1. **Add a skill category** — Add a fourth object to `skillCategories` in `src/data/skills.ts`, for example `{ title: "Learning", icon: Sparkles, skills: ["Node.js", "Testing"] }`. Import `Sparkles` from `lucide-react`. Confirm a fourth card appears with no code changes to `Skills.tsx`. Why did the UI update on its own?

2. **Add a third project** — Add another `ProjectItem` to `src/data/projects.ts` that has a `sourceUrl` but **no** `liveUrl` and **no** `featured`. Check that its card shows only "Source code", no "Live demo", and no "Featured" badge. This proves your conditionals work per item.

3. **Improve the empty state** — In `Projects.tsx`, add a line inside the empty-state box such as a call-to-action (for example a "Contact me" link pointing to `#contact`). Then test it by setting `projects` to `[]` and restoring afterwards.

4. **Spot the key bug** — In `Skills.tsx`, temporarily change the inner map key from `key={skill}` to `key={0}`. Open the console and read the warning. Explain in one sentence why two `<li>` elements with the same key is a problem, then change it back.

---

## Key Takeaways
- Use `.map()` to turn an array of **data** into an array of **elements** — one template, many items.
- Every mapped element needs a **`key`** so React can tell items apart. Prefer a **stable id** (or a unique string); avoid the array **index** for lists that change.
- Each `.map()` — even a nested one — needs its own key that is unique **among its siblings**.
- Show things conditionally with **`&&`** (show or nothing), a **ternary** (one of two), or an **early return** (whole component has no data).
- Always give list-driven UI an **empty state** so a "no data" screen never looks broken.
- Next class: **Styling with Tailwind & shadcn Components** — we learn Tailwind properly and rebuild Skills and Projects with shadcn's `<Card>` and `<Badge>`.
