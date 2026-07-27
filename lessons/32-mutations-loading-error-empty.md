# Class 32: Mutations & Loading / Error / Empty States

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 31 (useEffect, Axios & React Query — the Dashboard already lists products with `useProducts()`)

## What You Will Learn
- The difference between **reading** data (`useQuery`) and **writing** data (`useMutation`).
- How to add and delete products with `useMutation({ mutationFn, onSuccess })`.
- How to refresh a list after a write using `queryClient.invalidateQueries`.
- The **five UI states** every data screen has: idle, loading, error, empty, and data.
- How to build **skeleton loaders**, an **error card with a Retry button**, and an **empty state**.
- How to show success and error **toasts** with `sonner`.

---

## Where We Are

By the end of Class 31 your project looked like this. Today we only touch two files (`src/hooks/use-products.ts` and `src/pages/DashboardPage.tsx`) and add one shadcn component.

```
my-portfolio/
└── src/
    ├── main.tsx            # QueryClientProvider + BrowserRouter + ThemeProvider
    ├── App.tsx             # <Routes>: "/" , "/dashboard" , "*"
    ├── lib/
    │   └── axios.ts        # api (baseURL https://dummyjson.com)
    ├── hooks/
    │   └── use-products.ts # useProducts()  ← we ADD useAddProduct + useDeleteProduct
    ├── components/
    │   └── ui/             # button, card, badge, input, ... ← we ADD skeleton
    └── pages/
        └── DashboardPage.tsx  # ← we UPGRADE to the full version
```

> One more thing you already have from Class 29: a `<Toaster />` mounted once (from the `sonner` package) and `import { toast } from "sonner"`. We reuse that here.

---

## 32.1 Reading vs writing: why `useMutation` exists

In Class 31 we **read** data. `useQuery` fetches a list, caches it, and hands you `data`, `isLoading` and `isError`. It runs automatically when the component appears.

But some actions should **not** run automatically. Adding a product, or deleting one, should only happen when the user clicks a button. These are **writes** (they change data on the server). React Query gives writes their own tool: **`useMutation`**.

Think of it like a shop:

| Action | Tool | Analogy |
| --- | --- | --- |
| Look at the shelves | `useQuery` | Browsing — happens as you walk in |
| Put an item in the basket / take one out | `useMutation` | An action you deliberately trigger |

The shape is different too. A query runs itself; a mutation waits for you to call `.mutate(...)`.

```ts
const mutation = useMutation({
  mutationFn: (title: string) => api.post("/products/add", { title }),
})

// nothing happens until you call this — usually in an onClick:
mutation.mutate("My new product")
```

`mutationFn` is simply **the function that does the write**. React Query then gives you helpers back: `mutation.isPending` (is it running?), `mutation.mutate(...)` (start it), plus `onSuccess`/`onError` callbacks.

---

## 32.2 The stale-list problem, and `invalidateQueries`

Imagine the flow:

1. Your screen shows 12 products (cached by `useProducts()`).
2. You click **Add product**. The server says "done, here is product #101".
3. …but the screen still shows the **old** 12 products. The cache is now **stale** (out of date).

We need to tell React Query: "the products list has changed — please fetch it again." That is exactly what **`invalidateQueries`** does. It marks a cached query as stale so React Query re-runs it in the background.

```ts
const queryClient = useQueryClient()

useMutation({
  mutationFn: (title: string) => api.post("/products/add", { title }),
  onSuccess: () => {
    // "the products list is out of date — refetch it"
    queryClient.invalidateQueries({ queryKey: ["products"] })
  },
})
```

The magic word is the **query key**. `invalidateQueries` finds every query whose key matches `["products"]` and refreshes it. That is why keys matter so much — they are how a mutation "reaches back" and refreshes the right list.

### Query-key factories (briefly)

Typing `["products"]` in five different files is a bug waiting to happen — one typo (`["product"]`) and your refresh silently stops working. The tidy habit is to keep keys in **one small object**, sometimes called a *query-key factory*:

```ts
export const productKeys = {
  all: ["products"] as const,
}
```

Now both the query and the mutation import the **same** `productKeys.all`. No typos, one source of truth. That is all a "factory" means for now — a central place for your keys.

---

## 32.3 Add the mutation hooks

Open `src/hooks/use-products.ts`. You already have `useProducts()`. Add the two mutation hooks below (and the extra imports at the top). Here is the **complete file**:

```ts
// src/hooks/use-products.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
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

// One place for our query keys — import this everywhere.
export const productKeys = {
  all: ["products"] as const,
}

// READ: the list (from Class 31)
export function useProducts() {
  return useQuery({
    queryKey: productKeys.all,
    queryFn: async () => {
      const res = await api.get<ProductsResponse>("/products?limit=12")
      return res.data.products
    },
  })
}

// WRITE: add a product
export function useAddProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (title: string) => {
      const res = await api.post<Product>("/products/add", { title })
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  })
}

// WRITE: delete a product
export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await api.delete<Product>(`/products/${id}`)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  })
}
```

Read it slowly:

- `useQueryClient()` gives us the shared cache manager (`qc`).
- `mutationFn` receives one argument — the `title` to add, or the `id` to delete — and returns a promise.
- `onSuccess` runs **only if the write succeeds**, and it invalidates the list so the screen refreshes.

> **Important — DummyJSON writes are MOCKED.** DummyJSON *pretends* to add and delete. The response looks completely real (you get back a new product with an `id`, or `{ isDeleted: true }`), but the change is **not saved** on their server. So after `invalidateQueries` refetches the list, your new item won't be there and your deleted item will come back. **This is expected and totally fine for learning** — the React code you write is exactly what you'd use against a real backend. Nothing to fix.

---

## 32.4 The five UI states

Any screen that loads data can be in one of **five states**. Beginners often only handle two (loading + data) and their apps feel broken the moment something goes wrong. Handle all five and your app feels professional.

| State | When | What the user sees |
| --- | --- | --- |
| **Idle** | Nothing requested yet | (Rare with `useQuery` — it fetches on mount) |
| **Loading** | Fetching for the first time | Skeleton placeholders |
| **Error** | The request failed | An error message + a **Retry** button |
| **Empty** | Succeeded, but zero results | A friendly "nothing here yet" message |
| **Data** | Succeeded, with results | The list of products |

`useQuery` hands you exactly the booleans you need to tell these apart:

```ts
const { data, isLoading, isError, refetch } = useProducts()
```

- `isLoading` → show **skeletons**.
- `isError` → show the **error card** (and call `refetch()` on Retry).
- `data.length === 0` → show the **empty state**.
- otherwise → show the **data**.

---

## 32.5 Add the Skeleton component

A **skeleton** is a grey placeholder shaped like the content that's coming — the shimmer you see on YouTube or Facebook while things load. It reassures the user something is on the way. Add shadcn's skeleton:

```bash
npx shadcn@latest add skeleton
```

This creates `src/components/ui/skeleton.tsx`. You use it like a `<div>` — give it a size with Tailwind classes and it animates on its own:

```tsx
<Skeleton className="h-40 w-full rounded-xl" />
```

> Try changing `h-40` to `h-24` and watch the placeholder shrink. The `<Skeleton>` is just a styled box.

---

## 32.6 Upgrade `DashboardPage.tsx` to the final version

Now we bring it all together. Replace `src/pages/DashboardPage.tsx` with the full version below. It handles every state and wires up both mutations with toasts.

```tsx
// src/pages/DashboardPage.tsx
import { useState } from "react"
import { toast } from "sonner"
import {
  useProducts,
  useAddProduct,
  useDeleteProduct,
} from "@/hooks/use-products"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function DashboardPage() {
  const { data: products, isLoading, isError, refetch } = useProducts()
  const addProduct = useAddProduct()
  const deleteProduct = useDeleteProduct()

  const [title, setTitle] = useState("")

  function handleAdd() {
    const name = title.trim()
    if (!name) {
      toast.error("Please type a product name first.")
      return
    }
    addProduct.mutate(name, {
      onSuccess: () => {
        toast.success(`Added "${name}" (mocked by DummyJSON).`)
        setTitle("")
      },
      onError: () => toast.error("Sorry, adding the product failed."),
    })
  }

  function handleDelete(id: number, name: string) {
    deleteProduct.mutate(id, {
      onSuccess: () => toast.success(`Deleted "${name}" (mocked).`),
      onError: () => toast.error("Sorry, deleting the product failed."),
    })
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Products Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Data from DummyJSON. Note: adding and deleting are{" "}
          <span className="font-medium text-foreground">mocked</span> — the
          server accepts them but won&rsquo;t truly save, so the list resets on
          refetch.
        </p>
      </header>

      {/* Add product bar */}
      <div className="mb-8 flex gap-2">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New product name…"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Button onClick={handleAdd} disabled={addProduct.isPending}>
          {addProduct.isPending ? "Adding…" : "Add product"}
        </Button>
      </div>

      {/* STATE 1 — Loading: skeleton grid */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-3/4" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-32 w-full rounded-lg" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* STATE 2 — Error: message + Retry */}
      {isError && (
        <Card className="mx-auto max-w-md text-center">
          <CardHeader>
            <CardTitle>Something went wrong</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <p className="text-muted-foreground">
              We couldn&rsquo;t load the products. Please check your connection.
            </p>
            <Button onClick={() => refetch()}>Retry</Button>
          </CardContent>
        </Card>
      )}

      {/* STATE 3 — Empty: nothing to show */}
      {!isLoading && !isError && products?.length === 0 && (
        <Card className="mx-auto max-w-md text-center">
          <CardHeader>
            <CardTitle>No products yet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Add your first product using the box above.
            </p>
          </CardContent>
        </Card>
      )}

      {/* STATE 4 — Data: the grid */}
      {!isLoading && !isError && products && products.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <Card key={p.id} className="overflow-hidden">
              <CardHeader>
                <CardTitle className="line-clamp-1 text-base">
                  {p.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <img
                  src={p.thumbnail}
                  alt={p.title}
                  className="h-32 w-full rounded-lg bg-muted object-cover"
                />
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{p.category}</Badge>
                  <span className="font-semibold">${p.price}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => handleDelete(p.id, p.title)}
                  disabled={deleteProduct.isPending}
                >
                  Delete
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}
```

Run `npm run dev` and visit `/dashboard`. Here is what you should see:

- **On load** — a grid of six grey shimmering cards (the skeletons) for a moment, then the real products.
- **Add** — type a name, click **Add product**; a green toast pops up ("Added …"). The list refetches. Because DummyJSON is mocked, your new item won't appear after the refresh — expected.
- **Delete** — click **Delete** on any card; a toast confirms it. After refetch the card returns (again, mocked).
- **Empty toast test** — click **Add product** with the box empty and you'll get a red toast: "Please type a product name first."

> To see the **error state** on purpose, temporarily break the URL in `src/lib/axios.ts` (e.g. change `dummyjson.com` to `dummyjsonBROKEN.com`), reload, and you'll get the error card. Click **Retry** after fixing it and the list loads. Then change the URL back.

### How the two mutation styles work together

Notice we set `onSuccess` in **two places**:

- In the **hook** (`use-products.ts`) → `invalidateQueries` (always needed, refreshes the list).
- In the **component** (`.mutate(name, { onSuccess, onError })`) → the toast + clearing the input (UI-specific).

Both `onSuccess` callbacks run. Keep *data* concerns (invalidating the cache) in the hook, and *UI* concerns (toasts, resetting inputs) in the component. That separation keeps hooks reusable.

---

## Practice Exercises

1. **Loading feels too fast** — DummyJSON is quick, so you barely see the skeletons. In `useProducts()`'s `queryFn`, add an artificial delay *before* the request:
   `await new Promise((r) => setTimeout(r, 1500))`. Reload and admire your skeleton grid. Remove the delay afterwards.

2. **A better empty state** — Add a small "Add your first product" button *inside* the empty-state card that focuses the input. (Hint: give the `<Input>` a `ref` with `useRef`, and call `ref.current?.focus()` on click.)

3. **Prevent double deletes** — Right now every Delete button disables while *any* delete is pending. Change it so only the card being deleted disables. (Hint: `deleteProduct.variables` holds the `id` currently being deleted — compare it to `p.id`.)

4. **Toast wording** — Change the success toast so it uses the product returned by the server, e.g. `addProduct.mutate(name, { onSuccess: (product) => toast.success(\`Server created id ${product.id}\`) })`. Notice the mutation's `onSuccess` receives the value your `mutationFn` returned.

---

## Key Takeaways
- `useMutation` is for **writes** (add/update/delete); unlike `useQuery`, it only runs when you call `.mutate(...)`.
- `mutationFn` does the actual write; `onSuccess` runs afterwards — use `queryClient.invalidateQueries({ queryKey })` there to refresh the affected list.
- Keep query keys in one small **factory object** (`productKeys.all`) so your query and mutation always agree — no typos.
- Every data screen has **five states**: idle, loading, error, empty, data. Handle all five with skeletons, an error card + `refetch()`, and a friendly empty state.
- Show **toasts** (`toast.success` / `toast.error`) so users get instant feedback on writes.
- Remember DummyJSON's add/delete are **mocked** — the code is correct even though the change doesn't persist.
- Next class: **Class 33 — Deploy!** We run `npm run build`, push the project to GitHub with the `gh` CLI, and put your live portfolio online with Firebase Hosting.
