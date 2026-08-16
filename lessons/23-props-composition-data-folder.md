# Class 23: Props, Composition & the Data Folder

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 22 (JSX & Your First Components — `Navbar`, `Footer`, `data/site.ts`)

## What You Will Learn
- What **props** are and why they make components reusable
- How to **type props with an `interface`** so TypeScript catches mistakes
- How to give props **default values** using destructuring
- The special **`children`** prop and how it enables **composition** (wrapping)
- The **data-driven idea**: content lives in `src/data`, components just render it
- Build the real **`Hero`** and **`About`** sections of your portfolio

---

## Where we are

In Class 22 you set up the shell. Here is your `src/` tree so far — the **bold** files are the ones we add or edit today.

```
src/
├── main.tsx
├── App.tsx                 ← edit (wire in Hero + About)
├── index.css
├── lib/
│   └── utils.ts
├── types/
│   └── index.ts            ← edit (add ProfileContent + QuickFact)
├── data/
│   ├── site.ts
│   ├── navigation.ts
│   └── profile.ts          ← NEW
└── components/
    ├── ui/
    │   └── button.tsx
    ├── layout/
    │   ├── Navbar.tsx
    │   └── Footer.tsx
    └── sections/
        ├── Hero.tsx        ← NEW
        └── About.tsx       ← NEW
```

---

## 23.1 What is a prop?

A **prop** (short for *property*) is an **input to a component**. If a component is a machine, props are the buttons and dials you set before you switch it on.

Think of an everyday HTML tag:

```html
<img src="cat.jpg" alt="A cat" />
```

`src` and `alt` are inputs — the same `<img>` tag shows a different picture depending on what you pass. **Your own components work exactly the same way.** You write `<Greeting name="Prabin" />` and inside the component `name` becomes `"Prabin"`.

Props flow **one way**: from the parent (the component doing the calling) *down* to the child. A child can read its props but **never changes them** — they belong to the parent.

Here is the smallest possible example:

```tsx
// A component that takes one prop: `name`
function Greeting(props: { name: string }) {
  return <p>Hello, {props.name}!</p>
}

// Using it — passing different inputs each time
export default function App() {
  return (
    <div>
      <Greeting name="Prabin" />
      <Greeting name="Sita" />
      <Greeting name="Aayush" />
    </div>
  )
}
```

**Expected output** on the page:

```
Hello, Prabin!
Hello, Sita!
Hello, Aayush!
```

One component, three different results — that is the whole point of props. Try adding a fourth `<Greeting />` with your own name and see it appear instantly.

---

## 23.2 Typing props with an `interface`

Writing `props: { name: string }` inline works, but it gets messy once a component has several props. The tidy way in TypeScript is to describe the props with an **`interface`** — a named shape that lists each prop and its type.

```tsx
interface GreetingProps {
  name: string
  excited: boolean
}

function Greeting(props: GreetingProps) {
  return <p>Hello, {props.name}{props.excited ? "!" : "."}</p>
}
```

Now if you forget a prop, or pass the wrong type, TypeScript tells you **before you run the app**:

```tsx
<Greeting name="Prabin" />              // ❌ Error: 'excited' is missing
<Greeting name="Prabin" excited="yes" /> // ❌ Error: string is not boolean
<Greeting name="Prabin" excited={true} /> // ✅ Correct
```

This is the safety net that makes big apps manageable. The convention is to name the interface after the component with a `Props` suffix: `GreetingProps`, `HeroProps`, and so on.

### Destructuring props (the neat version)

Writing `props.name`, `props.excited` everywhere is repetitive. We can **destructure** the props right in the function signature — pull each field out into its own variable:

```tsx
interface GreetingProps {
  name: string
  excited: boolean
}

function Greeting({ name, excited }: GreetingProps) {
  return <p>Hello, {name}{excited ? "!" : "."}</p>
}
```

Same behaviour, less noise. From now on we always destructure props.

---

## 23.3 Default values for props

Sometimes a prop is optional — if the caller does not pass it, you want a sensible fallback. Mark it optional with `?` in the interface, then give it a **default value** while destructuring using `=`.

```tsx
interface GreetingProps {
  name: string
  excited?: boolean   // the ? means "optional"
}

function Greeting({ name, excited = false }: GreetingProps) {
  return <p>Hello, {name}{excited ? "!" : "."}</p>
}
```

Now both of these are valid:

```tsx
<Greeting name="Prabin" />              // excited falls back to false → "Hello, Prabin."
<Greeting name="Sita" excited={true} /> // "Hello, Sita!"
```

**Rule of thumb**: required props have no `?`; optional props get a `?` and usually a default value.

---

## 23.4 The `children` prop and composition

There is one special prop you never name yourself: **`children`**. It holds whatever you put **between** a component's opening and closing tags.

```tsx
<Card>
  <p>Anything here…</p>
  <button>…even other components</button>
</Card>
```

Everything inside `<Card>…</Card>` arrives as `children`. Because that content can be *any* JSX — text, elements, other components — its type is **`React.ReactNode`** (React's word for "anything renderable").

```tsx
import type { ReactNode } from "react"

interface CardProps {
  children: ReactNode
}

function Card({ children }: CardProps) {
  return <div className="rounded-xl border p-4">{children}</div>
}
```

Using a component this way — **wrapping other content inside it** — is called **composition**. The `Card` does not know or care what is inside it; it just supplies the box and the border. This is how you build small, reusable "wrappers" and combine them like LEGO bricks.

```tsx
<Card>
  <h2>My skills</h2>
  <p>HTML, CSS, JavaScript, React.</p>
</Card>
```

Try putting a completely different set of elements inside `<Card>` — the box stays the same, the contents change. That flexibility is the power of `children`.

---

## 23.5 The data-driven idea

Here is the big idea that shapes this whole course project:

> **Content lives in `src/data`. Components just render props.**

Instead of hard-coding your name, headline and facts directly inside the JSX, we keep them in plain data files under `src/data/`. The components read from that data. This means:

- To update your portfolio, you edit **one data file** — not hunt through JSX.
- The same component can be reused with different data.
- Designers and writers can change content without touching component logic.

You already did this in Class 22 with `data/site.ts`. Today we add `data/profile.ts` for your hero and about content.

### Step 1 — extend the types

Open `src/types/index.ts` and **add** these two interfaces below what you wrote in Class 22. `QuickFact` describes one small fact (with a Lucide icon), and `ProfileContent` describes everything the Hero and About sections need.

```ts
// src/types/index.ts — ADD to the existing file
import type { LucideIcon } from "lucide-react"

export interface QuickFact {
  label: string
  value: string
  icon: LucideIcon
}

export interface ProfileContent {
  eyebrow: string
  headline: string
  headlineAccent: string
  subheadline: string
  photo: string
  aboutParagraphs: string[]
  quickFacts: QuickFact[]
}
```

> Keep the `import type { LucideIcon } from "lucide-react"` line only **once** at the top of the file. If Class 22 already added it, don't add it again.

### Step 2 — create the data file

Create `src/data/profile.ts`. This is your content — edit the words to be about *you* later. `lucide-react` gives us small, tidy icons; we import the ones we want and store the icon *itself* (not `<Icon/>`) in the data.

```ts
// src/data/profile.ts
import { Briefcase, GraduationCap, Languages, MapPin } from "lucide-react"
import type { ProfileContent } from "@/types"

export const profile: ProfileContent = {
  eyebrow: "Available for work",
  headline: "I turn ideas into",
  headlineAccent: "web apps.",
  subheadline:
    "Second-year BCA student learning modern React. I enjoy building tidy, responsive interfaces.",
  photo: "/images/profile.jpg",
  aboutParagraphs: [
    "Hi — I’m a BCA student based in Kathmandu, learning front-end development with React and TypeScript.",
    "I like writing readable code and using tools that solve real problems: Tailwind, shadcn/ui, React Query.",
    "I’m looking for an internship where I can keep learning and contribute to a real product.",
  ],
  quickFacts: [
    { label: "Location", value: "Kathmandu, Nepal", icon: MapPin },
    { label: "Focus", value: "React · TypeScript", icon: Briefcase },
    { label: "Education", value: "BCA (2nd year)", icon: GraduationCap },
    { label: "Languages", value: "English · Nepali", icon: Languages },
  ],
}
```

> `photo` points at `/images/profile.jpg`. Drop any square image into `public/images/profile.jpg` (create the folders if needed). Until you do, the picture will show a broken-image icon — that is fine for now.

---

## 23.6 Build the `Hero` section

The **Hero** is the big top banner of your site. Notice how it **imports the data** and reads fields off `profile` and `siteConfig` — there is no hard-coded text. Create `src/components/sections/Hero.tsx`.

```tsx
// src/components/sections/Hero.tsx
import { profile } from "@/data/profile"
import { siteConfig } from "@/data/site"

export function Hero() {
  return (
    <section id="home" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2">
      <div className="flex flex-col gap-5">
        <span className="w-fit rounded-full bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
          {profile.eyebrow}
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {profile.headline} <span className="text-primary">{profile.headlineAccent}</span>
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">{profile.subheadline}</p>
        <div className="flex gap-3">
          <a
            href="#projects"
            className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            View my work
          </a>
          <a
            href="#contact"
            className="rounded-md border px-5 py-2.5 text-sm font-medium"
          >
            Contact me
          </a>
        </div>
      </div>
      <img src={profile.photo} alt={siteConfig.name}
           className="mx-auto size-56 rounded-2xl object-cover md:size-72" />
    </section>
  )
}
```

**What to notice:**
- `{profile.headline}` and `{profile.headlineAccent}` come straight from the data file.
- The accent word is wrapped in a violet `<span className="text-primary">` — that is your brand colour.
- `alt={siteConfig.name}` reuses the name you set in Class 22. **One source of truth.**
- The two "buttons" are just ordinary `<a>` links with a few Tailwind classes for colour and padding — nothing special. In Class 25 you will meet shadcn's ready-made `<Button>` for a tidier version.

The Tailwind classes (`grid`, `gap-10`, `text-4xl`…) are just styling — we study those properly in Class 25. For now, copy them and focus on **how props/data flow in**.

---

## 23.7 A reusable `SectionHeading` (props + composition together)

Every section on the page will want a little heading with a small "eyebrow" label above a bigger title. Rather than repeat that markup everywhere, we make **one small reusable component** that takes props. This is props and composition in action.

We define it **inside** `About.tsx` for now (small helpers can live beside the component that uses them):

```tsx
interface SectionHeadingProps {
  eyebrow: string
  title: string
}

function SectionHeading({ eyebrow, title }: SectionHeadingProps) {
  return (
    <div className="mb-8">
      <p className="text-sm font-medium uppercase tracking-wide text-brand">{eyebrow}</p>
      <h2 className="mt-1 text-3xl font-bold tracking-tight">{title}</h2>
    </div>
  )
}
```

- Two typed props: `eyebrow` and `title`, both `string`.
- We destructure them: `{ eyebrow, title }`.
- Anyone can now write `<SectionHeading eyebrow="About" title="A bit about me" />` and get a consistent heading. Change the component once, and **every** heading updates.

---

## 23.8 Build the `About` section

Now the full **About** section. It uses our `SectionHeading`, maps over `profile.aboutParagraphs` to render the text, and renders a grid of `profile.quickFacts` — each fact drawing its own icon via **`<fact.icon />`**.

Create `src/components/sections/About.tsx`:

```tsx
// src/components/sections/About.tsx
import { profile } from "@/data/profile"

interface SectionHeadingProps {
  eyebrow: string
  title: string
}

function SectionHeading({ eyebrow, title }: SectionHeadingProps) {
  return (
    <div className="mb-8">
      <p className="text-sm font-medium uppercase tracking-wide text-brand">{eyebrow}</p>
      <h2 className="mt-1 text-3xl font-bold tracking-tight">{title}</h2>
    </div>
  )
}

export function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-20">
      <SectionHeading eyebrow="About" title="A bit about me" />

      <div className="grid gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-4 text-muted-foreground">
          {profile.aboutParagraphs.map((paragraph) => (
            <p key={paragraph} className="max-w-prose leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {profile.quickFacts.map((fact) => (
            <div key={fact.label} className="rounded-xl border p-4">
              <fact.icon className="mb-2 size-5 text-brand" />
              <p className="text-sm text-muted-foreground">{fact.label}</p>
              <p className="font-medium">{fact.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

**What to notice:**
- `<fact.icon />` — because we stored the icon *component* in the data, we can render it directly. A `MapPin`, `Briefcase`, etc. appears in each card.
- `.map(...)` turns the array of paragraphs and facts into JSX. We are only using it lightly here; **Class 24 covers lists and `key` properly** — for now, just notice the `key` prop React asks for.
- The whole section is **driven by `profile`**. Add a fifth quick fact to `profile.ts` and a new card appears with no change to `About.tsx`.

---

## 23.9 Wire the sections into `App.tsx`

Finally, replace the placeholder inside `<main>` in `App.tsx` with the real `<Hero />` and `<About />`. Import them at the top and drop them in.

```tsx
// src/App.tsx
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { Hero } from "@/components/sections/Hero"
import { About } from "@/components/sections/About"

export default function App() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <About />
      </main>
      <Footer />
    </div>
  )
}
```

Save everything and check the browser (`npm run dev` if it is not already running).

**Expected result:** a full-width hero with your "Available for work" pill, headline with a violet accent word, a subheadline and two buttons, then an "About" section with three paragraphs and four fact cards each showing an icon. The remaining sections (Skills, Projects, Contact) come in later classes.

---

## Practice Exercises

1. **Make it yours** — Open `src/data/profile.ts` and change `headline`, `headlineAccent`, `subheadline` and the three `aboutParagraphs` to describe you. Save and watch the page update. Notice you never touched `Hero.tsx` or `About.tsx`.

2. **Add a quick fact** — Add a fifth entry to `quickFacts`, e.g. `{ label: "Hobby", value: "Football", icon: ... }`. Import a suitable icon from `lucide-react` (browse names at [lucide.dev/icons](https://lucide.dev/icons)). A new card should appear automatically — proof of the data-driven idea.

3. **Reuse `SectionHeading`** — The `SectionHeading` currently lives inside `About.tsx`. Add a second `<SectionHeading eyebrow="Contact" title="Get in touch" />` above the About grid *temporarily* to prove one component renders twice with different props. Then remove it.

4. **A default prop** — Add an optional `align?: "left" | "center"` prop to `SectionHeading` with a default of `"left"`. When `"center"`, add `"text-center"` to the wrapper's classes. Call it once as `<SectionHeading eyebrow="About" title="A bit about me" align="center" />` and see the difference.

---

## Key Takeaways
- **Props are inputs** passed from parent to child; a child reads them but never changes them.
- Describe props with a named **`interface`** (`SomethingProps`) so TypeScript catches mistakes early.
- **Destructure** props in the signature; give optional props a `?` and a **default value** with `=`.
- **`children`** (type `React.ReactNode`) holds whatever sits between a component's tags — the basis of **composition** (wrapping).
- **Data-driven**: content lives in `src/data`, components just render props. Update one data file, the UI follows.
- You built the real **`Hero`** and **`About`** sections, both reading from `profile` and `siteConfig`.
- Next class: **Class 24 — Lists, Keys & Conditional Rendering**, where we turn arrays of skills and projects into UI with `.map`, proper `key`s, and show/hide content with conditions.
