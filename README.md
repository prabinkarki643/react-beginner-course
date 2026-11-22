# Web Development Courses — React, then Node & MongoDB

Two complete beginner courses, taught in order, taking BCA second-semester students from zero to a deployed **full-stack** application.

| | Course | Classes | You build |
| --- | --- | --- | --- |
| **1** | [React Beginner](#course-1--react-beginner) — HTML, CSS, JavaScript, TypeScript, React | **32** | A data-driven developer portfolio + dashboard |
| **2** | [Node, Express & MongoDB](todo-mern-project/README.md) — the backend half | **23** | A multi-user Todo API with authentication, plus its React client |

Start with Course 1. Course 2 assumes you have finished it.

---

## Course 1 — React Beginner

A **32-class** course (31 core classes + 1 optional bonus) taking students from zero web development knowledge to building and deploying a modern React application.

## Instructor

**Er. Prabin Karki**
Bachelor in Computer Science and Engineering
[prabin-karki.com.np](https://prabin-karki.com.np) · prabinkarki643@gmail.com

## Who This Course Is For

- **BCA Semester 2 students** (or equivalent level)
- Complete beginners to web development
- Students who can use a computer, browse the web, and install software, but have **never written code before**

## What You Will Learn

By the end of this course, every student will be able to:

1. Write semantic HTML5 and modern, responsive CSS3 (Flexbox + Grid)
2. Write JavaScript including ES6+ features, the DOM, events, and async code
3. Use Node, npm, Git and GitHub for tooling and version control
4. Write **TypeScript** and build a modern React app scaffolded with the **shadcn CLI** (Vite + React + TS + Tailwind)
5. Style it beautifully with **Tailwind CSS** and **shadcn/ui**, including a dark mode
6. Manage state with **hooks**, **custom hooks** and the **Context API**
7. Build validated forms with **React Hook Form + Zod**
8. Navigate multiple pages with **React Router v6**
9. Fetch and mutate data with **Axios + React Query (TanStack Query)**
10. Deploy the finished app live on **Firebase Hosting**

## The Project — a Developer Portfolio + Dashboard

From Class 21 the whole class builds **one project**, section by section, learning each React concept exactly when the portfolio needs it. The result is a polished, **data-driven developer portfolio** (Hero, About, Skills, Projects, Contact) plus a small **dashboard** that fetches live data from the **DummyJSON** public API. All content lives in a `src/data/` folder so students customise the site by editing data, not markup. The finished app is pushed to GitHub and deployed live to **Firebase Hosting**.

## 📦 Reference Projects (runnable code)

This repo contains **two complete, working example apps** — both built with the exact stack taught in the course (Vite + React + TypeScript + Tailwind CSS + shadcn/ui). Read the code, run them, and use them as a template for your own project. Everything is data-driven: to change the content, you edit files in `src/data/`.

### 1. `junior-developer-portfolio/` — the project we built in class

The data-driven developer portfolio we built together, section by section: Hero, About, Skills, Projects and Contact, with **dark/light theming**, a **validated contact form** (React Hook Form + Zod) and a **products dashboard** (Axios + React Query). This is the one to study first — every part maps to a lesson.

![Junior Developer Portfolio](assets/junior-dev-portfolio.png)

### 2. `school-portfolio/` — an extra multi-page example

A modern, **multi-page school website** built with the *same patterns* you already know — **React Router** pages, a `src/data/` content folder, an **RHF + Zod contact form** that opens Gmail, an **embedded Google Map**, and dark mode. It shows how the same skills apply to a completely different kind of website.

![School Portfolio](assets/school-portfolio.png)

### ▶️ How to run a reference project locally

Both projects need **Node.js 20.19+ (or 22 LTS)** — check with `node -v`. From the repo root:

```bash
# 1. Move into the project you want to run
cd junior-developer-portfolio      # or:  cd school-portfolio

# 2. Install the dependencies (first time only)
npm install

# 3. Start the development server
npm run dev
```

Open the URL it prints — usually **http://localhost:5173** — in your browser. Save any file and the page updates instantly (hot reload).

To create a production build and preview it:

```bash
npm run build     # outputs the site to the dist/ folder
npm run preview   # serves the built site locally to check it
```

> **Tip:** if `npm run dev` complains about your Node version, install a newer one. With **nvm**: `nvm install 22 && nvm use 22`.

## ✅ React Project Essentials (cheat sheet)

Building your own React project? Follow **[REACT_PROJECT_CHECKLIST.md](REACT_PROJECT_CHECKLIST.md)** — a one-page recipe of the tools and habits from the course (shadcn Vite setup, Tailwind, shadcn/ui components, React Hook Form + Zod, React Router, Axios + React Query, and free deployment), each linked to the lesson that teaches it.

## 🎓 Project Presentation (Defence)

Preparing to present your project? Read **[PRESENTATION_FORMAT.md](PRESENTATION_FORMAT.md)** — a slide-by-slide guide to the 10-slide defence format, with examples for each slide, ready-made diagrams, a live-demo checklist and the questions examiners commonly ask.

## Course Structure

| Phase | Classes | Topic | Weeks |
|-------|---------|-------|-------|
| 0 — Setup | 1 | Prerequisites & environment | Day 1 |
| 1 — HTML | 2–7 | HTML fundamentals + portfolio page | ~2 |
| 2 — CSS | 8–13 | CSS fundamentals + Flexbox + Grid + responsive | ~2 |
| 3 — JavaScript | 14–18 | JS fundamentals + DOM + async | ~2 |
| 4 — Tooling & TypeScript | 19–20 | Node, npm, Git, GitHub + TypeScript | ~1 |
| 5 — React & the Portfolio | 21–32 | React, theming, forms, routing, data, deploy (+ optional bonus) | ~4 |
| **Total** | **32 classes** | | **~11 weeks** |

**Schedule**: 3 classes per week, 60 minutes per class. Each lesson file is sized for exactly **one** class.

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Markup** | HTML5 |
| **Styling** | CSS3, Tailwind CSS |
| **Language** | JavaScript (ES6+) → TypeScript |
| **Build Tool** | Vite |
| **Framework** | React 19 (scaffolded via `npx shadcn@latest init -t vite`) |
| **UI** | shadcn/ui |
| **Forms** | React Hook Form + Zod |
| **Data** | Axios + TanStack Query |
| **Routing** | React Router v6 |
| **Toasts** | Sonner |
| **Version Control** | Git + GitHub (via `gh` CLI) |
| **Deployment** | Firebase Hosting |
| **APIs (teaching)** | JSONPlaceholder, DummyJSON |

## Prerequisites — Before Class 1

Every student must arrive at Class 1 with:

### Software installed
- [ ] **Node.js LTS** (latest LTS) — [nodejs.org](https://nodejs.org)
- [ ] **VS Code** — [code.visualstudio.com](https://code.visualstudio.com)
- [ ] **Git** — [git-scm.com](https://git-scm.com) (Windows: installer also gives you **Git Bash** — use that for all terminal commands)
- [ ] **GitHub CLI (`gh`)** — [cli.github.com](https://cli.github.com) (`brew install gh` on macOS, `winget install GitHub.cli` on Windows)
- [ ] A modern browser — Chrome, Edge, or Firefox

### Accounts created
- [ ] **GitHub** — [github.com](https://github.com), then run `gh auth login` once in the terminal
- [ ] **Firebase / Google** — [console.firebase.google.com](https://console.firebase.google.com) (sign in with your Google account)

### VS Code extensions
- [ ] **ES7+ React/Redux/React-Native snippets** (`dsznajder.es7-react-js-snippets`)
- [ ] **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`)
- [ ] **Prettier — Code formatter** (`esbenp.prettier-vscode`)
- [ ] **ESLint** (`dbaeumer.vscode-eslint`)
- [ ] **Auto Rename Tag** (`formulahendry.auto-rename-tag`)
- [ ] **Path Intellisense** (`christian-kohler.path-intellisense`)
- [ ] **Live Server** (`ritwickdey.LiveServer`) — for HTML/CSS classes
- [ ] **GitLens** (`eamodio.gitlens`)
- [ ] **Material Icon Theme** (`PKief.material-icon-theme`) — optional but recommended

Full step-by-step setup instructions are in [Class 1](lessons/01-prerequisites-and-setup.md).

## Repository Structure

```
react-beginner-course/
├── README.md                     # This file — overview of both courses
├── CLAUDE.md                     # Project instructions for Claude Code
├── .gitignore
├── assets/                       # Images, diagrams and screenshots
│
├── ── Course 1 — React ──────────────────────────────────
├── SUMMARY.md                    # Curriculum + per-class checklists
├── PRESENTATION_FORMAT.md        # Guide for the project defence
├── REACT_PROJECT_CHECKLIST.md    # One-page recipe for any React + TS project
├── lessons/                      # 32 class files (Markdown)
│   ├── 01-prerequisites-and-setup.md
│   ├── ... (30 more) ...
│   └── 32-bonus-hooks-context-providers.md
├── junior-developer-portfolio/   # Reference project #1 (the course project)
├── school-portfolio/             # Reference project #2 (multi-page school site)
│
└── ── Course 2 — Node, Express & MongoDB ────────────────
    └── todo-mern-project/
        ├── README.md             # Course index + per-class checklists
        ├── NODE-EXPRESS-COURSE.MD    # Shareable course overview
        ├── lessons/              # 23 class files
        │   ├── 01-how-the-web-works.md
        │   ├── ... (21 more) ...
        │   └── 23-deploy-the-webapp.md
        ├── backend/              # Built live in class, from Class 3
        └── webapp/               # Students create this in Class 19
```

## How To Use This Course

### Students
1. Complete the **Prerequisites** above (install all software, create accounts).
2. Read [Class 1](lessons/01-prerequisites-and-setup.md) on Day 1 to verify your setup.
3. Read one lesson per class. Type out every code example yourself — do not copy-paste.
4. Complete the **Practice Exercises** at the end of each class.
5. Ask questions early and often. There is no such thing as a silly question.

### Instructors
1. Read [SUMMARY.md](SUMMARY.md) for the full curriculum, checklists and timing.
2. Read [CLAUDE.md](CLAUDE.md) for the project's tone, style and rules.
3. Each lesson file in `lessons/` is the **single source of truth** for that class — teach from it directly.
4. Use the **Practice Exercises** at the end of each lesson as in-class or homework tasks.

---

## Course 2 — Node, Express & MongoDB (Todo MERN)

**→ [todo-mern-project/README.md](todo-mern-project/README.md)**

Once Course 1 is finished, students can build a front end but have never owned any data — everything they fetch comes from JSONPlaceholder or DummyJSON. Course 2 is the other half.

A **23-class** course building a real, multi-user **Todo API** in Express + TypeScript with MongoDB Atlas:

- Accounts: register, log in with **JWT**, view and edit your profile, change your password
- **Forgot password** by emailed six-digit code — single use, time limited, attempt limited
- **Todo CRUD** where every todo has an owner, so one user can never see or touch another's
- Filtering, case-insensitive search, sorting and pagination
- Tested with **Postman**, deployed to **Render** with a production Atlas database

Then five more classes connect a React front end to it — auth screens, the full account journey, todo CRUD with React Query, and a Firebase deployment pointed at the live API.

| Part | Classes | Topic |
| --- | --- | --- |
| A | 1–18 | The backend, built together in class |
| B | 19–23 | The web app, for students to complete afterwards |

**Schedule**: 3 classes per week, 60 minutes per class — roughly 8 weeks.

New accounts needed (all free, no card): **MongoDB Atlas**, **Mailtrap**, **Render**.

## Related Courses

- **Advanced MERN**: `../react-node-course/` — for students who want to go further after Course 2: file uploads with Multer, payment integration, booking systems, Mongo aggregation and larger final-year projects.

## Licence

Course content © Er. Prabin Karki. Free to use for educational purposes with attribution.
