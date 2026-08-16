# React Beginner Course — Claude Project Instructions

## Project Identity
This is a **teaching/educational project** designed to take complete beginners (BCA, second semester) from zero to building a modern React application. The instructor is **Er. Prabin Karki**, a senior full-stack developer teaching at Triton College (Nepal) and a partner college.

This course is **front-end focused only** — there is no backend module. Wherever HTTP/API integration is taught, students use public placeholder APIs such as **JSONPlaceholder** (`https://jsonplaceholder.typicode.com`) and **DummyJSON** (`https://dummyjson.com`) so the focus stays on the React side.

## Project Purpose
Teach BCA second-semester students to build modern, production-style React applications, progressing from HTML/CSS/JS fundamentals to a complete React app using Vite, TypeScript, Tailwind CSS, shadcn/ui, React Hook Form, Zod, React Query and React Router. From Class 21 the whole class builds **one project** — a data-driven **developer portfolio + dashboard** — learning each React concept inline as the portfolio needs it, then deploying it to Firebase Hosting. Dark/light theming is added early (Class 22) via shadcn's built-in recipe. The course is **32 classes** long (31 core classes + 1 optional bonus on hooks/context; reduced and restructured from an earlier 51-class version, whose detailed form lives on the `detail-lessons` branch).

## Tech Stack
- **Markup**: HTML5
- **Styling**: CSS3 → Tailwind CSS
- **Language (foundation)**: JavaScript (ES6+)
- **Language (React phase)**: TypeScript
- **Build Tool**: Vite
- **Framework**: React 19 (whole toolchain scaffolded in one step via `npx shadcn@latest init -t vite`)
- **UI Components**: shadcn/ui (Base UI registry — provides a `field` component, **not** the old `form` primitive)
- **Forms**: React Hook Form (wired to shadcn `<Field>` via `<Controller>`)
- **Validation**: Zod
- **HTTP Client**: Axios
- **Server State**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Toasts**: Sonner (the `sonner` npm package)
- **Package Manager**: npm
- **Version Control**: Git + GitHub
- **Deployment**: Firebase Hosting
- **Placeholder APIs**: JSONPlaceholder, DummyJSON

## Project Structure
```
react-beginner-course/
├── CLAUDE.md              # This file — project instructions
├── README.md              # Public-facing course overview
├── SUMMARY.md             # Detailed curriculum & per-class checklist
├── .gitignore
├── assets/                # Course images, diagrams, screenshots
└── lessons/               # 33 individual class files
    ├── 01-prerequisites-and-setup.md
    ├── 02-html-introduction.md
    ├── 03-html-text-links-images.md
    ├── 04-html-tables-and-forms.md
    ├── 05-html-forms-input-types.md
    ├── 06-html-semantic-and-accessibility.md
    ├── 07-html-practice-portfolio-page.md
    ├── 08-css-introduction-and-selectors.md
    ├── 09-css-box-model-colours-backgrounds.md
    ├── 10-css-typography-and-units.md
    ├── 11-css-layout-and-flexbox.md
    ├── 12-css-grid-and-responsive.md
    ├── 13-css-practice-style-portfolio.md
    ├── 14-js-basics-variables-operators-conditionals.md
    ├── 15-js-loops-and-functions.md
    ├── 16-js-arrays-and-objects.md
    ├── 17-js-dom-and-events.md
    ├── 18-js-modern-modules-async-fetch.md
    ├── 19-tooling-node-npm-git-github.md
    ├── 20-typescript-basics.md
    ├── 21-react-and-shadcn-setup.md
    ├── 22-jsx-and-first-components.md
    ├── 23-props-composition-data-folder.md
    ├── 24-lists-keys-conditional.md
    ├── 25-tailwind-and-shadcn-components.md
    ├── 26-usestate-events-lifting-state.md
    ├── 27-forms-field-rhf-zod.md
    ├── 28-react-router-v6.md
    ├── 29-useeffect-axios-react-query.md
    ├── 30-mutations-loading-error-empty.md
    ├── 31-deploy-github-firebase.md
    └── 32-bonus-hooks-context-providers.md   # optional
```

## Schedule
- **Total classes**: 32 (31 core + 1 optional bonus)
- **Frequency**: 3 classes per week
- **Total duration**: ~11 weeks
- **Class length**: 60 minutes (each lesson file is sized for exactly one class)

## Teaching Guidelines
- **Audience**: BCA second-semester students. Assume basic computer literacy but **no prior coding experience**.
- **Language**: UK English. Clear, simple sentences. Avoid jargon unless explained immediately with an analogy.
- **Approach**: Theory first (with analogies) → hands-on code example → step-by-step walkthrough → practice exercises.
- **Pace**: Each class builds on the previous — never skip fundamentals. Re-establish prerequisites where helpful.
- **Code examples**: Every concept must include a complete, runnable code snippet. Show expected output where possible.
- **Exercises**: Each class ends with **Practice Exercises** that a student can do in 15–30 minutes.

## Rules for Content Creation
1. Keep explanations simple and beginner-friendly — students are seeing this for the first time.
2. Use real-world analogies (HTML = skeleton, CSS = clothes, JS = behaviour; React component = LEGO brick, etc.).
3. Every code block must be complete and runnable as-is.
4. Include expected output or behaviour for each example.
5. Each class should fit in 30–60 minutes of teaching.
6. Begin every class with **What You Will Learn** (3–6 bullets).
7. End every class with **Practice Exercises** (2–4 tasks) and a **Key Takeaways** section.
8. Use **UK English** spelling (colour, organise, behaviour, optimise, customise, etc.).
9. Make **no assumptions** about prior knowledge — explain everything when it first appears.
10. Build incrementally — each class adds to previous knowledge.
11. Prefer TypeScript for all React lessons. Use `.tsx` (not `.jsx`).
12. Scaffold React projects in one step with the **shadcn CLI**: `npx shadcn@latest init -t vite` (a.k.a. `--template vite`) — this sets up Vite + React + TS + Tailwind + shadcn together. For forms, the current shadcn (Base UI registry) ships a **`field`** component wired via RHF's `<Controller>` — there is **no** `@/components/ui/form` primitive; never teach it.
13. For API examples, always use **JSONPlaceholder** or **DummyJSON** — never invent fake URLs.
14. No backend code. If a topic naturally requires a server (auth, file uploads, etc.), explain it conceptually and use the placeholder APIs instead.

## Voice and Style
- Friendly, encouraging, never condescending.
- Short paragraphs. Bullet points where helpful.
- Tables for comparison or quick reference.
- Code first, words second when a concept is best shown.
- Always invite curiosity ("Try changing this and see what happens.").

## What This Course Does NOT Cover
- Backend frameworks (Express, Nest, etc.) — out of scope.
- Databases (MongoDB, PostgreSQL, etc.) — out of scope.
- Authentication implementation against a real server — only mocked patterns.
- Mobile development (React Native).
- Advanced testing (Vitest, Playwright) — briefly mentioned only.

Students who want a full-stack continuation should be pointed to the **MERN course** at `/triton-college/react-node-course/`.

## Reference Course
A closely related MERN course exists at `../react-node-course/` and may be consulted for tone, depth, and code style. This new course is **beginner-only and frontend-only**, so do not copy backend material from there.
