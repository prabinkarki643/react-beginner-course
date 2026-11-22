# Class 19: Web App Setup & the API Client

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 18 (a live API on Render), and the React course Classes 21–32

## What You Will Learn

- How to scaffold the `webapp/` folder, and what is different from your portfolio project.
- How `.env` works in **Vite**, and why the `VITE_` prefix is compulsory.
- Why one **Axios instance** beats calling `axios.get` everywhere.
- How an **interceptor** attaches your token to every request automatically.
- How to handle a **401** globally, instead of in forty components.

---

## Part B starts here

Classes 1–18 built a complete, deployed API. Classes 19–23 build the React app that uses it.

You already know React. These five classes do **not** re-teach components, hooks, forms or routing — they connect what you know to your own backend, and each one points back to the React lesson that covered the idea.

> **Work through Part B at your own pace.** It is yours to complete after the taught classes end. The lessons are written so you can follow them alone, and every step says what you should see on screen.

---

## Where we are

```
todo-mern-project/
├── backend/          # finished and deployed
└── webapp/           # NEW — you create this today
```

Today's goal is deliberately small: a running React app that successfully calls `/api/health` on your own API and shows the result. That proves the whole chain — app, CORS, network, server, database — before any feature depends on it.

---

## 19.1 Scaffold the app

From inside `todo-mern-project/`:

```bash
npx shadcn@latest init -t vite
```

**Behaviour:** the CLI asks for a project name — enter **webapp** — then sets up Vite + React + TypeScript + Tailwind + shadcn/ui together, exactly as in React course Class 21.

```bash
cd webapp
npm install
npm run dev
```

**Behaviour:** the Vite dev server starts on **http://localhost:5173** and shows the starter page.

> **5173 matters.** It is the value in your backend's `CLIENT_URL`, which is the origin your CORS configuration allows (Class 5). If Vite picks a different port because 5173 is busy, you will get a CORS error — and the fix is to free the port or update `CLIENT_URL` on both sides.

### Install what this app needs

```bash
npm install axios @tanstack/react-query react-router-dom react-hook-form zod @hookform/resolvers sonner
```

| Package | For | Taught in |
| --- | --- | --- |
| `axios` | HTTP requests | React Class 29 |
| `@tanstack/react-query` | Server state, caching, refetching | React Classes 29–30 |
| `react-router-dom` | Pages | React Class 28 |
| `react-hook-form` + `zod` + `@hookform/resolvers` | Forms and validation | React Class 27 |
| `sonner` | Toast notifications | React Class 30 |

And the shadcn components we will use:

```bash
npx shadcn@latest add button input field card badge dialog select sonner skeleton
```

> **Remember from React Class 27:** the current shadcn registry provides a **`field`** component for forms, wired to React Hook Form through `<Controller>`. There is no `@/components/ui/form` — if you find a tutorial importing that, it is out of date.

---

## 19.2 The API URL belongs in `.env`

Your API lives at `http://localhost:4000/api` while you develop and `https://todo-api-yourname.onrender.com/api` once deployed. That must not be hard-coded in a component.

Vite has its own `.env` convention, and it differs from Node's in one important way.

```bash
# webapp/.env.local
VITE_API_URL=http://localhost:4000/api
```

```bash
# webapp/.env.example   — committed
# The base URL of your Todo API, including /api.
# Local:  http://localhost:4000/api
# Live:   https://todo-api-yourname.onrender.com/api
VITE_API_URL=http://localhost:4000/api
```

Read it in code as:

```ts
import.meta.env.VITE_API_URL
```

Three differences from the backend, all of which trip people up:

| | Backend (Node) | Web app (Vite) |
| --- | --- | --- |
| Read with | `process.env.X` | `import.meta.env.VITE_X` |
| Prefix needed | No | **Yes — `VITE_`** |
| Loaded by | `dotenv` | Vite itself |
| Changes apply | On restart | On **restart** — not hot reload |

### Why the `VITE_` prefix exists

This is the single most important security point in Part B.

Vite **refuses** to expose any variable that does not start with `VITE_`. That is not bureaucracy — it is a deliberate guard, because **everything in a front-end build is public**.

Your React code is compiled into JavaScript files that the browser downloads. Anybody can open dev tools and read them. So a variable baked into that bundle is published to the world.

```bash
# webapp/.env.local
VITE_API_URL=http://localhost:4000/api    # ✅ public anyway — it is just a URL
VITE_JWT_SECRET=my-secret                 # ❌ CATASTROPHIC — now public
DATABASE_PASSWORD=hunter2                 # ignored by Vite — and correctly so
```

The prefix forces you to make an explicit decision. Writing `VITE_` is you saying *"I understand this will be visible to everyone."*

> **The rule: no secret ever belongs in a front-end `.env`.** Secrets live on the server, where the user cannot read them. This is Class 1's lesson — *there is nothing private in a browser* — appearing for the last time.
>
> If a tutorial tells you to put an API key in a React `.env`, that key is public. Sometimes that is acceptable (a Google Maps key restricted by domain). Usually it is a serious mistake.

Note the file is `.env.local`, which Vite's own `.gitignore` already excludes. Keep `.env.example` committed, as in Class 4.

---

## 19.3 One Axios instance

In React Class 29 you wrote `src/lib/axios.ts` for DummyJSON. Same idea, but now it carries authentication.

```ts
// webapp/src/lib/api.ts
import axios from "axios";

/**
 * One Axios instance for the whole app.
 *
 * Everything that talks to our API goes through this, so the base URL,
 * the auth token and the error handling are configured in exactly one place.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
});
```

The alternative — calling `axios.get("http://localhost:4000/api/todos")` in each component — means the URL is repeated in twenty files, the token is attached by hand twenty times, and moving to production is twenty edits with one forgotten.

With an instance:

```ts
await api.get("/todos");                     // baseURL is already there
await api.post("/auth/login", { email, password });
```

### Why `lib/api.ts` and not `lib/axios.ts`?

Only to make imports read better: `import { api } from "@/lib/api"`. Follow whichever convention you prefer — but pick one, as React Class 23 insisted.

---

## 19.4 The request interceptor

Every protected endpoint needs `Authorization: Bearer <token>` (Class 12). Doing that by hand in every call is both tedious and certain to be forgotten somewhere.

An **interceptor** is a function Axios runs on every request before it leaves.

```ts
// webapp/src/lib/api.ts  (add below the instance)

/** Where the token lives. One constant, so it is never misspelled. */
export const TOKEN_KEY = "todo_app_token";

/**
 * Runs before every request leaves the browser.
 * If we have a token, attach it. If not, send the request without one —
 * the server will answer 401, which is exactly the right outcome.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
```

That is it. Every request from now on carries the token, and no component ever mentions it.

> **Why read `localStorage` inside the interceptor, rather than once at the top of the file?** Because module-level code runs once, when the app loads — before anybody has logged in. The token would be `null` forever, and a user would have to refresh the page after logging in to make anything work.
>
> Reading it per request means a login takes effect immediately, and a logout stops the header being sent from the very next request. Same lesson as the backend's dotenv trap, in a different costume: **when the value is read matters as much as what it reads.**

---

## 19.5 The response interceptor and 401

Now the other direction. A token expires after seven days (Class 11), so eventually a request fails with 401 and the app is holding a token that no longer works.

Without a global rule, every component needs its own "was that a 401? then log out" logic. With one:

```ts
// webapp/src/lib/api.ts  (add below the request interceptor)

/**
 * Runs on every response.
 *
 * A 401 means the server does not know who we are — our token is missing,
 * invalid or expired. The only sensible response is to stop pretending we
 * are logged in.
 *
 * Note we do NOT do this for 403. A 403 means the server knows exactly who
 * we are and is refusing anyway, so logging out would be wrong — and
 * confusing for the user.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);

      // Avoid a redirect loop if we are already on the login page.
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }

    // Always re-throw, so React Query and the forms still see the error.
    return Promise.reject(error);
  }
);
```

Three points, and the middle one is the whole reason Class 12 laboured the distinction.

**Two arguments.** The first handles success and just passes the response through. The second handles errors. Axios treats any non-2xx status as an error, which is why a 400 lands here too.

**401 logs out; 403 does not.** This is where 401-versus-403 stops being trivia and becomes behaviour:

- **401** — "I do not know who you are." A fresh login fixes it, so clearing the token and redirecting is right.
- **403** — "I know exactly who you are, and no." Logging in again changes nothing. Logging the user out here would mean that touching somebody else's todo throws you out of the app, which looks like a catastrophic bug.

Your backend was careful to send the right one on every route. This is the payoff.

**Always re-throw.** `return Promise.reject(error)` passes the error onward so React Query can show an error state and forms can display messages. Swallow it and your components hang on a loading spinner forever.

> **`window.location.href` is a blunt instrument** — it reloads the whole app rather than navigating within React Router. That is actually desirable here: it clears all in-memory state, so no stale data from the previous user lingers. A more elegant version would use the router, and we will keep this one.

---

## 19.6 Shared types

Your backend already decided the shape of every response. Writing those shapes down once saves guessing.

```ts
// webapp/src/types/index.ts

/** Everything our API returns on success is wrapped in `data`. */
export interface ApiResponse<T> {
  data: T;
}

/** List endpoints add a `meta` block (Class 17). */
export interface PaginatedResponse<T> {
  data: T[];
  meta: ListMeta;
}

export interface ListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/** Failures look like this (Class 9). `errors` only appears on validation failures. */
export interface ApiError {
  message: string;
  errors?: { field: string; message: string }[];
}

export type UserRole = "user" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export type TodoPriority = "low" | "medium" | "high";

export interface Todo {
  _id: string;
  title: string;
  description?: string;
  priority: TodoPriority;
  completed: boolean;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
```

> **Note `createdAt: string`, not `Date`.** The backend stores a real `Date`, but JSON has no date type (Class 1), so it arrives as `"2026-11-22T14:18:56.821Z"`. If you need a `Date` object, construct one: `new Date(todo.createdAt)`. Typing it as `Date` here would be a lie that TypeScript happily believes until something breaks.
>
> **And `owner: string`** — the backend sends the ObjectId as a string, which is why Class 17 needed `.toString()` on the server side.

This is the consistency from Class 9 paying off properly: because **every** success is `{ data }` and **every** failure is `{ message, errors? }`, four small interfaces describe the entire API.

---

## 19.7 Prove the chain works

A throwaway component, so you can see the whole stack connect before building anything real.

```tsx
// webapp/src/App.tsx  — temporary
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function App() {
  const [status, setStatus] = useState("Checking...");

  useEffect(() => {
    api
      .get("/health")
      .then((res) => setStatus(JSON.stringify(res.data)))
      .catch((err) => setStatus(`Failed: ${err.message}`));
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <div className="rounded-lg border p-6 text-center">
        <h1 className="mb-2 text-2xl font-bold">Todo App</h1>
        <p className="text-muted-foreground text-sm">API says:</p>
        <pre className="mt-2 text-sm">{status}</pre>
      </div>
    </div>
  );
}
```

Make sure your backend is running (`npm run dev` in `backend/`), then load **http://localhost:5173**.

**Behaviour:** the card shows

```
{"status":"ok","message":"Todo API is running"}
```

Small, and it is a lot. You have just proved: Vite reads `.env.local`, the Axios instance has the right base URL, the request crossed origins, CORS allowed it, Express routed it, and the response came back parsed.

### Now break it on purpose, twice

**1. Stop the backend** and reload.

**Behaviour:** `Failed: Network Error`. Note that there is no status code — the request never reached a server, so there is nothing to report. **`Network Error` means "I could not reach it at all"**, which is a completely different problem from a 404 or a 500. Recognising that distinction will save you a lot of time.

**2. Restart the backend, then change `CLIENT_URL`** in `backend/.env` to `http://localhost:9999` and restart it.

**Behaviour:** the page shows `Failed: Network Error`, and your **browser console** shows the real reason:

```
Access to XMLHttpRequest at 'http://localhost:4000/api/health' from origin
'http://localhost:5173' has been blocked by CORS policy
```

Two things worth noticing. First, this is the Class 5 CORS lesson from the other side — and the API itself is perfectly healthy, as `curl` will confirm. Second, **Axios reports it as a plain "Network Error"** because the browser blocked the response before JavaScript could see it. The useful message is only in the console.

Put `CLIENT_URL` back to `http://localhost:5173`.

> **Remember this pairing.** "Works in Postman, Network Error in React, CORS message in the console" is always `CLIENT_URL` not matching your app's origin — a wrong port, a trailing slash, or `http` versus `https`. You will meet it again in Class 23 with your real domain.

---

## 19.8 Commit

```bash
cd webapp
git add .
git commit -m "Scaffold webapp with Axios client and auth interceptors"
```

Check `git status` does not list `.env.local`. The scaffold's `.gitignore` should already cover it — verify rather than assume.

---

## 19.9 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| `import.meta.env.VITE_API_URL` is `undefined` | Missing `VITE_` prefix, or server not restarted | Add the prefix; restart `npm run dev` |
| Requests go to `http://localhost:5173/health` | `baseURL` undefined, so Axios used a relative path | Same as above — the symptom is distinctive |
| `Network Error`, nothing in the console | Backend not running | Start it |
| `Network Error` + CORS message in console | `CLIENT_URL` mismatch | Match it exactly to your app's origin |
| 404 on every call | `/api` missing from, or doubled in, `VITE_API_URL` | It is `http://localhost:4000/api`, and paths are `/todos` |
| Token not attached | Reading `localStorage` at module level | Read it inside the interceptor |
| Logged out when touching another user's data | Treating 403 like 401 | Only log out on 401 |
| Infinite redirect loop to `/login` | Redirecting while already there | Keep the `pathname` check |
| Spinner forever on an error | Interceptor swallowed the error | `return Promise.reject(error)` |
| Vite picked port 5174 | 5173 was busy | Free it, or update `CLIENT_URL` |

---

## Practice Exercises

1. **Point it at production (10 minutes)** — Change `VITE_API_URL` in `.env.local` to your Render URL, restart Vite, and reload. Confirm the health check still works. Time the first request after the service has been idle 20 minutes, and compare with the second. Then switch back to localhost.

2. **Watch the interceptor work** — Add `console.log("→", config.method?.toUpperCase(), config.url, config.headers.Authorization ? "(with token)" : "(no token)")` inside the request interceptor. Reload and look at the console. Then run `localStorage.setItem("todo_app_token", "fake-token-123")` in the console, reload, and confirm the log changes. Clear it with `localStorage.clear()`.

3. **Trigger a real 401** — With that fake token still set, call a protected endpoint from the console: `api.get("/todos")`. Confirm you are redirected to `/login` (a blank page for now — the route arrives in Class 20) and that the token has been removed from `localStorage`. Write one sentence on which interceptor did that.

4. **Compare 401 and 403** — Register two users against your API using Postman and note a todo id belonging to the first. Then, logged in as the second in the browser, call `api.get("/todos/<first-user-todo-id>")` from the console. Confirm you are **not** logged out, and that the error is a 403. Explain in two sentences why treating 403 like 401 would make your app feel broken.

---

## Key Takeaways

- Scaffold with `npx shadcn@latest init -t vite`, the same one-step setup as React Class 21.
- Vite reads **`import.meta.env.VITE_X`**, not `process.env`, and the **`VITE_` prefix is compulsory** — it is a deliberate reminder that the value will be **public**.
- **No secret belongs in a front-end `.env`.** Everything in a browser bundle can be read by anyone.
- One **Axios instance** holds the base URL, the token and the error handling, so moving to production is one variable rather than twenty edits.
- A **request interceptor** attaches the Bearer token to every call. Read `localStorage` **inside** it, not at module level, or a fresh login will not take effect until a reload.
- A **response interceptor** handles 401 globally: clear the token and redirect. **Never do this for 403** — the user is known and logging in again changes nothing.
- Always `return Promise.reject(error)`, or your components spin forever.
- Because every response is `{ data }` or `{ message, errors? }`, four interfaces type the whole API. Dates arrive as **strings**.
- **`Network Error` means the request never arrived** — a stopped server or a CORS block. The real CORS message appears only in the browser console.
- Next class: **Class 20 — Auth Screens & Protected Routes**: register, log in, and stay logged in across a refresh.
