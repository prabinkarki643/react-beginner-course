# Class 20: Auth Screens & Protected Routes

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 19 (the health check renders in your app)

## What You Will Learn

- An **`AuthProvider`** that holds the current user, and how the app learns who you are after a refresh.
- Register and login forms with **React Hook Form + Zod**, against your own API.
- How to show the server's **per-field validation errors** in the right place.
- A **`<ProtectedRoute>`** that keeps strangers out of your pages.
- What "log out" really means when tokens cannot be revoked.

---

## Where we are

The app can reach the API but has no concept of a user.

Today:

```
webapp/src/
├── context/AuthContext.tsx     # NEW — who is logged in
├── schemas/auth.ts             # NEW — Zod shapes
├── pages/
│   ├── LoginPage.tsx           # NEW
│   ├── RegisterPage.tsx        # NEW
│   └── TodosPage.tsx           # NEW — a placeholder, filled in Class 22
├── components/ProtectedRoute.tsx   # NEW
└── App.tsx                     # routes
```

This is the longest class in Part B. Everything in it is React you already know — the new part is wiring it to a real backend.

> **Revisit if needed:** forms are React Class 27, routing is Class 28, Context is Class 32.

---

## 20.1 The refresh problem

A user logs in. The app stores a token. They press **F5**.

React state is gone — every `useState` is back to its initial value. But the token is still in `localStorage`, so the app is *holding valid credentials while having no idea who it belongs to*.

A token is not a user. It is two fields (`userId`, `role`) and a signature — no name, no email, deliberately (Class 11). So on start-up the app must ask the server.

```
App loads
   │
   ├── No token in localStorage?  →  not logged in. Show the login page.
   │
   └── Token found?
         └── GET /api/auth/me
               ├── 200 → here is the user. Logged in.
               └── 401 → the token is expired or rubbish. Clear it.
```

That is exactly why Class 12 built `/auth/me`. Here is where it earns its place.

---

## 20.2 The AuthProvider

```tsx
// webapp/src/context/AuthContext.tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, TOKEN_KEY } from "@/lib/api";
import type { ApiResponse, AuthResponse, User } from "@/types";

interface AuthContextValue {
  user: User | null;
  /** True only while we are checking an existing token on start-up. */
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => void;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone: string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On start-up: if we are holding a token, ask the server who it belongs to.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      setIsLoading(false);
      return;
    }

    api
      .get<ApiResponse<{ user: User }>>("/auth/me")
      .then((res) => setUser(res.data.data.user))
      .catch(() => {
        // Expired or invalid. The response interceptor has already cleared
        // the token; we just make sure our own state agrees.
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  /** Shared by login and register — both return the same { user, token }. */
  function acceptSession(payload: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, payload.token);
    setUser(payload.user);
  }

  async function login(email: string, password: string) {
    const res = await api.post<ApiResponse<AuthResponse>>("/auth/login", {
      email,
      password,
    });
    acceptSession(res.data.data);
  }

  async function register(data: RegisterInput) {
    const res = await api.post<ApiResponse<AuthResponse>>("/auth/register", data);
    acceptSession(res.data.data);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Use the auth state from any component. Throws if used outside the provider. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
```

### `res.data.data` is not a typo

Read it carefully:

```ts
const res = await api.post<ApiResponse<AuthResponse>>("/auth/login", { ... });
acceptSession(res.data.data);
//             │       └── OUR "data" wrapper, from Class 10
//             └────────── Axios's "data" — the response body
```

Axios puts the response body on `res.data`. Our API wraps every success in `{ data: ... }`. So the actual payload is `res.data.data`.

It looks silly and it is worth keeping. The wrapper is why Class 17 could add a `meta` block to list responses without changing their shape, and why four interfaces describe the whole API.

> **If it genuinely bothers you**, unwrap once in the Axios response interceptor. But do it knowingly — the double `data` is a sign your API is consistent, not a sign it is wrong.

### Why `isLoading` must exist

Without it there is a flash of the wrong page on every refresh:

1. App mounts. `user` is `null`.
2. `<ProtectedRoute>` sees no user and redirects to `/login`.
3. `/auth/me` comes back 200.
4. The app is logged in — but the user is now staring at the login page.

`isLoading` starts `true` and nothing decides anything until the check finishes. It is a small flag that prevents a very annoying bug.

### `logout` is a client-side act

```ts
function logout() {
  localStorage.removeItem(TOKEN_KEY);
  setUser(null);
}
```

No API call. Nothing to tell the server.

Because tokens are stateless (Class 11), there is nothing on the server to delete. We throw away our copy — and the token **remains cryptographically valid until it expires**. If somebody had copied it beforehand, it still works.

> **Be honest about this if asked.** "Log out" here means "forget the token locally". Proper revocation needs server-side state — a blacklist, or a `tokenVersion` on the user checked on every request — which is the trade-off we accepted for statelessness. Naming it is worth marks; pretending otherwise is not.

---

## 20.3 The Zod schemas

```ts
// webapp/src/schemas/auth.ts
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be under 50 characters"),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password must be under 72 characters"),
  phone: z
    .string()
    .min(7, "Phone number must be at least 7 characters")
    .max(20, "Phone number must be under 20 characters"),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
```

### Deliberately mirroring the server

Compare with `backend/src/validators/auth.validator.ts`. The rules are the same — 2–50 for a name, 6–72 for a password, 7–20 for a phone.

**That is duplication, and it is correct.** Class 9 explained why:

| | Zod, here | express-validator, there |
| --- | --- | --- |
| Purpose | Instant feedback, no round trip | **Security** |
| Can the user skip it? | **Yes** | No |

The browser copy exists so a typo is caught before a request is sent. The server copy exists because the browser copy can be deleted by anyone with dev tools.

> **Keep them in step.** If the backend ever allows a 100-character name, update both. Rules that drift apart produce the worst kind of bug: the form accepts input that the server then rejects, and the user cannot see why.
>
> Note `loginSchema` only requires the password to be **non-empty** — no length rule, exactly as `loginValidator` does on the server, and for the same reason (Class 9): on login, the only honest answer to a bad password is "invalid email or password".

---

## 20.4 The login page

```tsx
// webapp/src/pages/LoginPage.tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { loginSchema, type LoginValues } from "@/schemas/auth";
import type { ApiError } from "@/types";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    setFormError(null);

    try {
      await login(values.email, values.password);
      navigate("/todos");
    } catch (error: unknown) {
      // The server said no. Show its message, not our own guess.
      if (axios.isAxiosError<ApiError>(error)) {
        setFormError(error.response?.data?.message ?? "Could not log in. Please try again.");
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Log in</CardTitle>
          <CardDescription>Welcome back to your todo list.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" type="email" autoComplete="email" {...register("email")} />
              {errors.email && <FieldError>{errors.email.message}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register("password")}
              />
              {errors.password && <FieldError>{errors.password.message}</FieldError>}
            </Field>

            {/* The server's own message — "Invalid email or password" */}
            {formError && (
              <p role="alert" className="text-destructive text-sm">
                {formError}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Logging in..." : "Log in"}
            </Button>
          </form>

          <p className="text-muted-foreground mt-4 text-center text-sm">
            No account?{" "}
            <Link to="/register" className="underline">
              Register
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
```

### Why a form-level error, not a field-level one

Login failure gets its own `formError` above the button, rather than a message under the email field.

Because of Class 11: the server answers **"Invalid email or password"** on purpose, and does not say which. Putting that under the email input would imply the email was the problem — leaking a hint the backend carefully refused to give. A form-level message matches what the server actually said.

> **`role="alert"`** so a screen reader announces the message when it appears. A failed login that is silent to a screen-reader user is a broken login. Same accessibility habit as React Class 27.

### Small details that matter

- **`noValidate`** turns off the browser's own validation bubbles, so Zod is the only source of messages.
- **`autoComplete="email"` / `"current-password"`** let password managers work properly. Use `"new-password"` on the register form.
- **`disabled={isSubmitting}`** prevents double submission — which on a register form would mean two attempts and a confusing "email already exists".

---

## 20.5 The register page, and server-side field errors

The register form is the same shape with four fields, plus one genuinely new idea.

Your API can reject a field the browser thought was fine — most obviously a duplicate email (Class 10). It answers with the envelope from Class 9:

```json
{
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Please provide a valid email address" }]
}
```

React Hook Form can place those messages for you, with `setError`:

```tsx
// webapp/src/pages/RegisterPage.tsx  (the submit handler)
const {
  register,
  handleSubmit,
  setError,
  formState: { errors, isSubmitting },
} = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

async function onSubmit(values: RegisterValues) {
  setFormError(null);

  try {
    await registerUser(values);
    navigate("/todos");
  } catch (error: unknown) {
    if (!axios.isAxiosError<ApiError>(error)) {
      setFormError("Something went wrong. Please try again.");
      return;
    }

    const body = error.response?.data;

    // Per-field messages from express-validator → under the right input.
    if (body?.errors?.length) {
      body.errors.forEach((item) => {
        setError(item.field as keyof RegisterValues, { message: item.message });
      });
      return;
    }

    // Anything else — e.g. "An account with this email already exists"
    setFormError(body?.message ?? "Could not create your account.");
  }
}
```

**Behaviour:** register with an email already in use and the message appears above the button. Bypass the Zod check (temporarily remove the resolver) and send an invalid email, and the server's message appears **under the email input**.

Those eight lines are the whole reason Class 9 insisted on one consistent error envelope. Because every endpoint answers in the same shape, this handler is written once and works for every form in the app.

> **Why `as keyof RegisterValues`?** The server sends `field` as a plain string, and TypeScript cannot know it names a real form field. The cast is a promise that your Zod schema and your backend validator use the same field names — which is another reason to keep them in step. A safer version would check the name against a list before calling `setError`.
>
> Note the duplicate-email case has **no** `errors` array, because the controller sends only a `message` (Class 10). Hence the two branches.

---

## 20.6 Protecting routes

```tsx
// webapp/src/components/ProtectedRoute.tsx
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import type { ReactNode } from "react";

/**
 * Renders its children only for a logged-in user.
 *
 * This is convenience, NOT security. Every protected endpoint on the server
 * checks the token itself (Class 12) — this only decides what to show.
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Still checking an existing token — decide nothing yet.
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    );
  }

  if (!user) {
    // Remember where they were heading, so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
```

### This is not security

Say it out loud, because it is the most important sentence in the class.

`<ProtectedRoute>` decides what to **render**. Anyone can open dev tools, change React state, and make your app display the todos page. What they cannot do is make the **server** hand over data — because `requireAuth` checks a signed token, and `Todo.find({ owner })` only ever returns their own rows.

> **Front-end route guards are a user-experience feature.** They stop a logged-out visitor seeing a broken page full of failed requests. The actual protection is the eighteen classes of backend work behind them. If a project only has the route guard, it has no security at all — a point worth making explicitly in your defence.

### `replace` and `state`

**`replace`** swaps the current history entry instead of adding one, so the browser Back button does not bounce the user between `/todos` and `/login`.

**`state={{ from: location }}`** remembers the intended destination. Use it in `LoginPage`:

```tsx
const location = useLocation();
const from = (location.state as { from?: Location })?.from?.pathname ?? "/todos";
// then, after a successful login:
navigate(from, { replace: true });
```

So someone who clicks a link to `/profile` while logged out lands on `/profile` after logging in, not on a generic page.

---

## 20.7 Wiring up the routes

```tsx
// webapp/src/App.tsx
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import TodosPage from "@/pages/TodosPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/todos"
            element={
              <ProtectedRoute>
                <TodosPage />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/todos" replace />} />
          <Route path="*" element={<Navigate to="/todos" replace />} />
        </Routes>

        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}
```

> **`AuthProvider` sits inside `BrowserRouter`** because `ProtectedRoute` uses `useLocation`, which needs a router above it. Swap them and you get "useLocation may be used only in the context of a Router".

A placeholder page, replaced in Class 22:

```tsx
// webapp/src/pages/TodosPage.tsx
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

export default function TodosPage() {
  const { user, logout } = useAuth();

  return (
    <div className="mx-auto max-w-2xl p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Todos</h1>
          <p className="text-muted-foreground text-sm">Logged in as {user?.name}</p>
        </div>
        <Button variant="outline" onClick={logout}>
          Log out
        </Button>
      </div>

      <p className="text-muted-foreground mt-8 text-sm">Todos arrive in Class 22.</p>
    </div>
  );
}
```

---

## 20.8 Try it

Run both servers — `npm run dev` in `backend/` and in `webapp/`.

| Step | Expected |
| --- | --- |
| Visit `/todos` logged out | Redirected to `/login` |
| Register a new account | Lands on `/todos`, greeted by name |
| Press **F5** | Brief "Loading...", then still logged in |
| Click **Log out** | Back to `/login` |
| Log in with the wrong password | `Invalid email or password` above the button |
| Register the same email twice | `An account with this email already exists` |
| Submit an empty form | Zod messages under each field, **no request sent** |

That last row is worth checking in the **Network tab**: with an invalid form, there is no request at all. Zod stopped it in the browser — the convenience half of the Class 9 pair.

### Then verify the security half

In dev tools, run:

```js
localStorage.setItem("todo_app_token", "totally.fake.token");
```

Reload.

**Behaviour:** a brief "Loading...", then you are on `/login` with the token gone. `/auth/me` returned 401, the response interceptor cleared it, and the provider's `.catch` set `user` to `null`. Three pieces you wrote separately, cooperating.

Now the real test. Log in properly, then in dev tools delete the token **without reloading** and click something that calls the API.

**Behaviour:** the request goes out with no `Authorization` header, the server answers 401, and the interceptor redirects you to `/login`. The UI thought you were logged in; **the server is the one that decides.** That is the whole point of section 20.6.

Commit:

```bash
git add .
git commit -m "Add auth context, login and register pages, and protected routes"
```

---

## 20.9 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| Flash of the login page on every refresh | No `isLoading` guard | Add it, and return early while it is true |
| `useAuth must be used inside an AuthProvider` | Component outside the provider | Move it inside |
| `useLocation may be used only in the context of a Router` | `AuthProvider` outside `BrowserRouter` | Put the router outermost |
| `Cannot read properties of undefined (reading 'user')` | Forgot one `data` level | It is `res.data.data.user` |
| Logged out immediately after logging in | Token read at module level in `api.ts` | Read it inside the interceptor (Class 19) |
| Server field errors never appear | Not calling `setError` | Loop over `body.errors` |
| `errors` is undefined | Not a validation failure — just `{ message }` | Check `body?.errors?.length` first |
| Back button bounces between pages | Missing `replace` | Add it to `<Navigate>` and `navigate()` |
| Login succeeds but nothing navigates | `navigate` not called, or called before `await` | `await login(...)` first |
| Double registration on a fast double-click | Button not disabled | `disabled={isSubmitting}` |
| Still "logged in" after clearing the token | Component state not cleared | Correct until the next API call — the server decides |

---

## Practice Exercises

1. **Send them back where they were going (10 minutes)** — Implement the `location.state.from` redirect from 20.6. Test it: log out, visit `/todos` directly, log in, and confirm you land on `/todos` rather than a default page. Then add a `/profile` route (empty for now) and test it there too.

2. **A nav bar with the user's name** — Build a small `<Navbar>` showing the app name, the logged-in user's name, and a Log out button, rendered on every protected page. Use `useAuth()`. Confirm it updates immediately after a profile change in Class 21.

3. **Make the error mapping safer** — The `as keyof RegisterValues` cast assumes the server only names real form fields. Rewrite the loop to check the name against a list of known fields first, and send anything unrecognised to `setFormError` instead. Test it by temporarily changing a backend validator to use a field name the form does not have.

4. **Prove the guard is not security** — With the app logged out, open React dev tools and force `ProtectedRoute` to render its children (or temporarily return `children` unconditionally). Confirm the todos page appears, then look at the Network tab. Write a short paragraph on what you could and could not see, and which code actually protected the data.

---

## Key Takeaways

- A token is not a user. On start-up, the app reads the token and asks **`/auth/me`** who it belongs to.
- **`isLoading` must start `true`**, or every refresh flashes the login page before the check finishes.
- `res.data.data` is correct: Axios's `data` plus our `{ data }` wrapper. That wrapper is why adding `meta` to lists cost nothing.
- **Zod in the browser duplicates the server's rules on purpose** — one for experience, one for security. Keep them in step.
- Login failure is a **form-level** error, because the server deliberately refuses to say which field was wrong.
- Map the server's `errors` array onto fields with **`setError`**. One handler works for every form, because every endpoint uses the same envelope.
- **`<ProtectedRoute>` is user experience, not security.** It decides what to render; `requireAuth` and the owner filter decide what data exists.
- Use `replace` on redirects, and `state={{ from: location }}` to return the user to where they were heading.
- **Log out is client-side only.** The token stays valid until it expires — name that limitation rather than hiding it.
- Next class: **Class 21 — Profile, Change & Forgot Password**: the rest of the account screens, including the OTP flow end to end.
