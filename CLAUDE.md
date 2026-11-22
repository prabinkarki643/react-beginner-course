# Triton College Web Development Courses — Claude Project Instructions

## Project Identity
This is a **teaching/educational project** designed to take complete beginners (BCA, second semester) from zero to building and deploying a modern full-stack web application. The instructor is **Er. Prabin Karki**, a senior full-stack developer teaching at Triton College (Nepal) and a partner college.

This repository holds **two separate courses**, taught in order:

| | Course 1 — React Beginner | Course 2 — Node, Express & MongoDB |
| --- | --- | --- |
| Folder | `lessons/` | `todo-mern-project/lessons/` |
| Classes | 32 (31 core + 1 bonus) | 23 (18 backend + 5 web app) |
| Scope | **Front end only** | **Backend**, plus a React client |
| Index | `README.md`, `SUMMARY.md` | `todo-mern-project/README.md` |
| Project | Developer portfolio + dashboard | Todo API + web app |

**The two courses have different rules.** Before writing or editing anything, work out which course the file belongs to and follow that course's section below. Do not apply Course 1's "no backend code" rule to Course 2, and do not introduce backend concepts into `lessons/`.

---

# Course 1 — React Beginner (`lessons/`)

## Course 1 Identity
Takes complete beginners from zero to a deployed React application.

This course is **front-end focused only** — there is no backend module. Wherever HTTP/API integration is taught, students use public placeholder APIs such as **JSONPlaceholder** (`https://jsonplaceholder.typicode.com`) and **DummyJSON** (`https://dummyjson.com`) so the focus stays on the React side. Students who want the backend are pointed at Course 2.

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
├── CLAUDE.md              # This file — instructions for BOTH courses
├── README.md              # Public-facing overview of both courses
├── SUMMARY.md             # Course 1 curriculum & per-class checklist
├── PRESENTATION_FORMAT.md    # Project defence guide
├── REACT_PROJECT_CHECKLIST.md
├── .gitignore
├── assets/                # Course images, diagrams, screenshots
├── junior-developer-portfolio/   # Course 1 reference app
├── school-portfolio/             # Course 1 reference app
├── todo-mern-project/            # ← COURSE 2 lives entirely in here
└── lessons/               # Course 1 — 32 individual class files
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
14. **No backend code in `lessons/`.** If a topic naturally requires a server (auth, file uploads, etc.), explain it conceptually and use the placeholder APIs instead. Backend material belongs in Course 2 — see its own rules below.

## Voice and Style
- Friendly, encouraging, never condescending.
- Short paragraphs. Bullet points where helpful.
- Tables for comparison or quick reference.
- Code first, words second when a concept is best shown.
- Always invite curiosity ("Try changing this and see what happens.").

## What Course 1 Does NOT Cover
- Backend frameworks (Express, Nest, etc.) — **Course 2** covers these.
- Databases (MongoDB, PostgreSQL, etc.) — **Course 2** covers MongoDB.
- Authentication implementation against a real server — only mocked patterns. **Course 2** builds the real thing.
- Mobile development (React Native).
- Advanced testing (Vitest, Playwright) — briefly mentioned only.

Students who finish Course 1 should be pointed at **Course 2** in `todo-mern-project/`.

---

# Course 2 — Node, Express & MongoDB (`todo-mern-project/`)

## Course 2 Identity
Takes students who have completed Course 1 from zero backend knowledge to a deployed, authenticated REST API with a React client. The project is a multi-user **Todo API**: accounts, JWT login, profile and password management, forgot-password by emailed one-time code, and todo CRUD scoped to an owner.

**23 classes**: Part A is 18 backend classes taught in class; Part B is 5 web-app classes students complete afterwards.

## Course 2 Structure
```
todo-mern-project/
├── README.md                 # Course index + per-class checklist
├── NODE-EXPRESS-COURSE.MD    # Shareable course overview (for coordinators)
├── lessons/                  # 23 class files
│   ├── 01-how-the-web-works.md … 18-deploy-to-render.md     # Part A
│   └── 19-webapp-setup-and-api-client.md … 23-deploy-the-webapp.md   # Part B
├── backend/                  # Built live in class, starting empty at Class 3
└── webapp/                   # Students create this in Class 19
```

## Course 2 Tech Stack
- **Runtime**: Node.js 20.19+ (22 LTS recommended)
- **Language**: TypeScript, compiled to **CommonJS** (`"module": "commonjs"`)
- **Framework**: Express 5
- **Database**: MongoDB Atlas (free M0)
- **ODM**: Mongoose 9 (ships its own types — **never** install `@types/mongoose`)
- **Validation (server)**: express-validator
- **Validation (client)**: Zod — browser only
- **Passwords**: bcrypt, 10 salt rounds
- **Tokens**: jsonwebtoken, Bearer header, stored in `localStorage`
- **Email**: Nodemailer + **Mailtrap Sandbox** (captured inbox, port 587, `MAIL_SECURE=false`)
- **Dev server**: `tsx watch` — **never** `ts-node` or `nodemon` (broken with current TypeScript)
- **API testing**: Postman (students build their own collection), curl
- **Deployment**: Render (API) + Firebase Hosting (web app)

## Rules for Course 2 Content
1. All Course 1 teaching rules still apply: UK English, analogies first, complete runnable code, expected output, `What You Will Learn` / `Practice Exercises` / `Key Takeaways`, no assumed knowledge.
2. **The backend is built lesson by lesson.** `backend/` starts empty; Class 3 creates it from `npm init`. Never write the whole backend at once, and never describe `backend/` as a provided answer key.
3. **Every code block's first line is a path comment** — `// backend/src/controllers/todoController.ts` — so lesson and repository stay greppable against each other.
4. **One error envelope, everywhere**: success is `{ data }`, lists are `{ data, meta }`, failures are `{ message, errors?: [{ field, message }] }`. `errors` appears only on validation failures.
5. **`import "dotenv/config"` must be the first import in `index.ts`.** Imports run before the file body, so a later `dotenv.config()` leaves `process.env` empty for every module above it — silently signing JWTs with a fallback secret. This trap is taught explicitly in Class 4.
6. **`owner` always comes from the token, never the request body.** Never pass `req.body` to `create`/`findByIdAndUpdate` — name the fields (mass assignment).
7. **Ownership is checked in the controller, after the record is fetched, before any write.** Compare with `.toString()`. 403 for somebody else's record, 404 for one that does not exist.
8. Security answers must stay **enumeration-safe**: identical 401 for both login failures, identical 200 for forgot-password whether or not the account exists, one generic 400 for every reset failure.
9. **401 vs 403** is load-bearing: the web app logs out on 401 and must not on 403.
10. Postman collections and `.http` files are **not committed** — Class 8 teaches students to build their own.
11. Each backend class ends with a **"When things go wrong"** table (symptom → cause → fix), and backend classes carry an endpoint summary and status-code table where relevant.
12. Part B classes **cross-link back** to Course 1 (`../lessons/27-forms-field-rhf-zod.md`, `28-react-router-v6.md`, `29-useeffect-axios-react-query.md`, `30-mutations-loading-error-empty.md`) rather than re-teaching React.
13. Verify deployment claims against current provider docs before writing them. Render currently: free services **spin down after 15 minutes**, take **~1 minute** to wake, 750 instance hours/month, and `PORT` defaults to **10000**.
14. Be honest about limitations rather than hiding them — `localStorage` tokens, no revocation, no rate limiting, hard deletes, alphabetical priority sort. The course collects these deliberately for the students' defence slide.

---

## Reference Course
A closely related, more advanced MERN course exists at `../react-node-course/` and may be consulted for tone, depth and code style. Treat its code as a **starting point, not gospel** — it contains the `dotenv` ordering bug described in rule 5 above, uses the broken `ts-node` + `nodemon` pairing, and has two different error envelopes. Course 2 deliberately corrects all three.
