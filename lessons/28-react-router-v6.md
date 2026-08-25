# Class 28: React Router v6

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 27 (Forms with shadcn Field, React Hook Form & Zod — the finished Contact form and the full single-page portfolio)

## What You Will Learn
- Why we use **client-side routing** so pages change instantly with no full reload
- How to install and pin **`react-router-dom@6`**
- The three core pieces: **`<BrowserRouter>`**, **`<Routes>`** and **`<Route>`**
- How to link between pages with **`<Link>`** and highlight the current page with **`<NavLink>`**
- The idea of dynamic URLs like `/product/:id` and reading them with **`useParams`**
- How to build a **shared layout** (Navbar + Footer wrap the routes) and a **`*` 404 page**

---

## 28.1 Why routing? The problem with one big page

Up to now our portfolio has been a **single page**. `App.tsx` renders every section — Hero, About, Skills, Projects, Contact — stacked one after another. That is fine for a portfolio, but real apps have **separate screens**: a home page, a dashboard, a settings page, and so on.

We are about to add a **Dashboard** to our app. We do *not* want the Dashboard sections mixed into the portfolio. We want two clearly separate URLs:

| URL | What the user sees |
|-----|--------------------|
| `/` | The portfolio (Hero, About, Skills, Projects, Contact) |
| `/dashboard` | A dashboard screen (products list — coming next class) |
| anything else | A friendly "404 — page not found" |

**The old way** (plain HTML) would give each screen its own `.html` file. Clicking a link asks the server for a brand-new file, the browser **reloads the whole page**, the screen flashes white, and all your React state is thrown away.

**The React way** is *client-side routing*. Think of your app as a single house with several rooms. Instead of demolishing and rebuilding the house every time you change room, you just **swap the furniture in one room** while the walls (Navbar and Footer) stay put. No reload, no flash, instant.

The tool that does this for React is **React Router**.

---

## 28.2 Install React Router (pin version 6)

Run this in your `my-portfolio` folder:

```bash
npm i react-router-dom@6
```

Notice the `@6`. This **pins** the major version so the API in this lesson matches exactly what you install. React Router changes its API between major versions, and mixing versions is a common source of confusion for beginners.

**Expected behaviour**: npm adds `react-router-dom` to your `package.json` dependencies. You will see a line similar to:

```json
"react-router-dom": "^6.28.0"
```

The exact number may differ — as long as it starts with `6`, you are good.

---

## 28.3 The three core pieces

React Router gives us three tags that always work together:

| Tag | Job | Analogy |
|-----|-----|---------|
| `<BrowserRouter>` | Switches on routing for the whole app (reads the URL) | The mains switch |
| `<Routes>` | Holds all your routes and picks the one that matches | A receptionist |
| `<Route>` | One URL → one component | A single door with a label |

A tiny example (you do **not** need to type this — it just shows the shape):

```tsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/about" element={<AboutPage />} />
  </Routes>
</BrowserRouter>
```

When the URL is `/`, `<Routes>` shows `<HomePage />`. When it is `/about`, it shows `<AboutPage />`. Only **one** route renders at a time — the receptionist sends the visitor to exactly one door.

We will put `<BrowserRouter>` in `main.tsx` (once, at the very top), and `<Routes>` inside `App.tsx`.

---

## 28.4 Move the sections into a page

Right now `App.tsx` renders the five sections directly. For routing, each **screen** should be its own component. So we lift the five portfolio sections into a new **page** component.

Create `src/pages/PortfolioPage.tsx`:

```tsx
import { Hero } from "@/components/sections/Hero"
import { About } from "@/components/sections/About"
import { Skills } from "@/components/sections/Skills"
import { Projects } from "@/components/sections/Projects"
import { Contact } from "@/components/sections/Contact"

export function PortfolioPage() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Contact />
    </>
  )
}
```

Nothing new here — we simply moved the five sections out of `App` and wrapped them in a **Fragment** (`<>…</>`) so we can return them as one group. This is the component that will show at the `/` URL.

---

## 28.5 A placeholder Dashboard page

We will build the real Dashboard next class. For now, create a simple **shell** so the `/dashboard` route has something to show.

Create `src/pages/DashboardPage.tsx`:

```tsx
export function DashboardPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-3 text-muted-foreground">
        Coming in the next class — a live products list powered by an API.
      </p>
    </section>
  )
}
```

**Expected behaviour**: when you visit `/dashboard` later in this lesson, you will see a centred heading and the "coming in the next class" message. That is all we need today.

---

## 28.6 The 404 page (the `*` route)

What if someone types `/dashbored` (a typo) or `/random`? Without a catch-all, they would see a blank screen. We add one special route whose path is `*` — a **wildcard** that matches **anything** the other routes didn't.

Create `src/pages/NotFound.tsx`:

```tsx
import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"

export function NotFound() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">The page you are looking for doesn’t exist.</p>
      <Link to="/" className={buttonVariants()}>Back home</Link>
    </section>
  )
}
```

Notice the `<Link to="/">` at the bottom — that is our first router link. We meet `<Link>` properly in a moment. Put the `*` route **last** in `<Routes>`, because React Router reads routes in order and `*` matches everything.

---

## 28.7 Turn `App.tsx` into the router (with a shared layout)

Here is the clever part. The **Navbar** and **Footer** should appear on *every* page, so we keep them **outside** `<Routes>`. Only the middle bit — the `<main>` — changes per URL. That is our **shared layout**.

Update `src/App.tsx`:

```tsx
import { Routes, Route } from "react-router-dom"
import { Toaster } from "sonner"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { PortfolioPage } from "@/pages/PortfolioPage"
import { DashboardPage } from "@/pages/DashboardPage"
import { NotFound } from "@/pages/NotFound"

export default function App() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toaster richColors position="top-center" />
    </div>
  )
}
```

Read it top to bottom:

- **`<Navbar />`** — always visible (outside `<Routes>`).
- **`<Routes>`** — picks one page based on the URL:
  - `/` → the whole portfolio
  - `/dashboard` → the dashboard shell
  - `*` → the 404 page for anything else
- **`<Footer />`** — always visible.
- **`<Toaster />`** — kept from Class 27 (it stays outside `<Routes>`) so your contact-form success toasts still appear.

The walls (Navbar, Footer) stay; only the room's furniture (the page) swaps.

---

## 28.8 Switch on routing in `main.tsx`

`<Routes>` will not work until routing is switched on. We wrap the whole `<App />` in **`<BrowserRouter>`**. Do this **once**, in `main.tsx` — the mains switch for the whole app.

Your `main.tsx` already wraps `<App />` in `<ThemeProvider>` (the scaffold set that up back in Class 22). We simply add `<BrowserRouter>` **inside** it. Update `src/main.tsx`:

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import "./index.css"
import App from "./App.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>
)
```

**Expected behaviour**: run `npm run dev`. Visit:

- `http://localhost:5173/` → your full portfolio, exactly as before.
- `http://localhost:5173/dashboard` → the "Dashboard — coming in the next class" shell.
- `http://localhost:5173/anything-else` → the 404 page with a "Back home" button.

The Navbar and Footer stay on **all three**. That is the shared layout working.

> **Note on order**: `<BrowserRouter>` goes **above** `<App />`, so everything inside App (including the Navbar's links) can use routing. Next class we will add `QueryClientProvider` for data fetching — it will sit just outside `<BrowserRouter>`.

---

## 28.9 `<Link>` vs `<a>` — never reload again

You might think: "Why not just use a normal `<a href="/dashboard">`?"

Because a plain `<a>` tells the **browser** to fetch a new page — full reload, white flash, state lost. React Router's **`<Link>`** intercepts the click and swaps the page **inside React** instead. Same look, no reload.

| Use | For |
|-----|-----|
| `<Link to="/dashboard">` | Moving **between routes** in your app (no reload) |
| `<a href="https://...">` | Linking to an **external** site (GitHub, LinkedIn) |
| `<a href="#about">` | Scrolling to a **section on the same page** (an anchor) |

So: internal page → `<Link>`; external site or same-page anchor → `<a>`.

### `<NavLink>` — a Link that knows if it's active

`<NavLink>` is a `<Link>` with a superpower: it tells you whether **its** page is the one currently showing, so you can style the active link differently (a common navbar need).

```tsx
<NavLink
  to="/dashboard"
  className={({ isActive }) =>
    isActive ? "text-primary" : "text-muted-foreground"
  }
>
  Dashboard
</NavLink>
```

The `className` becomes a **function** that receives `{ isActive }`. When the user is on `/dashboard`, `isActive` is `true` and the link turns violet (`text-primary`); otherwise it is muted grey. **Try it**: visit `/dashboard` and watch the navbar item change colour.

---

## 28.10 Update the Navbar to its final form

Now we wire our real navbar. Three things to notice:

1. The **brand** on the left becomes `<Link to="/">` — clicking it always takes you home, no reload.
2. A new **`<NavLink to="/dashboard">`** with active styling.
3. The **section links** (`About`, `Skills`, `Projects`, `Contact`) stay as plain `<a href="#…">` — they scroll to sections that only exist on the **home page**. We keep the mobile menu and the `ModeToggle` exactly as before.

Update `src/components/layout/Navbar.tsx`:

```tsx
import { useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { Menu, X } from "lucide-react"
import { navItems } from "@/data/navigation"
import { siteConfig } from "@/data/site"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"

export function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="font-semibold tracking-tight">{siteConfig.name}</Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}
               className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
              {item.label}
            </a>
          ))}
          <NavLink to="/dashboard"
            className={({ isActive }) =>
              `rounded-md px-3 py-2 text-sm ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
            Dashboard
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <a href={siteConfig.resumeUrl} target="_blank" rel="noreferrer"
             className="hidden rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted md:inline-flex">
            Resume
          </a>
          <ModeToggle />
          <Button variant="ghost" size="icon" className="md:hidden"
                  aria-label="Toggle menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav className="border-t bg-background md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setOpen(false)}
                 className="rounded-md px-3 py-2 text-sm hover:bg-muted">{item.label}</a>
            ))}
            <Link to="/dashboard" onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm hover:bg-muted">Dashboard</Link>
            <a href={siteConfig.resumeUrl} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}
               className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">Resume</a>
          </div>
        </nav>
      )}
    </header>
  )
}
```

**Important note about the section links**: `#about`, `#skills`, `#projects` and `#contact` only work on the **home page**, because those sections live inside `PortfolioPage`. If you are on `/dashboard` and click "About", nothing scrolls — there is no About section there. That is expected. A common improvement is to change them to `<Link to="/#about">` so they first go home, then scroll; for now, plain anchors are perfectly fine for a beginner project.

**Expected behaviour**: the brand and Dashboard link never reload the page. The Dashboard item turns violet when you are on `/dashboard`. The mobile menu and theme toggle behave exactly as before.

---

## 28.11 Dynamic URLs and `useParams` (a look ahead)

One more idea, so you recognise it later. Real apps often need URLs like:

```
/product/5
/product/42
/user/nishan
```

The number or name **changes**, but the page is the same shape. You declare a **placeholder** with a colon:

```tsx
<Route path="/product/:id" element={<ProductPage />} />
```

The `:id` part means "any value goes here, and call it `id`". Inside `ProductPage`, you read it with the **`useParams`** hook:

```tsx
import { useParams } from "react-router-dom"

function ProductPage() {
  const { id } = useParams()   // for /product/5, id === "5"
  return <p>Showing product {id}</p>
}
```

So `/product/5` shows "Showing product 5", and `/product/42` shows "Showing product 42" — one route, endless pages. We do not need this in the portfolio yet, but you will use it constantly in bigger apps. **Just remember**: colon in the path → `useParams` in the component.

---

## Where we are

Your `src/` folder now looks like this (new items marked):

```
src/
├── main.tsx                  # now wrapped in <BrowserRouter>
├── App.tsx                   # now holds <Routes> (layout + pages)
├── index.css
├── lib/
│   ├── utils.ts
│   └── mailto.ts
├── types/
│   └── index.ts
├── data/
│   ├── site.ts
│   ├── navigation.ts
│   ├── profile.ts
│   ├── skills.ts
│   └── projects.ts
├── components/
│   ├── ui/                   # button, card, badge, input, textarea, label, field, dropdown-menu…
│   ├── theme-provider.tsx    # from Class 22
│   ├── mode-toggle.tsx       # from Class 22
│   ├── layout/
│   │   ├── Navbar.tsx        # ← updated: <Link> + <NavLink>
│   │   └── Footer.tsx
│   └── sections/
│       ├── Hero.tsx
│       ├── About.tsx
│       ├── Skills.tsx
│       ├── Projects.tsx
│       └── Contact.tsx
└── pages/                    # ← NEW folder
    ├── PortfolioPage.tsx     # ← NEW: the five sections
    ├── DashboardPage.tsx     # ← NEW: placeholder shell
    └── NotFound.tsx          # ← NEW: 404 route
```

---

## Practice Exercises

1. **Prove there is no reload** — Open your app, then open the browser's DevTools **Network** tab and tick "Preserve log". Click between the brand (`/`) and the Dashboard link. Notice that no new HTML document is requested — only React swaps the page. Now compare: temporarily change the Dashboard `<NavLink>` to a plain `<a href="/dashboard">`, click it, and watch the whole page reload (the screen flashes). Change it back to `<NavLink>` afterwards.

2. **Style the 404 more clearly** — In `NotFound.tsx`, add a second line under the message that reads "Check the address, or head back to the home page." Then confirm that visiting any nonsense URL (e.g. `/hello-there`) shows your 404 with the working "Back home" button.

3. **Add a Contact route (optional)** — Create `src/pages/ContactPage.tsx` that renders only the existing `<Contact />` section, add a `<Route path="/contact" element={<ContactPage />} />` to `App.tsx`, and add a `<NavLink to="/contact">` to the navbar. Confirm the active styling turns violet when you are on `/contact`.

4. **Read a param (stretch)** — Add a throwaway `<Route path="/hello/:name" element={<Hello />} />` where `Hello` uses `useParams` to greet the name. Visit `/hello/nishan` and `/hello/asha` and confirm the greeting changes. Delete it once you have seen it work.

---

## Key Takeaways
- **Client-side routing** swaps pages **inside React** — no full reload, no white flash, no lost state.
- Install with `npm i react-router-dom@6`; **pin v6** so the API matches this lesson.
- **`<BrowserRouter>`** (once, in `main.tsx`) switches routing on; **`<Routes>`** picks one **`<Route>`** based on the URL.
- Keep the **Navbar and Footer outside `<Routes>`** so they form a shared layout around every page.
- Use **`<Link>`** / **`<NavLink>`** for internal pages (NavLink gives you `isActive` for active styling); keep plain `<a>` for external sites and same-page `#` anchors.
- A **`*` route placed last** catches unknown URLs and renders your **404** page.
- Dynamic URLs use `/thing/:id`, read inside the component with **`useParams`**.
- Next class: **useEffect, Axios & React Query** — the Dashboard comes alive by fetching a real products list from DummyJSON.
