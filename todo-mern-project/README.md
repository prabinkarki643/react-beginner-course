# Course 2 — Node, Express & MongoDB (the Todo MERN project)

A **23-class** backend course for students who have finished the [React Beginner Course](../README.md). You build a real, multi-user **Todo API** with proper authentication, test it with Postman, deploy it live to Render — and then connect a React front end to it.

## Instructor

**Er. Prabin Karki**
Bachelor in Computer Science and Engineering
[prabin-karki.com.np](https://prabin-karki.com.np) · prabinkarki643@gmail.com

---

## Who this course is for

- Students who have completed **Classes 1–32** of the React course in `../lessons/`
- You can already write TypeScript, build React components, and use Git
- You have **never** written server code, and have never used a database

Everything about the back end is taught from the beginning. Nothing is assumed.

---

## What you will build

A **Todo API** that many people can use at the same time, each seeing only their own todos.

**Accounts**
- Register and log in
- Stay logged in with a JSON Web Token
- View and update your profile
- Change your password
- Forgot your password? Get a six-digit code by email, use it once, within ten minutes

**Todos**
- Create, read, update and delete
- Every todo has an **owner** — so the front end can show "my todos"
- Filter by status and priority, search by title, sort, and page through long lists
- Attempts to touch somebody else's todo are refused with **403 Forbidden**

Then, in Part B, a React front end for all of it.

> **About the name.** MERN stands for **M**ongoDB, **E**xpress, **R**eact, **N**ode — the four pieces of this project. You already know the R.

---

## What you will learn

By the end of this course, you will be able to:

1. Explain how a browser and a server actually talk — HTTP, REST, JSON and status codes
2. Build an **Express** server in **TypeScript**, organised into a professional folder structure
3. Store data in **MongoDB Atlas** and shape it with **Mongoose** schemas and models
4. Validate every incoming request with **express-validator** before it reaches your code
5. Hash passwords with **bcrypt** and issue **JWT** tokens for login
6. Protect routes with middleware, and tell the difference between 401 and 403
7. Send real email with **Nodemailer**, and build a safe forgot-password flow
8. Enforce **ownership** so one user can never read or change another user's data
9. Test an API properly with **Postman**, including the failure cases
10. **Deploy** a Node API to Render with a production database
11. Connect a **React** front end to your own API with Axios and React Query

---

## The code

`backend/` starts **empty on purpose**.

We build it together, one class at a time. Class 3 creates the project from `npm init`; every class after that adds the files it needs, and by Class 18 the folder holds the complete API. Nothing is handed to you finished, because a backend you assembled yourself is one you can explain in a viva — and one you can debug when it breaks.

Each lesson shows the complete contents of every file it touches, with the file path on the first line, so you can always check what you have against what it should be:

```ts
// backend/src/controllers/todoController.ts
```

Type them out. Copying from a finished folder teaches your fingers nothing.

`webapp/` is the same: Part B walks you through building it from scratch.

---

## Prerequisites — before Class 1

### Already installed from the React course
- [ ] **Node.js 20.19+** (22 LTS recommended) — check with `node -v`
- [ ] **VS Code**, **Git**, **GitHub CLI (`gh`)**

### New software
- [ ] **Postman** — [postman.com/downloads](https://www.postman.com/downloads/) (Class 8)
- [ ] VS Code extension: **MongoDB for VS Code** (`mongodb.mongodb-vscode`) — optional, handy for looking inside your database

### New accounts (both free, no card needed)
- [ ] **MongoDB Atlas** — [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) (Class 6)
- [ ] **Mailtrap** — [mailtrap.io](https://mailtrap.io) (Class 14)
- [ ] **Render** — [render.com](https://render.com) (Class 18)

> **Mailtrap is a captured inbox.** Emails your app sends land in a web page only you can see — they never reach a real person. That is exactly what you want while learning.

---

## Course structure

| Part | Classes | Topic | Weeks |
| --- | --- | --- | --- |
| A — Foundations | 1–5 | How the web works, Node, Express + TypeScript, structure, middleware | ~2 |
| A — Data | 6–9 | MongoDB Atlas, Mongoose models, API testing, validation | ~1.5 |
| A — Authentication | 10–15 | Register, login, JWT, protected routes, profile, email, forgot password | ~2 |
| A — Todos & deploy | 16–18 | Owner-scoped CRUD, filters and paging, deploy to Render | ~1 |
| B — The web app | 19–23 | React front end, auth screens, todo UI, deploy | ~1.5 |
| **Total** | **23 classes** | | **~8 weeks** |

**Schedule**: 3 classes per week, 60 minutes per class. Each lesson file is sized for exactly **one** class.

**Part A** is taught together in class and builds a complete, deployed API.
**Part B** is yours to work through afterwards, at your own pace, to finish the full-stack app.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| **Runtime** | Node.js 20.19+ |
| **Language** | TypeScript |
| **Framework** | Express 5 |
| **Database** | MongoDB Atlas (free M0 cluster) |
| **ODM** | Mongoose 9 |
| **Validation** | express-validator |
| **Passwords** | bcrypt |
| **Tokens** | jsonwebtoken (JWT) |
| **Email** | Nodemailer + Mailtrap Sandbox |
| **Dev server** | tsx |
| **API testing** | Postman, curl |
| **Deployment** | Render (API) + Firebase Hosting (web app) |
| **Front end (Part B)** | React 19, Vite, Tailwind, shadcn/ui, React Hook Form, Zod, Axios, TanStack Query, React Router |

> Validation happens **twice**, with different tools: **Zod** in the browser so the user gets instant feedback, and **express-validator** on the server because anyone can bypass a browser. Class 9 explains why both are necessary.

---

# Part A — The backend (Classes 1–18)

## Class 1 · How the Web Really Works → `01-how-the-web-works.md`

- [ ] What a "backend" is, and what it does that a front end cannot
- [ ] Client and server, request and response
- [ ] HTTP methods: GET, POST, PUT, PATCH, DELETE
- [ ] Status codes, and the families 2xx / 4xx / 5xx
- [ ] What REST means, and what makes an API "RESTful"
- [ ] JSON as the language both sides speak
- **Exercise**: Use your browser's Network tab to inspect real requests and name the method, status and body of each.

## Class 2 · Node.js & npm for the Backend → `02-node-and-npm-essentials.md`

- [ ] What Node.js is: JavaScript outside the browser
- [ ] What exists on the server that does not exist in a browser (`fs`, `process`), and vice versa (`window`, `document`)
- [ ] `package.json`, dependencies vs devDependencies, and `npm scripts`
- [ ] CommonJS `require` vs ES modules `import`
- [ ] Async/await recap, and why servers are asynchronous
- **Exercise**: Write a small Node script that reads a JSON file and prints a summary — no browser involved.

## Class 3 · Your First Express Server in TypeScript → `03-express-typescript-setup.md`

- [ ] `npm init` and installing Express, TypeScript and tsx
- [ ] `tsconfig.json`, explained line by line
- [ ] `npm run dev` with `tsx watch` — why not `ts-node` or `nodemon`
- [ ] A server that listens, and a `/api/health` route
- [ ] Reading the terminal when it goes wrong
- **Exercise**: Add two more routes of your own and visit them in the browser.

## Class 4 · Folder Structure, Packages & .env → `04-folder-structure-and-packages.md`

- [ ] Why one big file stops working, and the model → validator → controller → route chain
- [ ] A one-sentence job for every folder
- [ ] Every package we will install, and what each one is for
- [ ] `.env`, `.env.example` and `.gitignore` — and why secrets never go in Git
- [ ] `config/env.ts`: load and check configuration once, in one place
- **Exercise**: Create the full folder structure and commit it, proving `.env` stays out of the commit.

## Class 5 · Routes, Middleware & Errors → `05-routing-middleware-errors.md`

- [ ] Route parameters, query strings and request bodies
- [ ] What middleware is: the queue every request walks through
- [ ] Writing your own logging middleware
- [ ] `express.json()`, and why `req.body` is undefined without it
- [ ] CORS: why the browser blocks you, and how to allow your app
- [ ] The 404 catch-all and the global error handler
- **Exercise**: Build a middleware that times each request and logs how long it took.

## Class 6 · MongoDB Atlas & Mongoose → `06-mongodb-atlas-and-mongoose.md`

- [ ] Documents and collections, compared with tables and rows
- [ ] Creating a free Atlas cluster, a database user and a network rule
- [ ] Reading a connection string, piece by piece
- [ ] Connecting with Mongoose, and failing loudly when it cannot
- [ ] Looking inside your database with Atlas's own browser
- **Exercise**: Connect your server to Atlas and prove it with a console message and a screenshot.

## Class 7 · Schemas & the User Model → `07-schemas-and-the-user-model.md`

- [ ] Schema vs model vs document
- [ ] Field types, `required`, `unique`, `minlength`, `match`, `enum`, `default`
- [ ] `timestamps: true`
- [ ] `select: false` — keeping the password out of every response
- [ ] Writing the matching TypeScript interface
- [ ] Indexes, and when a compound index makes a single-field one pointless
- **Exercise**: Add a `Note` model of your own design with at least four validated fields.

## Class 8 · Testing Your API with Postman → `08-testing-apis-postman.md`

- [ ] Why you cannot test a POST request from the browser address bar
- [ ] Postman: collections, environments and variables
- [ ] Saving a login token automatically with a test script
- [ ] `curl` in the terminal, for when Postman is not to hand
- [ ] Reading a response: status, headers, body, time
- [ ] Testing the **failure** cases, not just the happy path
- **Exercise**: Build your own collection for every endpoint so far, with an environment, and add one deliberately-failing request for each.

## Class 9 · Validation with express-validator → `09-validation-express-validator.md`

- [ ] Why browser validation is a convenience, never a defence
- [ ] Validator chains: `body`, `param`, `query`, `.bail()`, sanitisers
- [ ] The shared `validateResult` middleware
- [ ] One error envelope for the whole API
- [ ] Reusing chain fragments instead of repeating rules
- **Exercise**: Write validators for your `Note` model and prove each rule with a deliberately bad request.

## Class 10 · Register & Password Hashing → `10-register-and-password-hashing.md`

- [ ] Why storing a password is never acceptable
- [ ] Hashing vs encryption, salts, and what bcrypt actually produces
- [ ] Salt rounds, and the speed/safety trade-off
- [ ] `POST /api/auth/register`, end to end
- [ ] Handling a duplicate email
- **Exercise**: Register a user, then look in Atlas and confirm you cannot read the password.

## Class 11 · Login & JSON Web Tokens → `11-login-and-jwt.md`

- [ ] The problem JWTs solve: HTTP forgets you between requests
- [ ] A token's three parts, and the fact that the payload is **readable by anyone**
- [ ] Signing with a secret, and what the signature guarantees
- [ ] `bcrypt.compare`, `generateToken`, `toPublicUser`
- [ ] Why both login failures must give the identical answer
- **Exercise**: Paste your token into jwt.io, read the payload, then change one character and watch the API reject it.

## Class 12 · Protecting Routes → `12-protecting-routes-requireauth.md`

- [ ] The `Authorization: Bearer <token>` header
- [ ] Writing `requireAuth` and attaching `req.user`
- [ ] Teaching TypeScript about `req.user` with a declaration file
- [ ] `GET /api/auth/me`
- [ ] 401 versus 403 — the distinction examiners ask about
- [ ] `requireRole` for admin-only routes
- **Exercise**: Protect a route, then prove it refuses a missing token, a nonsense token and an expired token.

## Class 13 · Profile & Change Password → `13-profile-and-change-password.md`

- [ ] `PATCH` versus `PUT`
- [ ] Building the update yourself instead of trusting `req.body`
- [ ] `findByIdAndUpdate` with `new` and `runValidators`
- [ ] Why change-password must ask for the current password
- [ ] Refusing a "new" password that is the same as the old one
- **Exercise**: Change your password, then prove the old one no longer works and the new one does.

## Class 14 · Sending Email — Nodemailer & Mailtrap → `14-sending-email-nodemailer-mailtrap.md`

- [ ] What SMTP is, and why you do not send email straight from your code
- [ ] Mailtrap Sandbox: a captured inbox that cannot reach real people
- [ ] Building the transporter, and why it is created lazily
- [ ] An HTML email with a plain-text fallback
- [ ] Escaping user input in an email body
- **Exercise**: Send yourself a styled email containing a value from your database.

## Class 15 · Forgot & Reset Password → `15-forgot-and-reset-password-otp.md`

- [ ] The whole flow, drawn out before any code
- [ ] A separate `OtpToken` collection, and a TTL index that cleans itself up
- [ ] Storing the hash of a code, never the code
- [ ] Single use, time limited, five guesses
- [ ] Why both endpoints must refuse to reveal whether an account exists
- **Exercise**: Run the full flow, then try the same code twice and explain why the second attempt fails.

## Class 16 · The Todo Model, Create & List → `16-todo-model-create-and-list.md`

- [ ] A reference field: `owner` pointing at a `User`
- [ ] Taking the owner from the **token**, never the request body
- [ ] `POST /api/todos`
- [ ] `GET /api/todos`, scoped so you only ever see your own
- [ ] Proving the scoping with two different accounts
- **Exercise**: Create todos as two users and confirm neither list contains the other's.

## Class 17 · Update, Delete & Ownership → `17-todo-update-delete-ownership.md`

- [ ] Find, then check the owner, **then** change anything
- [ ] 403 on every read, update and delete that is not yours
- [ ] Filtering, case-insensitive search, and sorting
- [ ] Pagination with `skip`, `limit` and a `meta` block
- [ ] Running two queries at once with `Promise.all`
- [ ] Blocking an attempt to change `owner`
- **Exercise**: Run the ownership test in full and screenshot all three 403 responses.

## Class 18 · Deploy to Render → `18-deploy-to-render.md`

- [ ] `build` and `start` scripts, and what actually runs in production
- [ ] Pushing to GitHub, with `.env` still safely ignored
- [ ] Creating a Render web service from a repo folder
- [ ] Setting environment variables in the dashboard
- [ ] Allowing Atlas to accept connections from Render
- [ ] Free-tier spin-down, and the slow first request
- **Exercise**: Deploy, then run your Postman collection against the live URL instead of localhost.

---

# Part B — The web app (Classes 19–23)

You already know React. These classes connect what you know to the API you just built. Each one points back to the React lesson that taught the idea, rather than teaching it again.

## Class 19 · Web App Setup & the API Client → `19-webapp-setup-and-api-client.md`

- [ ] Scaffolding `webapp/` with `npx shadcn@latest init -t vite`
- [ ] `.env` in Vite, and why the prefix must be `VITE_`
- [ ] One Axios instance for the whole app
- [ ] An interceptor that attaches the token to every request
- [ ] Handling a 401 by logging the user out
- **Exercise**: Call `/api/health` from the app and show the result on screen.

## Class 20 · Auth Screens & Protected Routes → `20-auth-screens-and-protected-routes.md`

- [ ] Register and login forms with React Hook Form + Zod (see `../lessons/27-forms-field-rhf-zod.md`)
- [ ] An `AuthProvider` holding the user and token
- [ ] Storing the token in `localStorage`, and the risk that carries
- [ ] A `<ProtectedRoute>` wrapper (see `../lessons/28-react-router-v6.md`)
- [ ] Showing server validation errors next to the right field
- **Exercise**: Log in, refresh the page, and stay logged in.

## Class 21 · Profile, Change & Forgot Password → `21-profile-change-and-forgot-password.md`

- [ ] A profile page fed by `GET /auth/me`
- [ ] Editing name and phone
- [ ] A change-password form
- [ ] The three-step forgot-password journey: request, enter code, set a new password
- [ ] Sonner toasts for success and failure
- **Exercise**: Reset your password entirely through the UI, reading the code from Mailtrap.

## Class 22 · Todo CRUD with React Query → `22-todo-crud-react-query.md`

- [ ] `useQuery` for the list, `useMutation` for changes (see `../lessons/29` and `../lessons/30`)
- [ ] Query keys that include the filters
- [ ] `invalidateQueries` after every change
- [ ] Filter, search and pagination controls wired to the API
- [ ] Loading, error and empty states that are not an afterthought
- **Exercise**: Add a priority filter and make it survive a page refresh via the URL.

## Class 23 · Deploy the Web App → `23-deploy-the-webapp.md`

- [ ] Building for production with the live API URL
- [ ] Deploying to Firebase Hosting (see `../lessons/31-deploy-github-firebase.md`)
- [ ] Updating `CLIENT_URL` on Render so CORS allows your real domain
- [ ] An end-to-end checklist for your demo
- [ ] What to say when the free tier is still waking up
- **Exercise**: Send a classmate your link and have them register their own account.

---

## Estimated timeline (3 classes per week)

| Week | Classes | Milestone |
| --- | --- | --- |
| 1 | 1–3 | A running Express server |
| 2 | 4–6 | Structured project, connected to Atlas |
| 3 | 7–9 | A validated User model you can test in Postman |
| 4 | 10–12 | Working register, login and protected routes |
| 5 | 13–15 | Full account management, including forgot password |
| 6 | 16–18 | Owner-scoped todos, deployed live |
| 7 | 19–21 | Web app with working authentication |
| 8 | 22–23 | Complete, deployed full-stack app |

---

## How to use this course

### Students
1. Finish the React course first. Part B assumes it.
2. Build `backend/` yourself, class by class, following each lesson. Nothing is pre-written.
3. Type every example out. Copying teaches your fingers nothing.
4. Commit at the end of every class, so you can always get back to a working state.
5. Test every endpoint in Postman the moment you write it, including the failure cases.
6. When something breaks, read the terminal first. The answer is usually in it.

### Instructors
1. Each file in `lessons/` is the single source of truth for one 60-minute class.
2. The backend is built **live, in class**, starting from an empty folder in Class 3. Each lesson lists the complete contents of every file it adds or changes, with the path as the first line, so the code on the projector and the code in the lesson always match.
3. The ownership test in Class 17 is the one thing nobody should be allowed to skip.
4. Build the Postman collection live on the projector as the API grows; it makes the request/response cycle concrete, and students end up with one they understand.
5. Classes 10, 15 and 17 each contain a deliberate "break it and watch" step — a plain-text password, an enumerable reply, an unfiltered query. They are worth the two minutes; the lesson does not land the same way when described rather than seen.

---

## Related courses

- **[React Beginner Course](../README.md)** — the front-end half, and a prerequisite for this one
- **Advanced MERN**: `../../react-node-course/` — file uploads, payments, bookings and larger projects

## Licence

Course content © Er. Prabin Karki. Free to use for educational purposes with attribution.
