# React Beginner Course — Detailed Curriculum & Per-Class Checklist

A practical, per-class checklist for the **32-class React Beginner Course** (31 core classes + 1 optional bonus). Each entry maps to exactly one lesson file in `lessons/` and exactly **one 60-minute class**.

**Schedule**: 3 classes per week → ~11 weeks.

The course is **front-end only**. Where data fetching is taught, students use public placeholder APIs — **JSONPlaceholder** (`https://jsonplaceholder.typicode.com`) and **DummyJSON** (`https://dummyjson.com`) — so the focus stays on React.

From Class 21 the whole class builds **one project**: a data-driven **developer portfolio** with a small **dashboard**, deployed to **Firebase Hosting**. React concepts are taught *inline*, at the moment each portfolio section needs them.

---

## Phase 0 — Setup (1 class)

### Class 1 · Prerequisites & Environment Setup → `01-prerequisites-and-setup.md`
- [ ] Install Node.js LTS, VS Code, Git (+ Git Bash on Windows)
- [ ] Configure Git; install the GitHub CLI (`gh`) and run `gh auth login`
- [ ] Create GitHub + Firebase/Google accounts (Firebase used in Class 31)
- [ ] Install the recommended VS Code extensions; DevTools tour
- **Exercise**: Build a "Hello, world" HTML file and open it with Live Server

---

## Phase 1 — HTML (6 classes)

### Class 2 · HTML Introduction & Document Structure → `02-html-introduction.md`
### Class 3 · HTML Text, Links, Images, Lists → `03-html-text-links-images.md`
### Class 4 · HTML Tables & Forms — Part 1 → `04-html-tables-and-forms.md`
### Class 5 · HTML Forms — Part 2 (Input Types & Attributes) → `05-html-forms-input-types.md`
### Class 6 · Semantic HTML & Accessibility Basics → `06-html-semantic-and-accessibility.md`
### Class 7 · HTML Practice — Build a Portfolio Page → `07-html-practice-portfolio-page.md`

---

## Phase 2 — CSS (6 classes)

### Class 8 · CSS Introduction, Syntax & Selectors → `08-css-introduction-and-selectors.md`
### Class 9 · Box Model, Colours, Backgrounds, Borders → `09-css-box-model-colours-backgrounds.md`
### Class 10 · Typography & Units → `10-css-typography-and-units.md`

### Class 11 · CSS Layout — Display, Position & Flexbox → `11-css-layout-and-flexbox.md`
- [ ] `display`: block, inline, inline-block, none
- [ ] `position`: static, relative, absolute, fixed, sticky; `overflow`, `z-index`
- [ ] Flexbox: container + item properties; navbar, centring, wrapping card row
- **Exercise**: Build a responsive navbar and a 3-card row with Flexbox

### Class 12 · CSS Grid & Responsive Design → `12-css-grid-and-responsive.md`
- [ ] Grid vs Flexbox; `grid-template-columns/rows`, `gap`, `fr`, `repeat()`, `minmax()`, `auto-fit`
- [ ] Mobile-first; breakpoints (640/768/1024/1280); `@media`; `clamp()`; hide/show
- **Exercise**: Build a responsive gallery with Grid + media queries

### Class 13 · CSS Practice — Style the Portfolio Page → `13-css-practice-style-portfolio.md`
- [ ] Apply Classes 8–12 to the HTML portfolio from Class 7
- [ ] Colour palette + type scale via CSS variables; Flexbox nav; Grid projects; polish
- **Exercise**: Deliver a finished, responsive portfolio page

---

## Phase 3 — JavaScript (5 classes)

### Class 14 · JS Basics — Variables, Types, Operators & Conditionals → `14-js-basics-variables-operators-conditionals.md`
- [ ] What JS is; `<script defer>`; `console.log`; `let`/`const` (avoid `var`); primitives + `typeof`
- [ ] Operators; `==` vs `===`; `if`/`else`/`switch`; truthy/falsy
- **Exercise**: A grade calculator (percentage → letter)

### Class 15 · JS — Loops & Functions → `15-js-loops-and-functions.md`
- [ ] `for`/`while`/`do…while`, `for…of`/`for…in`, `break`/`continue`
- [ ] Declarations vs expressions, arrow functions, params/defaults/rest, scope & closures
- **Exercise**: Reusable helpers; a multiplication-table generator

### Class 16 · JS — Arrays & Objects → `16-js-arrays-and-objects.md`
- [ ] Array methods: mutating vs `map`/`filter`/`find`/`reduce`; chaining
- [ ] Objects, destructuring, spread/rest, value vs reference (the React-critical skills)
- **Exercise**: Compute totals/averages and a top-3 ranking

### Class 17 · JS — DOM & Events → `17-js-dom-and-events.md`
- [ ] `querySelector`, `textContent`/`innerHTML`, create/append/remove, `classList`
- [ ] `addEventListener`, the event object, `preventDefault`, delegation
- **Exercise**: An interactive to-do list (add, toggle, delete)

### Class 18 · Modern JS — Modules, Async & Fetch → `18-js-modern-modules-async-fetch.md`
- [ ] Template literals, `?.`, `??`, `import`/`export`, `type="module"`
- [ ] Promises, `async`/`await`, the Fetch API, JSON, HTTP errors
- **Exercise**: Fetch and render posts from JSONPlaceholder

---

## Phase 4 — Tooling & TypeScript (2 classes)

### Class 19 · Tooling — Node, npm, Git & GitHub → `19-tooling-node-npm-git-github.md`
- [ ] Node vs browser; `npm init`; `package.json`; deps vs devDeps; semver; `npm run`/`npx`; `.gitignore`
- [ ] Version control: `git init/add/commit`, branches & merges, push to GitHub, the `gh` CLI
- **Exercise**: Publish a small project to a public GitHub repo

### Class 20 · TypeScript Basics → `20-typescript-basics.md`
- [ ] Compile-time vs runtime; annotations; arrays/tuples; `interface` vs `type`; unions
- [ ] Optional/`readonly`; narrowing; function types; gentle generics; `Partial`/`Pick`/`Omit`/`Record`
- **Exercise**: Convert a JS function and object to typed TS

---

## Phase 5 — React & the Portfolio (12 classes: 11 core + 1 optional bonus)

> From here we build **one project** (`my-portfolio`) and deploy it. Each class adds a real piece.

### Class 21 · React + shadcn Project Setup → `21-react-and-shadcn-setup.md`
- [ ] What React/Vite/HMR are (component thinking)
- [ ] Scaffold in one step: `npx shadcn@latest init -t vite` (Vite + React + TS + Tailwind + shadcn)
- [ ] Project tour; the `@/` alias; add the first component (`button`); the `src/data/` idea
- **Exercise**: Scaffold `my-portfolio`, run it, render a violet greeting + `<Button>`

### Class 22 · JSX, Components & Dark/Light Theming → `22-jsx-and-first-components.md`
- [ ] JSX rules: `{expr}`, `className`, self-closing, fragments, capitalised components
- [ ] Build `types`, `data/site.ts`, `data/navigation.ts`, `Navbar`, `Footer`, the App shell
- [ ] Add dark/light mode with shadcn's theming recipe (`ThemeProvider` + `ModeToggle`)
- **Exercise**: Add a new nav item; try the theme toggle; build a small component

### Class 23 · Props, Composition & the Data Folder → `23-props-composition-data-folder.md`
- [ ] Typed props, default values, the `children` prop, composition, a `SectionHeading`
- [ ] Build `data/profile.ts`, `Hero`, `About` — all driven by the data folder
- **Exercise**: Edit your data; add a quick fact

### Class 24 · Lists, Keys & Conditional Rendering → `24-lists-keys-conditional.md`
- [ ] `.map()`, the `key` prop, `&&`/ternary/early-return, empty states
- [ ] Build `data/skills.ts`, `data/projects.ts`, `Skills`, `Projects` (with a "Featured" badge)
- **Exercise**: Add a project; show an empty-state message

### Class 25 · Styling with Tailwind & shadcn Components → `25-tailwind-and-shadcn-components.md`
- [ ] Tailwind utilities, responsive prefixes, state variants, the `cn()` helper
- [ ] Add shadcn `card badge separator`; restyle Skills/Projects/Hero with the violet theme
- **Exercise**: Rebuild a section using shadcn `<Card>` + `<Badge>`

### Class 26 · useState, Events & Lifting State → `26-usestate-events-lifting-state.md`
- [ ] `useState<T>`, event handlers, immutable + functional updates; lifting state up
- [ ] Add a mobile menu to the Navbar; a tag filter to Projects
- **Exercise**: Add a "clear filter" button; a counter component

### Class 27 · Forms with shadcn Field, React Hook Form & Zod → `27-forms-field-rhf-zod.md`
- [ ] A quick look at controlled inputs, then the go-to stack for **every** form
- [ ] `useForm`, `handleSubmit`, `formState`; Zod schema + `z.infer` + `zodResolver`
- [ ] shadcn `field` primitive + `<Controller>` (never `<Form>`); Sonner toasts; build the Contact form
- **Exercise**: Add and validate a new field with Zod

### Class 28 · React Router v6 → `28-react-router-v6.md`
- [ ] `BrowserRouter`, `Routes`, `Route`, `Link`/`NavLink`, `useParams`, layout, 404
- [ ] Split into `PortfolioPage` (`/`), `DashboardPage` (`/dashboard`), `NotFound` (`*`)
- **Exercise**: Add another route and link to it

### Class 29 · useEffect, Axios & React Query → `29-useeffect-axios-react-query.md`
- [ ] `useEffect` + cleanup, then *why* React Query; Axios instance; `useQuery`
- [ ] The `/dashboard` fetches products from DummyJSON into cards
- **Exercise**: Fetch a different DummyJSON resource

### Class 30 · Mutations & Loading/Error/Empty States → `30-mutations-loading-error-empty.md`
- [ ] `useMutation` + `invalidateQueries`; the five UI states; skeletons, retry, empty, toasts
- [ ] Add + delete products (mocked by DummyJSON); polish the dashboard
- **Exercise**: Add a "refresh" button; polish the empty state

### Class 31 · Deploy — Build, GitHub & Firebase Hosting → `31-deploy-github-firebase.md`
- [ ] `npm run build` + preview; push with `gh repo create`
- [ ] `firebase init hosting` (public `dist`, SPA = Yes) → `firebase deploy` → live `.web.app`
- [ ] Environment-variable note; what's next in your journey
- **Exercise**: Submit the live `.web.app` URL and the GitHub repo

### Class 32 · Bonus (optional) · Under the Hood — Custom Hooks, Context & Providers → `32-bonus-hooks-context-providers.md`
- [ ] Custom hooks (`useLocalStorage`, `useToggle`) and the rules of hooks
- [ ] The prop-drilling problem; `createContext` / `useContext`; the provider pattern
- [ ] Read shadcn's `ThemeProvider` line by line — how the Class 22 theme recipe actually works
- **Exercise**: Build a `useCounter` hook; add a second context (optional / self-study)

---

## Quick Reference — Tech Stack Per Class

| Class | Key technology |
|------:|----------------|
| 1 | Node.js, VS Code, Git (+ Git Bash), GitHub CLI (`gh`), GitHub & Firebase accounts |
| 2–7 | HTML5 |
| 8–13 | CSS3, Flexbox, Grid, media queries |
| 14–18 | JavaScript ES6+, DOM, Fetch |
| 19 | Node.js + npm + Git + GitHub |
| 20 | TypeScript |
| 21 | React 19 + Vite + TS + Tailwind + shadcn (via `shadcn init -t vite`) |
| 22 | React: JSX, components + shadcn dark/light theming |
| 23–24 | React: props, data folder, lists & keys |
| 25 | Tailwind CSS + shadcn/ui |
| 26 | useState, events & lifting state |
| 27 | React Hook Form + Zod + shadcn Field |
| 28 | React Router v6 |
| 29–30 | Axios + TanStack Query + Sonner + DummyJSON |
| 31 | Firebase Hosting deployment |
| 32 | Bonus (optional): custom hooks, Context, providers |

---

## Estimated Timeline (3 classes / week)

| Phase | Classes | Weeks |
|-------|---------|-------|
| 0 — Setup | 1 | < 1 |
| 1 — HTML | 6 | 2 |
| 2 — CSS | 6 | 2 |
| 3 — JavaScript | 5 | ~2 |
| 4 — Tooling & TypeScript | 2 | < 1 |
| 5 — React & the Portfolio | 12 (11 + 1 bonus) | ~4 |
| **Total** | **32 classes** | **~11 weeks** |
