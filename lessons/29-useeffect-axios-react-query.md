# Class 29: useEffect, Axios & React Query

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 28 (React Router v6 — you have `/` and `/dashboard` routes and a **Dashboard** link in the Navbar)

## What You Will Learn
- What a **side effect** is, and why it does not belong in the render body.
- How to use `useEffect(fn, [])` — the dependency array and **cleanup**.
- How fetching by hand (loading + error state) quickly gets painful.
- How **React Query** does all that plumbing for you with `useQuery`.
- How to list real products from **DummyJSON** on your `/dashboard` page.

---

## Where we are

Your portfolio already routes between two pages: the home page at `/` and an empty **Dashboard** at `/dashboard` (with a link in the Navbar). Today we bring that Dashboard to life with **real data** fetched from the internet.

We will add three small files and update `main.tsx`:

```
src/
├── main.tsx                 # add QueryClientProvider
├── lib/axios.ts             # NEW — configured Axios instance
├── hooks/use-products.ts    # NEW — useProducts() data hook
└── pages/DashboardPage.tsx  # fill in with a product grid
```

---

## 29.1 What is a side effect?

So far your components have been **pure**: given the same props and state, they always return the same JSX and do nothing else.

A **side effect** is anything a component does that reaches *outside* itself — talking to the network, starting a timer, reading `localStorage`, changing the page title. Think of rendering as **drawing a picture** and a side effect as **posting a letter** while you draw. They are different jobs, so React keeps them apart.

Why not just fetch data straight inside the component body? Because React may run that body many times, and you would fire the request over and over. The tool for side effects is **`useEffect`** — it runs your code *after* React has finished rendering.

---

## 29.2 `useEffect(fn, [])` — the basics

`useEffect` takes two things: a **function** to run, and a **dependency array** that controls *when* it runs.

```tsx
import { useEffect, useState } from "react"

export function Clock() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)

    // cleanup: React runs this when the component leaves the screen
    return () => clearInterval(id)
  }, []) // empty array = run once, after the first render

  return <p className="font-mono">{now.toLocaleTimeString()}</p>
}
```

**Behaviour:** the clock updates every second.

Two things to remember:

| You write | React runs the effect… |
| --- | --- |
| `useEffect(fn, [])` | **once**, after the first render — perfect for "fetch on load" |
| `useEffect(fn, [a])` | after the first render, then **whenever `a` changes** |

**Cleanup:** if your effect *starts* something (a timer, a listener), return a function that *stops* it. React runs that returned function as cleanup when the component leaves the screen. Above, `clearInterval(id)` stops the timer so old timers do not pile up.

> Try deleting the empty array `[]`. Now the effect runs after *every* render — a classic bug. The dependency array matters.

---

## 29.3 Fetching by hand (and why it hurts)

The first thing most beginners write is a fetch inside `useEffect`. Let's fetch some products:

```tsx
import { useEffect, useState } from "react"

interface Product {
  id: number
  title: string
}

export function ManualProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=12")
      .then((res) => res.json())
      .then((data) => setProducts(data.products))
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [])

  if (isLoading) return <p>Loading…</p>
  if (error) return <p>Something went wrong: {error}</p>
  return <p>Loaded {products.length} products.</p>
}
```

**Behaviour:** it works — you see `"Loaded 12 products."`. But look at the cost:

- **Three pieces of state** (`products`, `isLoading`, `error`) hand-managed for one request.
- **No caching** — leave the page and come back, and it fetches everything again.
- **No sharing** — another component needing the same data repeats all of this.
- **No retries** on failure unless you write them yourself.

That's a lot of boilerplate for *every* request in your app. There's a much better way.

---

## 29.4 React Query does all this for you

**React Query** (the `@tanstack/react-query` package) handles the loading, error, caching and sharing for you. You just describe *what* you want — a **key** and a **function that fetches** — and it hands back `data`, `isLoading` and `isError`.

We'll pair it with **Axios**, a small HTTP library that's friendlier than `fetch`. Install both:

```bash
npm i axios @tanstack/react-query
```

### Why Axios over `fetch`?

| | `fetch` | Axios |
| --- | --- | --- |
| Read the JSON | You call `res.json()` yourself | Ready in `res.data` |
| Errors (404/500) | Resolves anyway; you must check `res.ok` | Rejects automatically → your error branch |
| Base URL | Repeat the full URL every time | Set a `baseURL` once |

---

## 29.5 The Axios instance — `src/lib/axios.ts`

Create `src/lib/axios.ts` with one shared instance so we never repeat the full URL:

```ts
import axios from "axios"

export const api = axios.create({
  baseURL: "https://dummyjson.com",
})
```

Now `api.get("/products")` reaches `https://dummyjson.com/products`. **DummyJSON** is a free public placeholder API that returns realistic fake products — ideal for a front-end course with no backend.

---

## 29.6 Provide the QueryClient — `src/main.tsx`

React Query needs one **`QueryClient`** (its cache), shared through a **`QueryClientProvider`** near the top of the app — just like the `ThemeProvider` and `BrowserRouter` you already have.

Your `main.tsx` already wraps the app in `ThemeProvider` (Class 22) and `BrowserRouter` (Class 28). We slot `QueryClientProvider` **between** them:

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "@/components/theme-provider"
import "./index.css"
import App from "./App"

const queryClient = new QueryClient()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
)
```

The nesting reads **ThemeProvider → QueryClientProvider → BrowserRouter → App**. What matters is that `QueryClientProvider` wraps `App`, so any page inside can use React Query.

---

## 29.7 A data hook — `src/hooks/use-products.ts`

We keep fetching logic in a **custom hook** so pages stay tidy. Create `src/hooks/use-products.ts`:

```ts
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/axios"

export interface Product {
  id: number
  title: string
  price: number
  thumbnail: string
  category: string
}

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await api.get("/products?limit=12")
      return res.data.products as Product[]
    },
  })
}
```

`useQuery` needs just two things:

- **`queryKey`** — a unique label for this data (`["products"]`). React Query uses it as a cache address: ask for the same key elsewhere and you get the cached result instantly, with no second request.
- **`queryFn`** — the async function that fetches. It returns exactly the data you want; here we drill into `res.data.products` and return the array.

That's the *entire* replacement for all the boilerplate in section 29.3.

---

## 29.8 Show the products — `src/pages/DashboardPage.tsx`

First add the shadcn components we need (skip any you already have):

```bash
npx shadcn@latest add card badge
```

Now fill in `src/pages/DashboardPage.tsx`. It calls `useProducts()` and renders a responsive grid of cards. For today, loading and error use plain text — we'll polish these next class.

```tsx
import { useProducts } from "@/hooks/use-products"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function DashboardPage() {
  const { data: products, isLoading, isError } = useProducts()

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Products dashboard</h1>
        <p className="text-muted-foreground">
          Live data from the DummyJSON placeholder API.
        </p>
      </header>

      {isLoading && <p className="text-muted-foreground">Loading products…</p>}

      {isError && (
        <p className="text-destructive">
          Sorry — we couldn’t load the products. Please try again.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products?.map((product) => (
          <Card key={product.id} className="overflow-hidden">
            <img
              src={product.thumbnail}
              alt={product.title}
              className="h-40 w-full bg-muted object-cover"
            />
            <CardHeader>
              <CardTitle className="line-clamp-1 text-base">
                {product.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="font-semibold text-primary">
                ${product.price}
              </span>
              <Badge variant="secondary">{product.category}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
```

**Behaviour:** open `http://localhost:5173/dashboard`. You briefly see "Loading products…", then a tidy grid of 12 product cards — each with a thumbnail, a title, a price and a category badge. Notice we wrote **no** `useState` and **no** `useEffect` here: React Query did it all.

> Navigate to `/` and back to `/dashboard`. The cards appear **instantly** with no loading flash — because `queryKey: ["products"]` is cached. That caching is what makes React Query feel so snappy.

---

## Practice Exercises

1. **Read the raw data** — Open `https://dummyjson.com/products?limit=12` in a browser tab and look at the JSON. Find `products`, and inside one product find `thumbnail`, `price` and `category`. Match each field to a line in `use-products.ts`.

2. **Change the limit** — In `use-products.ts`, change `/products?limit=12` to `/products?limit=6`, then `?limit=24`. Reload `/dashboard` and count the cards. What does `limit` do?

3. **Break it on purpose** — Temporarily change the URL to `/prooducts?limit=12` (a typo). Reload and confirm your red error message appears, then fix it. Notice Axios turned the failed request into an error for you.

4. **A tiny timer** — Build a small `Timer` component that uses `useEffect` with `setInterval` to count seconds on screen, returning `clearInterval` as cleanup. Confirm it counts up smoothly.

---

## Key Takeaways
- A **side effect** is any work outside pure rendering (network, timers, storage). `useEffect(fn, [])` runs it once, *after* render; return a **cleanup** function to undo anything you started.
- Fetching by hand with `fetch` + `useEffect` works but forces you to hand-manage loading, errors, caching and sharing.
- **React Query** replaces all that: give it a **`queryKey`** and a **`queryFn`**, and it hands back `data`, `isLoading` and `isError` with free caching.
- **Axios** is friendlier than `fetch`: automatic JSON in `res.data`, automatic error rejection, and a shared `baseURL`.
- A **`QueryClientProvider`** wrapping `App` makes React Query available everywhere; a **custom hook** keeps pages clean.
- Next class: **Class 30 — Mutations & loading/error/empty states**: add and delete products with `useMutation` + cache invalidation, and replace today's plain text with polished skeleton, error and empty states.
