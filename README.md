# React Beginner Course — HTML, CSS, JavaScript & React

A complete **32-class** beginner course (31 core classes + 1 optional bonus) taking BCA second-semester students from zero web development knowledge to building and deploying a modern React application.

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
├── README.md                  # This file — public-facing overview
├── SUMMARY.md                 # Detailed curriculum + per-class checklists
├── CLAUDE.md                  # Project instructions for Claude Code
├── .gitignore
├── assets/                    # Images and diagrams
└── lessons/                   # 32 class files (Markdown)
    ├── 01-prerequisites-and-setup.md
    ├── 02-html-introduction.md
    ├── ... (29 more) ...
    ├── 31-deploy-github-firebase.md
    └── 32-bonus-hooks-context-providers.md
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

## Related Courses

- **Full-Stack / MERN continuation**: `../react-node-course/` — for students who want to learn the backend (Express + MongoDB + Mongoose), JWT authentication, file uploads, and payment integration after completing this course.

## Licence

Course content © Er. Prabin Karki. Free to use for educational purposes with attribution.
