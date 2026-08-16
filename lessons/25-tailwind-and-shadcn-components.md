# Class 25: Styling with Tailwind & shadcn Components

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 24 (Lists, Keys & Conditional Rendering — the Skills and Projects sections built with `.map`)

## What You Will Learn
- What **utility-first CSS** is, and why Tailwind v4 is already switched on in your project.
- The everyday Tailwind utilities: spacing, sizing, colour, typography and layout (flex/grid).
- **Responsive prefixes** (`sm:`, `md:`, `lg:`) and **state variants** (`hover:`, `focus:`, `disabled:`).
- The tiny `cn()` helper from `@/lib/utils` for joining class names safely.
- What **shadcn/ui** is — components you *own* — and how to add `card`, `badge` and `separator`.
- Restyle the **Skills** and **Projects** cards with `<Card>` and `<Badge>`, and polish the **Hero** with our violet brand tokens.

---

## Where We Are

Your project so far (unchanged since Class 24):

```
my-portfolio/
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css              # @import "tailwindcss"; + violet theme tokens
    ├── lib/
    │   └── utils.ts           # cn() — we use it today
    ├── types/index.ts
    ├── data/
    │   ├── site.ts
    │   ├── navigation.ts
    │   ├── profile.ts
    │   ├── skills.ts
    │   └── projects.ts
    └── components/
        ├── ui/
        │   └── button.tsx     # our only shadcn component so far
        ├── layout/ (Navbar.tsx, Footer.tsx)
        └── sections/ (Hero.tsx, About.tsx, Skills.tsx, Projects.tsx)
```

Today we add three more files to `components/ui/` and make our sections look properly polished.

---

## 25.1 What is "utility-first" CSS?

In the CSS you learned earlier, you wrote a rule in a separate file and gave your element a class name:

```css
/* the old way */
.card {
  padding: 1.5rem;
  border-radius: 0.5rem;
  background: white;
}
```

```html
<div class="card">…</div>
```

**Utility-first** flips this around. Instead of inventing a class name and writing rules for it, you compose the look **directly in the markup** from lots of tiny, single-purpose classes — each class does exactly one thing:

```tsx
<div className="p-6 rounded-lg bg-white">…</div>
```

- `p-6` → padding of `1.5rem`
- `rounded-lg` → medium-large corner radius
- `bg-white` → white background

Think of it like **LEGO for styling**. Each utility is one small brick. You never carve a custom piece — you click ready-made bricks together. The big win: you style your component **without leaving the file**, and you stop inventing (and forgetting) class names.

> Analogy: writing traditional CSS is like sewing a bespoke outfit for every element. Utility-first is like a wardrobe of standard pieces you mix and match.

### It's already installed

The shadcn template set this up for you in Class 21. Open `src/index.css` and you will see the very first line:

```css
@import "tailwindcss";
```

That single line switches on **Tailwind v4** — every utility class is now available across your whole app. There is no `tailwind.config.js` to fuss with for the basics; Tailwind v4 scans your files automatically. You never edit anything to *use* a utility — you just type it in `className`.

> Try changing `p-6` to `p-10` on any element and watch the spacing grow. Save, and Vite updates the browser instantly.

---

## 25.2 The everyday utilities

You will use maybe twenty utilities 90% of the time. Here are the families, grouped:

| Family | Examples | What it does |
|---|---|---|
| **Spacing** | `p-4` `px-6` `py-2` `m-4` `mt-8` `gap-4` | padding, margin, and gap between flex/grid children |
| **Sizing** | `w-full` `max-w-6xl` `h-16` `size-56` | width, height (`size-*` sets both) |
| **Colour** | `bg-background` `text-primary` `text-muted-foreground` `border` | background, text and border colour |
| **Typography** | `text-sm` `text-4xl` `font-bold` `tracking-tight` `leading-relaxed` | size, weight, letter/line spacing |
| **Layout** | `flex` `grid` `grid-cols-2` `items-center` `justify-between` | flexbox and grid (same ideas as Classes 11–12) |
| **Borders/shape** | `rounded-lg` `rounded-full` `border-b` | corners and edges |

The **spacing scale** is numeric, where each step is `0.25rem` (4px):

| Class | Value |
|---|---|
| `p-1` | 0.25rem (4px) |
| `p-2` | 0.5rem (8px) |
| `p-4` | 1rem (16px) |
| `p-6` | 1.5rem (24px) |
| `p-10` | 2.5rem (40px) |

Here is a complete, runnable card built purely from utilities — no custom CSS at all:

```tsx
export function DemoCard() {
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-3 rounded-lg border p-6">
      <h3 className="text-xl font-semibold tracking-tight">Hello Tailwind</h3>
      <p className="text-sm text-muted-foreground">
        Every bit of styling here comes from utility classes.
      </p>
    </div>
  )
}
```

**What you should see**: a neatly centred card with a border, rounded corners, comfortable padding, a bold heading and grey muted text. Notice the colour names — `text-muted-foreground` isn't a Tailwind default; it comes from **our violet theme** (more on that in 25.6).

> **Want to go deeper?** There are hundreds more utilities than we can cover in one class. The official Tailwind documentation is excellent and searchable — bookmark it and look up any class you meet: **[tailwindcss.com/docs](https://tailwindcss.com/docs)**. Tip: in VS Code, the *Tailwind CSS IntelliSense* extension autocompletes class names and shows what each one does as you type.

---

## 25.3 Responsive prefixes: `sm:` `md:` `lg:`

Tailwind is **mobile-first**. A plain utility applies at *every* screen size. When you add a prefix, that utility only kicks in **from that width upward**.

| Prefix | Applies from | Typical device |
|---|---|---|
| *(none)* | 0px | phones (the default) |
| `sm:` | 640px | large phones |
| `md:` | 768px | tablets |
| `lg:` | 1024px | laptops |

So you write the phone layout first, then *add* changes for bigger screens:

```tsx
<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
  <div className="rounded-lg border p-4">One</div>
  <div className="rounded-lg border p-4">Two</div>
  <div className="rounded-lg border p-4">Three</div>
</div>
```

**Behaviour**: on a phone you see **1 column** (`grid-cols-1`), on a tablet **2 columns** (`md:grid-cols-2`), and on a laptop **3 columns** (`lg:grid-cols-3`).

> Try it: open your browser's device toolbar (F12 → the phone icon) and drag the width. The columns snap at each breakpoint. This is exactly the responsive behaviour you built by hand with media queries in Class 12 — Tailwind just makes it one word.

---

## 25.4 State variants: `hover:` `focus:` `disabled:`

The same prefix idea works for **interaction states**. Put the state in front of any utility and it only applies in that state:

```tsx
<button
  className="rounded-md bg-primary px-4 py-2 text-primary-foreground
             hover:bg-primary/90 focus:ring-2 focus:ring-ring
             disabled:opacity-50 disabled:cursor-not-allowed"
  disabled={false}
>
  Save
</button>
```

- `hover:bg-primary/90` → on mouse-over the background dims slightly. (The `/90` means **90% opacity** — handy for hover states.)
- `focus:ring-2` → a focus ring appears when you tab to it with the keyboard (important for accessibility).
- `disabled:opacity-50` → when the button's `disabled` prop is `true`, it fades and the cursor changes.

**Try it**: change `disabled={false}` to `disabled={true}` and the button greys out automatically — you never wrote an `if`.

---

## 25.5 The `cn()` helper

Sometimes you need to join class strings together, or switch a class on and off. Doing that with plain `+` string maths gets messy fast:

```tsx
// awkward
<div className={"rounded-lg border p-4 " + (isActive ? "bg-primary" : "")}>
```

shadcn gave you a tidy helper in `src/lib/utils.ts` called **`cn()`**. It does two jobs:

1. Joins class names and drops anything falsy (`false`, `null`, `undefined`).
2. **Merges conflicts intelligently** — if two utilities fight, the last one wins.

```tsx
import { cn } from "@/lib/utils"

function Chip({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={cn(
        "rounded-full border px-3 py-1 text-sm",
        isActive && "bg-primary text-primary-foreground",
      )}
    >
      Tag
    </span>
  )
}
```

When `isActive` is `false`, the second line simply disappears. When it's `true`, the violet styles are added. That conflict-merging is why `cn()` is safer than gluing strings — if you accidentally pass both `p-2` and `p-4`, `cn()` keeps only `p-4`. You'll use `cn()` constantly from here on.

---

## 25.6 What is shadcn/ui? (You own the files)

**shadcn/ui** is *not* a normal component library you `npm install` and import from `node_modules`. Instead, you run a command and it **copies the component's source code into your project**, into `src/components/ui/`.

That's the whole idea: **you own the file.** Want the card to have more padding, or a different border? Open `card.tsx` and change it — it's your code. No fighting a library's hidden styles. (You already have one: `button.tsx`, added back in Class 21.)

Each component is just Tailwind utilities plus our theme tokens, wrapped in a small React component — exactly the kind of thing you could write yourself, but polished and accessible out of the box.

Let's add the three we need today. In your project terminal:

```bash
npx shadcn@latest add card badge separator
```

**What you should see**: three new files appear —

```
src/components/ui/
├── button.tsx
├── card.tsx        # <Card> <CardHeader> <CardTitle> <CardContent> …
├── badge.tsx       # <Badge variant="secondary"> …
└── separator.tsx   # a thin dividing line
```

> If it asks any questions, accept the defaults. Nothing else in your app changes until *you* use these components.

---

## 25.7 Restyle the Skills section with `<Card>` and `<Badge>`

In Class 24 you mapped `skillCategories` into plain `<div>`s. Now we swap those for real shadcn parts. Update `src/components/sections/Skills.tsx`:

```tsx
import { skillCategories } from "@/data/skills"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="mb-8 text-2xl font-semibold tracking-tight">Skills</h2>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {skillCategories.map((category) => (
          <Card key={category.title}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <category.icon className="size-5 text-brand" />
                {category.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {category.skills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
```

**What you should see**: three tidy cards (one per category), each with an icon-and-title header and a row of soft grey pills (`variant="secondary"`) for the skills. On a phone they stack; on a tablet you get two columns; on a laptop, three — that's `sm:grid-cols-2 lg:grid-cols-3` doing the work.

Notice `<category.icon .../>` — that's the Lucide icon we stored in `data/skills.ts`, used as a component. `text-brand` colours it violet.

---

## 25.8 Restyle the Projects section with `<Card>`, `<Badge>` and `<Separator>`

Now the projects. This uses the conditional "Featured" badge you learned in Class 24, plus a `<Separator>` between the description and the tech tags. Update `src/components/sections/Projects.tsx`:

```tsx
import { projects } from "@/data/projects"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="mb-8 text-2xl font-semibold tracking-tight">Projects</h2>

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <Card key={project.title} className="overflow-hidden">
            <img
              src={project.image}
              alt={project.title}
              className="h-44 w-full object-cover"
            />
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                {project.title}
                {project.featured && <Badge>Featured</Badge>}
              </CardTitle>
              <CardDescription>{project.description}</CardDescription>
            </CardHeader>

            <CardContent>
              <Separator className="mb-4" />
              <div className="flex flex-wrap gap-2">
                {project.tech.map((item) => (
                  <Badge key={item} variant="secondary">
                    {item}
                  </Badge>
                ))}
              </div>
            </CardContent>

            <CardFooter className="gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ size: "sm" })}
                >
                  Live
                </a>
              )}
              {project.sourceUrl && (
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ size: "sm", variant: "outline" })}
                >
                  Source
                </a>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  )
}
```

**What you should see**: project cards with a cover image, a title (plus a violet **Featured** badge on the featured one only), a description, a thin separator line, grey tech pills, and **Live** / **Source** buttons that appear only when those links exist in the data. The `{project.featured && …}` and `{project.liveUrl && …}` patterns are the conditional rendering from Class 24.

> `buttonVariants({ variant: "outline" })` gives us a button-looking link **without** a real `<Button>` — perfect because these are anchor tags, not buttons.

---

## 25.9 Polish the Hero with the violet brand tokens

Where do colours like `bg-primary`, `text-brand` and `text-muted-foreground` come from? They are **theme tokens** defined once in `src/index.css`. The shadcn template wrote most of them; we set the accent to **violet** back in Class 21. The key lines look like this:

```css
:root {
  --primary: oklch(0.54 0.24 293);   /* violet-600 */
  --brand: oklch(0.54 0.24 293);
  --brand-foreground: oklch(0.98 0 0);
}
```

The magic: **change one variable, the whole site re-themes.** Everywhere you wrote `bg-primary` or `text-brand` instantly follows `--primary`/`--brand`. You never hard-code a hex colour in your components — you use the token name, and the theme decides the actual colour.

Now give the Hero its final polish. Update `src/components/sections/Hero.tsx`:

```tsx
import { profile } from "@/data/profile"
import { siteConfig } from "@/data/site"
import { buttonVariants } from "@/components/ui/button"

export function Hero() {
  return (
    <section
      id="home"
      className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2"
    >
      <div className="flex flex-col gap-5">
        <span className="w-fit rounded-full bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
          {profile.eyebrow}
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {profile.headline}{" "}
          <span className="text-primary">{profile.headlineAccent}</span>
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">
          {profile.subheadline}
        </p>
        <div className="flex gap-3">
          <a href="#projects" className={buttonVariants()}>
            View my work
          </a>
          <a href="#contact" className={buttonVariants({ variant: "outline" })}>
            Contact me
          </a>
        </div>
      </div>
      <img
        src={profile.photo}
        alt={siteConfig.name}
        className="mx-auto size-56 rounded-2xl object-cover md:size-72"
      />
    </section>
  )
}
```

**What you should see**: a two-column hero on laptops (single column on phones thanks to no prefix on the base). The little "Available for work" pill sits in a soft violet tint — that's `bg-brand/10` (10% opacity brand) with `text-brand` on top. The accent word in the heading glows violet via `text-primary`, and the two call-to-action links are proper violet buttons.

> Try changing just `--primary` in `index.css` to a different colour, save, and watch the accent word **and** the buttons **and** the pill all change together. That is the power of tokens.

---

## Practice Exercises

1. **Break a breakpoint** — In the Projects grid, change `md:grid-cols-2` to `lg:grid-cols-3`. Resize the browser and note at which width the layout switches. Then add `sm:grid-cols-2` as well so tablets get two columns and laptops get three. Write down, in a comment, what happens on a phone.

2. **Hover life** — Add a hover effect to the project `<Card>`. Give it `className="overflow-hidden transition hover:shadow-lg hover:-translate-y-1"`. Save and hover over a card — it should lift slightly and gain a shadow. Explain in one sentence why `transition` makes it feel smooth.

3. **A `cn()` badge** — Create a small `TechBadge` component that takes a `highlight: boolean` prop and uses `cn()` to add `"bg-brand text-brand-foreground"` only when `highlight` is `true`, otherwise falls back to `variant="secondary"` styling. Use it for one tech tag in a project and prove both states look different.

4. **Re-theme in 30 seconds** — Change `--primary` and `--brand` in `index.css` to an indigo (`oklch(0.51 0.23 277)`). Reload and list every place on the page that changed colour. This shows how many components share one token.

---

## Key Takeaways
- **Utility-first CSS** means composing styles from tiny single-purpose classes right in `className` — no separate CSS files, no invented class names. Tailwind v4 is switched on by the single line `@import "tailwindcss";`.
- Learn a small core of utilities: **spacing** (`p-`, `m-`, `gap-`), **sizing** (`w-`, `size-`), **colour** (`bg-`, `text-`), **typography** (`text-`, `font-`) and **layout** (`flex`, `grid`).
- **Responsive prefixes** (`sm:` `md:` `lg:`) apply from a width upward — always mobile-first. **State variants** (`hover:` `focus:` `disabled:`) style interaction states.
- `cn()` from `@/lib/utils` joins class names and resolves conflicts — use it for conditional classes.
- **shadcn/ui copies component source into your project** (`src/components/ui/`) — you own and can edit those files. We added `card`, `badge` and `separator` and rebuilt Skills, Projects and the Hero with them.
- Colours come from **theme tokens** (`--primary`, `--brand`) in `index.css` — change one variable and the whole site re-themes.
- Next class: **useState, Events & Lifting State** — we make the page *interactive*, adding a mobile menu toggle and a live tag filter to the Projects section.
