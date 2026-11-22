# Node, Express & MongoDB Backend Course — the Todo MERN Project

## Course Overview

This **23-class backend course** takes BCA Semester 2 students who have completed the React Beginner Course from zero backend knowledge to building, testing and deploying a real, multi-user REST API.

Students build one project throughout: a **Todo API** in Node.js and Express with TypeScript, backed by MongoDB Atlas. It is not a toy. It has genuine user accounts with hashed passwords, JWT authentication, profile and password management, a forgot-password flow that sends a real one-time code by email, and todo data that is **scoped to its owner** — so one user can never read or modify another user's records. The API is tested with Postman throughout and deployed live to **Render** with a production Atlas database.

The first **18 classes** build the backend together in class, starting from an empty folder. The final **5 classes** connect a React front end to the finished API — auth screens, the complete account journey, todo CRUD with React Query, and a Firebase Hosting deployment pointed at the live Render URL — giving every student a complete, deployed **full-stack application** to demonstrate and defend.

The course is deliberately **honest about its limitations**. Students finish able to name what their system does not do — no token revocation, no rate limiting, tokens in `localStorage`, hard deletes — and to explain what they would do instead. Knowing the gaps is treated as part of understanding the system.

**Level**: Beginner to backend development. Requires the React Beginner Course (HTML, CSS, JavaScript, TypeScript, React).
**Project**: A **multi-user Todo API** with full authentication and owner-scoped data, plus a React client, both deployed.
**Schedule**: 3 classes per week, 1 hour per class (~8 weeks).

---

## Instructor

| | |
|---|---|
| **Name** | Er. Prabin Karki |
| **Education** | Bachelor in Computer Science and Engineering |
| **Email** | prabinkarki643@gmail.com |
| **Portfolio** | [prabin-karki.com.np](https://prabin-karki.com.np) |

---

## Prerequisite

Students must have completed the **React Beginner Course** (32 classes) in the same repository. That course covers HTML, CSS, JavaScript, TypeScript, React, Tailwind, shadcn/ui, React Hook Form + Zod, React Router, Axios and React Query.

This course assumes all of it. Part B (Classes 19–23) builds a React front end and cross-references the React course lessons rather than re-teaching them.

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Runtime** | Node.js 20.19+ (22 LTS recommended) | Runs JavaScript outside the browser |
| **Language** | TypeScript | Type safety on the server |
| **Framework** | Express 5 | Routing, middleware, request handling |
| **Database** | MongoDB Atlas (free M0) | Cloud document database |
| **ODM** | Mongoose 9 | Schemas, models, validation, queries |
| **Dev server** | tsx | Runs TypeScript directly, restarts on save |
| **Validation (server)** | express-validator | Rejects bad requests before they reach a controller |
| **Validation (client)** | Zod | Instant form feedback in the browser |
| **Passwords** | bcrypt | One-way password hashing with salts |
| **Authentication** | jsonwebtoken (JWT) | Stateless login tokens |
| **Email** | Nodemailer + Mailtrap Sandbox | Sends password-reset codes to a captured inbox |
| **API testing** | Postman, curl | Exercising every endpoint, including failures |
| **Version control** | Git + GitHub (`gh` CLI) | Source control and deployment trigger |
| **Backend hosting** | Render (free tier) | Runs the API with a public HTTPS URL |
| **Front-end hosting** | Firebase Hosting | Serves the React app (`.web.app` URL) |
| **Front end (Part B)** | React 19, Vite, Tailwind, shadcn/ui, React Hook Form, Zod, Axios, TanStack Query, React Router | The client for the API |

---

## Setup Requirements

Students already have Node.js, npm, Git, the GitHub CLI and VS Code from the React course. Three new accounts and one new tool are needed.

### New Software

| Software | Version | Windows | Mac |
|----------|---------|---------|-----|
| **Postman** | Latest | Download from [postman.com/downloads](https://www.postman.com/downloads/) | Download, or `brew install --cask postman` |

### Recommended VS Code Extensions

| Extension | Purpose |
|-----------|---------|
| MongoDB for VS Code | Browse your Atlas collections without leaving the editor (optional) |
| ESLint | Catches common mistakes |
| Prettier — Code formatter | Automatic formatting on save |
| Error Lens | Shows TypeScript errors inline, which matters a lot in `strict` mode (optional) |

### Accounts Needed

All three are **free and require no payment card**.

| Service | Purpose | URL | Used from |
|---------|---------|-----|-----------|
| **MongoDB Atlas** | Cloud database (free M0 cluster, 512 MB) | [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) | Class 6 |
| **Mailtrap** | A *captured* inbox for testing email. Messages never reach real people, so it is completely safe for classroom use. | [mailtrap.io](https://mailtrap.io) | Class 14 |
| **Render** | Hosts the deployed API | [render.com](https://render.com) | Class 18 |

### Verify Installation

Open a terminal (**Git Bash** on Windows, **Terminal** on macOS):

```bash
node --version      # Should show v20.19.x or higher
npm --version       # Should show 10.x.x or higher
git --version       # Should show 2.40.x or higher
gh auth status      # Should say "Logged in as <your-username>"
```

---

## Phase Breakdown

The 23 classes are grouped into **9 phases**. Every lesson file is sized for exactly one 60-minute class.

---

### Phase 0 — Foundations (Classes 1–2)

**Goal**: Understand what a backend is and what JavaScript looks like without a browser.

| Class | Topic | Key Concepts |
|-------|-------|-------------|
| 01 | How the Web Really Works | Client and server, request and response anatomy, HTTP methods, status code families, **401 vs 403**, REST conventions, JSON rules, why nothing in a browser is private |
| 02 | Node.js & npm for the Backend | Node vs browser globals, modules (`require` vs `import`), `package.json`, dependencies vs devDependencies, semantic versioning, `package-lock.json`, the single-threaded non-blocking event loop, `async`/`await` |

**Outcome**: Students can describe any HTTP exchange precisely and run JavaScript that reads and writes files.

---

### Phase 1 — Express & Project Structure (Classes 3–5)

**Goal**: A running, well-organised Express server in TypeScript with proper error handling.

| Class | Topic | Key Concepts |
|-------|-------|-------------|
| 03 | Your First Express Server in TypeScript | Why not raw `http`, `npm init`, `tsconfig.json` line by line, **`strict: true`**, `tsx watch` (and why not `ts-node`), routes, `req.params` vs `req.query`, `.gitignore` before the first commit |
| 04 | Folder Structure, Packages & `.env` | The route → validator → middleware → controller → model chain, a one-sentence job per folder, every package the course uses, `.env` vs `.env.example`, **the `dotenv` import-order trap**, failing fast on missing configuration |
| 05 | Routes, Middleware & Errors | Middleware as a queue, `next()`, `express.json()`, writing your own middleware, `Router`, **CORS**, the 404 catch-all, the four-parameter global error handler, why order decides everything |

**Outcome**: A structured Express + TypeScript project answering JSON on every path, including the ones that do not exist.

---

### Phase 2 — Database & Models (Classes 6–7)

**Goal**: Data that survives a restart, with rules.

| Class | Topic | Key Concepts |
|-------|-------|-------------|
| 06 | MongoDB Atlas & Mongoose | Documents vs tables, creating a free M0 cluster, database users, Network Access, reading a connection string, `connectDB` with `try`/`catch` and `process.exit(1)` |
| 07 | Schemas & the User Model | Schema vs model vs document, `required`/`unique`/`enum`/`match`/`trim`/`lowercase`, `timestamps`, **`select: false`** on the password, the matching TypeScript interface, indexes |

**Outcome**: A validated `User` model saving to Atlas, with the password field excluded from every response by default.

---

### Phase 3 — Testing & Validation (Classes 8–9)

**Goal**: Be able to exercise the API properly, and reject anything bad at the door.

| Class | Topic | Key Concepts |
|-------|-------|-------------|
| 08 | Testing Your API with Postman | Why the browser is not enough, collections and folders, environments and `{{baseUrl}}`, a script that captures the login token automatically, `pm.test` assertions, collection runs, curl, **testing the failure cases** |
| 09 | Validation with express-validator | Why Zod in the browser defends nothing, why model rules are not enough either, chains (`body`/`param`/`query`), `.bail()`, sanitisers, the shared `validateResult` middleware, **one error envelope for the whole API** |

**Outcome**: A Postman collection students built themselves, and an API that answers every bad request with per-field messages.

---

### Phase 4 — Authentication (Classes 10–12)

**Goal**: Real accounts, real login, real protection.

| Class | Topic | Key Concepts |
|-------|-------|-------------|
| 10 | Register & Password Hashing | Why a stored password is never acceptable, hashing vs encryption, salts and rainbow tables, bcrypt and salt rounds, **mass assignment** and why you name the fields you accept, `toPublicUser` |
| 11 | Login & JSON Web Tokens | Statelessness, a token's three parts, **signed is not encrypted**, what belongs in a payload, `expiresIn` and the fact that tokens cannot be revoked, **identical 401s and user enumeration** |
| 12 | Protecting Routes | `Authorization: Bearer`, `requireAuth`, declaration merging to type `req.user`, `GET /auth/me`, **401 vs 403 in practice**, `requireRole`, why roles are not ownership |

**Outcome**: Working registration and login, with protected routes that refuse forged, altered and expired tokens.

---

### Phase 5 — Account Management & Email (Classes 13–15)

**Goal**: Everything a user needs to look after their own account.

| Class | Topic | Key Concepts |
|-------|-------|-------------|
| 13 | Profile & Change Password | `PATCH` vs `PUT` vs `POST`, building an allow-list instead of trusting `req.body`, `new` and `runValidators`, **re-authentication** — why changing a password needs the current one |
| 14 | Sending Email — Nodemailer & Mailtrap | What SMTP is and why you do not deliver mail yourself, Mailtrap Sandbox, building the transporter lazily, HTML plus plain-text bodies, **escaping user input in email** |
| 15 | Forgot & Reset Password | The whole flow on paper first, a separate collection with a **TTL index**, storing a hash of the code, `crypto.randomInt`, single use + 10 minutes + 5 attempts, `timingSafeEqual`, **refusing to reveal whether an account exists** |

**Outcome**: A complete, enumeration-safe account system including password reset by emailed one-time code.

---

### Phase 6 — Todos & Ownership (Classes 16–17)

**Goal**: The feature the app exists for — and the hardest thing in the course.

| Class | Topic | Key Concepts |
|-------|-------|-------------|
| 16 | The Todo Model, Create & List | `ObjectId` references and `ref`, putting the reference on the "many" side, **the owner comes from the token, never the body**, scoping every query, `router.use(requireAuth)`, compound indexes |
| 17 | Update, Delete & Ownership | **Find, check, then act**, 403 on every foreign record, `.toString()` on ObjectId comparisons, 204 on delete, `!== undefined` vs truthiness, filtering, case-insensitive search, sorting, pagination with `meta`, `Promise.all` |

**Outcome**: A finished API where the **two-account ownership test** passes: three attempts on another user's todo, three 403s, data untouched.

---

### Phase 7 — Deployment (Class 18)

**Goal**: A public URL.

| Class | Topic | Key Concepts |
|-------|-------|-------------|
| 18 | Deploy to Render | `tsc` + `node` vs `tsx`, pushing with `.env` still ignored, Root Directory and build commands, **never hard-coding the port**, entering environment variables in a dashboard, a separate production database, health checks, the free tier's 15-minute spin-down |

**Outcome**: A live HTTPS API, with the student's whole Postman collection passing against production.

---

### Phase 8 — The Web App (Classes 19–23)

**Goal**: A complete full-stack application. Taught as a self-study track students complete after the taught classes.

| Class | Topic | Key Concepts |
|-------|-------|-------------|
| 19 | Web App Setup & the API Client | Scaffolding with the shadcn CLI, `import.meta.env` and the **compulsory `VITE_` prefix**, one Axios instance, a request interceptor attaching the token, a response interceptor handling 401 but **not** 403 |
| 20 | Auth Screens & Protected Routes | `AuthProvider`, bootstrapping from `/auth/me` after a refresh, `isLoading` to stop the login-page flash, register and login forms, mapping server field errors with `setError`, `<ProtectedRoute>` — and why it is **not** security |
| 21 | Profile, Change & Forgot Password | Keeping context in step after an update, `.refine()` for confirm-password, field errors vs form errors vs toasts, the three-step OTP journey, why a public page must never be behind a route guard |
| 22 | Todo CRUD with React Query | Server state vs UI state, **filters in the query key**, `invalidateQueries`, `isPending` vs `isFetching`, all four UI states, resetting to page 1, `mutateAsync` for field errors, `<Controller>` for custom inputs |
| 23 | Deploy the Web App | `.env.production`, `npm run preview`, the **SPA rewrite rule**, Firebase Hosting, updating `CLIENT_URL` on Render for CORS, the end-to-end demo checklist, handling the free tier in front of an examiner |

**Outcome**: A deployed React app talking to the deployed API — a complete MERN application the student can hand to anyone.

---

## Quick Reference — Key Concepts Per Class

| Class | Headline concept | Tools introduced |
|-------|-----------------|------------------|
| 01 | HTTP, REST, status codes | Browser DevTools Network tab |
| 02 | Node, npm, async | Node.js, npm, `fs` |
| 03 | A first Express server | Express, TypeScript, tsx |
| 04 | Folder structure and `.env` | dotenv |
| 05 | Middleware, CORS, error handling | cors |
| 06 | A cloud database | MongoDB Atlas, Mongoose |
| 07 | Schemas and models | Mongoose schemas |
| 08 | Testing an API properly | Postman, curl |
| 09 | Server-side validation | express-validator |
| 10 | Password hashing | bcrypt |
| 11 | Stateless login | jsonwebtoken |
| 12 | Route protection | Auth middleware |
| 13 | Account management | PATCH, allow-lists |
| 14 | Sending email | Nodemailer, Mailtrap |
| 15 | One-time codes | Node `crypto`, TTL indexes |
| 16 | Data with owners | ObjectId references |
| 17 | Ownership and paging | Mongo queries, `Promise.all` |
| 18 | Deployment | Render, GitHub |
| 19 | The API client | Axios interceptors |
| 20 | Auth in React | Context, React Hook Form, Zod |
| 21 | Account screens | Sonner, multi-step forms |
| 22 | Server state | TanStack Query |
| 23 | Going live | Firebase Hosting |

---

## What Students Will Build

### The Todo API (Classes 1–18)

A production-shaped REST API with **13 endpoints**:

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/api/health` | — | Liveness check |
| POST | `/api/auth/register` | — | Create an account |
| POST | `/api/auth/login` | — | Get a token |
| GET | `/api/auth/me` | Bearer | The current user |
| PATCH | `/api/auth/profile` | Bearer | Update name and phone |
| POST | `/api/auth/change-password` | Bearer | Requires the current password |
| POST | `/api/auth/forgot-password` | — | Emails a six-digit code |
| POST | `/api/auth/reset-password` | — | Email + code + new password |
| GET | `/api/todos` | Bearer | Your todos, filtered and paged |
| POST | `/api/todos` | Bearer | Create — owner taken from the token |
| GET | `/api/todos/:id` | Bearer | 403 if not yours |
| PUT | `/api/todos/:id` | Bearer | 403 if not yours |
| DELETE | `/api/todos/:id` | Bearer | 204, 403 if not yours |

Built from an empty folder, class by class, and deployed to Render.

### The Web App (Classes 19–23)

A React client with register, login, profile, change-password and forgot-password screens, plus a todo list with search, priority filtering, sorting, pagination, create/edit dialogs and delete confirmation — deployed to Firebase Hosting and pointed at the live API.

### Demonstrable outcomes

By the end, each student can show, live:

1. Registering a brand-new account on a public URL, from a phone
2. A password reset where the code arrives by email and works exactly once
3. Two accounts side by side, each seeing **only** their own todos
4. An attempt to read another user's record being refused with **403**, with the data left untouched

The third and fourth of these are the ones most student projects cannot demonstrate.

---

## Estimated Timeline

**3 classes per week, 1 hour per class.**

| Week | Classes | Milestone |
|------|---------|-----------|
| 1 | 1–3 | A running Express server |
| 2 | 4–6 | Structured project, connected to Atlas |
| 3 | 7–9 | A validated User model, testable in Postman |
| 4 | 10–12 | Working register, login and protected routes |
| 5 | 13–15 | Full account management, including forgot password |
| 6 | 16–18 | Owner-scoped todos, deployed live |
| 7 | 19–21 | Web app with working authentication |
| 8 | 22–23 | Complete, deployed full-stack application |

**Total: ~8 weeks** (23 classes).

Weeks 1–6 are the taught backend course. Weeks 7–8 are the self-study web-app track, which students may run at their own pace alongside their other work.

---

## Teaching Approach

- **Theory first, with an analogy**, then a complete runnable example, then practice. Every concept is explained before it is used.
- **The backend is built live, from an empty folder.** Nothing is handed over finished. Each lesson lists the complete contents of every file it touches, with the file path as the first line of the code block.
- **Every class ends with 2–4 practice exercises** sized for 15–30 minutes, and a "When things go wrong" table mapping symptom to cause to fix.
- **Students are made to break things on purpose.** Classes 10, 15 and 17 each contain a step where they remove a safeguard, observe the consequence, and restore it — a readable password in the database, an endpoint that reveals who is registered, a query that exposes every user's data. These moments are where the security lessons actually land.
- **The two-account test is mandatory.** With one account, the most dangerous bug in the application is invisible. Every student performs the ownership test and documents the result.
- **UK English throughout**, and no assumed knowledge.

---

## What This Course Does NOT Cover

- File uploads (Multer) — covered in the advanced MERN course
- Payment integration — covered in the advanced MERN course
- MongoDB aggregation pipelines beyond simple counting
- WebSockets and real-time features
- Refresh tokens, token revocation and session management
- Rate limiting and brute-force protection beyond the OTP attempt limit
- Docker, CI/CD pipelines and infrastructure as code
- Automated testing (Jest, Vitest, Supertest) — mentioned only
- Microservices, GraphQL, server-side rendering

Several of these are deliberately discussed as **known limitations** with the student's own project, so they can explain the gap and the fix during their defence.

---

## Final Outcome

Every student finishes with:

1. A **deployed REST API** with authentication, email, and owner-scoped data, on a public HTTPS URL
2. A **deployed React front end** consuming it, usable from any phone or laptop
3. A **GitHub repository** containing both, with no secrets in the history
4. A **Postman collection** they built themselves, covering every endpoint and its failure cases
5. The ability to explain, under questioning: why passwords are hashed and not encrypted, why a JWT payload must contain no secrets, the difference between 401 and 403, what user enumeration is and how their code prevents it, and why ownership must be checked on the server
6. A documented list of their project's **limitations** and what they would do about each

---

*Course content © Er. Prabin Karki. Free to use for educational purposes with attribution.*
