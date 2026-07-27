# Class 31: useEffect, Axios & React Query

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 30 (React Router v6 — you added `/dashboard` and a `DashboardPage` shell)

## What You Will Learn
- What a **side effect** is, and why React keeps them out of the render body.
- How to use `useEffect(fn, deps)` — the dependency array (`[]`, `[a]`, or omitted) and **cleanup** functions.
- How to fetch data the manual way with `useEffect` + `fetch` — and the problems that come with it.
- Why **React Query** is the better way, and why we prefer **Axios** over `fetch`.
- How to set up a `QueryClient` + `QueryClientProvider`, then read data with `useQuery`.
- How to list real products from **DummyJSON** in your `/dashboard` page.

---

## Where we are

Your portfolio now routes between pages. The `src/` tree so far:

```
src/
├── main.tsx                 # QueryClientProvider added THIS class
├── App.tsx                  # <Routes>: "/", "/dashboard", "*"
├── index.css
├── lib/
│   ├── utils.ts
│   ├── mailto.ts
│   └── axios.ts             # NEW this class
├── types/index.ts
├── data/ …
├── hooks/
│   ├── use-local-storage.ts
│   └── use-products.ts      # NEW this class
├── context/theme-context.tsx
├── components/
│   ├── ui/ (button, card, badge, …)
│   ├── layout/ (Navbar, Footer)
│   ├── theme-toggle.tsx
│   └── sections/ …
└── pages/
    ├── PortfolioPage.tsx
    ├── DashboardPage.tsx     # we fill it in THIS class
    └── NotFound.tsx
```

Today we bring the `/dashboard` page to life with real data.

---

## 31.1 What is a side effect?

So far, your components have been **pure**: given the same props and state, they return the same JSX. Nothing else happens.

A **side effect** is anything a component does that reaches *outside* itself while rendering — talking to the network, setting a timer, reading `localStorage`, changing the page title, subscribing to an event. Think of rendering as **drawing a picture**; a side effect is **posting a letter** while you draw. The two jobs are different, so React asks you to keep them separate.

Rendering must stay quick and predictable. If you fetched data directly in the render body, React might run that code many times and you would fire the request over and over. That is exactly what `useEffect` is for: it runs your side-effect code **after** React has finished rendering.

---

## 31.2 `useEffect(fn, deps)` — the basics

`useEffect` takes two things: a **function** to run, and a **dependency array** that controls *when* it runs.

```tsx
import { useEffect, useState } from "react"

export function Clock() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    console.log("Effect ran")
    const id = setInterval(() => setNow(new Date()), 1000)

    // cleanup: React calls this before the next run and on unmount
    return () => clearInterval(id)
  }, []) // empty array = run once, after the first render

  return <p className="font-mono">{now.toLocaleTimeString()}</p>
}
```

**Behaviour:** the clock updates every second. `"Effect ran"` prints **once** in the console (in development you may see it twice — that is React’s Strict Mode double-checking your cleanup; it does not happen in production).

### The dependency array controls timing

| You write | React runs the effect… | Use it for |
| --- | --- | --- |
| `useEffect(fn, [])` | **once**, after the first render | one-off setup: fetch on load, subscribe |
| `useEffect(fn, [a, b])` | after the first render, then **whenever `a` or `b` changes** | react to a changing value (e.g. a search term) |
| `useEffect(fn)` (no array) | after **every** render | almost never — usually a mistake |

> Try changing `[]` to `[now]` in the clock and watch the console. The effect now re-runs every second, creating a new interval each time — a classic bug. The dependency array matters.

### Cleanup functions

If your effect *starts* something (a timer, a subscription, a listener), you must *stop* it. Return a function from the effect and React runs it as **cleanup** — before the effect runs again, and when the component leaves the screen (unmounts). In the clock above, `clearInterval(id)` stops the old timer so timers do not pile up.

---

## 31.3 Fetching data the manual way (and its problems)

Let’s fetch products with plain `fetch` inside `useEffect`. This is the classic pattern every React beginner writes first.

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
    let ignore = false // guards against a race condition

    setIsLoading(true)
    fetch("https://dummyjson.com/products?limit=12")
      .then((res) => {
        if (!res.ok) throw new Error("Request failed")
        return res.json()
      })
      .then((data) => {
        if (!ignore) setProducts(data.products)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })

    return () => {
      ignore = true // if the component re-runs the effect, ignore the old response
    }
  }, [])

  if (isLoading) return <p>Loading…</p>
  if (error) return <p>Something went wrong: {error}</p>
  return <p>Loaded {products.length} products.</p>
}
```

**Behaviour:** it works — you see `"Loaded 12 products."`. But look how much *plumbing* it took:

- **Three pieces of state** (`products`, `isLoading`, `error`) hand-managed for a single request.
- **A race condition** to guard against with `ignore`. If the effect re-runs before the first response arrives, an old, slow response could overwrite a newer one.
- **No caching.** Navigate away and back, and it fetches everything again from scratch.
- **No sharing.** Another component that needs the same products would repeat all of this.
- **No refetching, no retries** on error unless you write them yourself.

That is a lot of code to get right *for every request in your app*. There is a better way.

---

## 31.4 A better way: React Query

**React Query** (the `@tanstack/react-query` package) handles all that plumbing for you. You describe *what* you want — a key and a function that fetches — and it gives you back `data`, `isLoading`, `isError`, caching, background refetching and race-safety for free.

Install it together with Axios:

```bash
npm i axios @tanstack/react-query
```

### Why Axios over `fetch`?

`fetch` is built into the browser and fine for simple calls, but Axios (a small HTTP library) removes friction we would otherwise write by hand:

| | `fetch` | Axios |
| --- | --- | --- |
| Parse JSON | You call `res.json()` yourself | Automatic — `res.data` is ready |
| HTTP errors (404/500) | Resolves anyway; you must check `res.ok` | Rejects automatically → lands in your `catch` |
| Base URL | Repeat the full URL every time | Set a `baseURL` once |
| Timeouts | Not built in | One line |

We will create one configured Axios instance and reuse it everywhere.

---

## 31.5 The Axios instance — `src/lib/axios.ts`

Create `src/lib/axios.ts`:

```ts
import axios from "axios"

export const api = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 10000,
})
```

Now anywhere in the app you can call `api.get("/products")` instead of writing the full URL. Our data comes from **DummyJSON** (`https://dummyjson.com`) — a free public placeholder API that returns realistic fake products, users and posts. It is perfect for a front-end course because we do not need to build a backend.

---

## 31.6 Provide the QueryClient — `src/main.tsx`

React Query needs one **`QueryClient`** (the cache and settings) placed near the top of your app via a **`QueryClientProvider`**, so every component can use it — just like the `ThemeProvider` and `BrowserRouter` you added earlier.

Update `src/main.tsx`:

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import "./index.css"
import App from "./App"
import { ThemeProvider } from "@/context/theme-context"

const queryClient = new QueryClient()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
)
```

The order of the providers does not matter much here — what matters is that `QueryClientProvider` **wraps** `App`, so any page inside can call React Query hooks.

---

## 31.7 A data hook — `src/hooks/use-products.ts`

We keep data-fetching logic in a **custom hook** (like `use-local-storage.ts` from Class 27), so pages stay tidy. Create `src/hooks/use-products.ts`:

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

interface ProductsResponse {
  products: Product[]
  total: number
}

export const productKeys = {
  all: ["products"] as const,
}

export function useProducts() {
  return useQuery({
    queryKey: productKeys.all,
    queryFn: async () => {
      const res = await api.get<ProductsResponse>("/products?limit=12")
      return res.data.products
    },
  })
}
```

Two ideas power `useQuery`:

- **`queryKey`** — a unique label for this data (here `["products"]`). React Query uses it as a cache address: ask for the same key elsewhere and you get the cached result instantly, no second request. We keep keys in a small `productKeys` object so they never drift out of sync (handy next class when we invalidate the cache).
- **`queryFn`** — the async function that actually fetches. It returns the exact data you want to use; here we drill into `res.data.products` and return just the array.

That is the *entire* replacement for all the plumbing in section 31.3.

---

## 31.8 Show the products — `src/pages/DashboardPage.tsx`

First add the shadcn components we need (skip any you already have):

```bash
npx shadcn@latest add card badge
```

Now fill in `src/pages/DashboardPage.tsx`. It calls `useProducts()`, then renders a responsive grid of cards. For today we use plain text for loading and error states — we will polish these next class.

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

**Behaviour:** open `http://localhost:5173/dashboard`. You briefly see “Loading products…”, then a tidy grid of 12 product cards — each with a thumbnail, a title, a violet price and a category badge. Notice we never wrote a single `useState` or `useEffect` here: React Query did it all.

> Try switching your Wi-Fi off and reloading `/dashboard`. After the timeout you should see the red error message — proof your `isError` branch works. Turn Wi-Fi back on and reload to recover.

Because our `queryKey` is cached, navigate to `/` and back to `/dashboard`: the cards appear **instantly** with no visible loading flash. That caching is what makes React Query feel so much snappier than the manual version.

---

## Practice Exercises

1. **Read the raw data** — In a browser tab, open `https://dummyjson.com/products?limit=12` and look at the JSON. Find `products`, `total` and one product’s `thumbnail`, `price` and `category`. Match each field to a line in `use-products.ts`.

2. **A minute counter** — Build a small `Timer` component that uses `useEffect` with `setInterval` to count seconds on screen, and returns a cleanup that calls `clearInterval`. Confirm in the console that removing the component stops the count (no leftover ticking).

3. **Change the limit** — In `use-products.ts`, change `/products?limit=12` to `/products?limit=6`, then to `/products?limit=24`. Reload `/dashboard` and count the cards. What does the `limit` query parameter do?

4. **Break it on purpose** — Temporarily change the URL in `use-products.ts` to `/prooducts?limit=12` (a typo). Reload and confirm your red error message appears. Then fix the typo. Notice Axios turned the failed request into an error for you automatically.

---

## Key Takeaways
- A **side effect** is any work outside pure rendering (network, timers, storage). `useEffect(fn, deps)` runs it *after* render.
- The **dependency array** controls timing: `[]` = once, `[a]` = when `a` changes, omitted = every render. Return a **cleanup** function to undo anything you started.
- Fetching manually with `fetch` + `useEffect` works but forces you to hand-manage loading, errors, races, caching and sharing.
- **React Query** replaces all that plumbing. You give it a **`queryKey`** and a **`queryFn`**; it gives back `data`, `isLoading`, `isError` and free caching.
- **Axios** removes friction over `fetch`: automatic JSON, automatic HTTP-error rejection, and a shared `baseURL`.
- A **`QueryClientProvider`** wrapping `App` makes React Query available everywhere; a custom hook keeps pages clean.
- Next class: **Class 32 — Mutations & loading/error/empty states**: add and delete products with `useMutation` + cache invalidation, and replace today’s plain text with polished skeletons, retry and empty states.
