# Class 30: Mutations & Loading / Error / Empty States

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 29 (useEffect, Axios & React Query — the Dashboard already lists products with `useProducts()`)

## What You Will Learn
- The difference between **reading** data (`useQuery`) and **writing** data (`useMutation`).
- How to add and delete products with `useMutation({ mutationFn, onSuccess })`.
- How to refresh a list after a write with `queryClient.invalidateQueries`.
- The **five UI states** every data screen has: idle, loading, error, empty, data.
- How to build a **skeleton loader**, an **error card with Retry**, and an **empty state**.
- How to show success and error **toasts** with `sonner`.

---

## Where We Are

In Class 29 your Dashboard *read* a list of products with `useProducts()`. Today we let the user *change* that data — add a product, delete a product — and we make the screen look polished while it loads or if something goes wrong.

We only touch **two files** and add **one** shadcn component:

```
my-portfolio/
└── src/
    ├── lib/axios.ts             # api (baseURL https://dummyjson.com)
    ├── hooks/use-products.ts    # ← ADD useAddProduct + useDeleteProduct
    ├── components/ui/           # ← ADD skeleton
    └── pages/DashboardPage.tsx  # ← UPGRADE to the full version
```

> You already mounted a `<Toaster />` once in Class 29 (from the `sonner` package). We reuse it here with `import { toast } from "sonner"`.

---

## 30.1 Queries read, mutations write

In Class 29 you *read* data. `useQuery` fetches a list on its own the moment the component appears, then hands you `data`, `isLoading` and `isError`.

But some actions should **not** run on their own. Adding a product or deleting one should only happen when the user clicks a button. Those are **writes** — they change data on the server. React Query gives writes their own tool: **`useMutation`**.

A simple rule: **queries read, mutations write.**

| Action | Tool | Analogy |
| --- | --- | --- |
| Look at the shelves | `useQuery` | Browsing — happens as you walk in |
| Put something in the basket / take it out | `useMutation` | An action you deliberately trigger |

A query runs itself. A mutation waits until you call `.mutate(...)`:

```ts
const mutation = useMutation({
  mutationFn: (title: string) => api.post("/products/add", { title }),
})

// nothing happens until you call this — usually in an onClick:
mutation.mutate("My new product")
```

`mutationFn` is just **the function that does the write**. In return React Query gives you `mutation.mutate(...)` (start it), `mutation.isPending` (is it running?), and `onSuccess` / `onError` callbacks.

---

## 30.2 `invalidateQueries` = "refresh the list"

Here is a problem. After you add a product:

1. The screen still shows the **old** cached list.
2. The new product is nowhere to be seen.

The cached list is now **stale** (out of date). We need to tell React Query: "the products list changed — fetch it again." That is exactly what **`invalidateQueries`** does. Think of it as a **refresh** button you press in code.

```ts
const queryClient = useQueryClient()

useMutation({
  mutationFn: (title: string) => api.post("/products/add", { title }),
  onSuccess: () => {
    // "the products list is out of date — refresh it"
    queryClient.invalidateQueries({ queryKey: ["products"] })
  },
})
```

The important part is the **query key**. `invalidateQueries` finds every query whose key matches `["products"]` and refreshes it. That is why the mutation and the query must use the **same key** — it is how the write "reaches back" and refreshes the right list.

---

## 30.3 Add the two mutation hooks

Open `src/hooks/use-products.ts`. You already have `useProducts()` from Class 29. Add `useAddProduct` and `useDeleteProduct` (and the two extra imports at the top). Here is the **complete file**:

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

// READ: the list (from Class 29)
export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await api.get<ProductsResponse>("/products?limit=12")
      return res.data.products
    },
  })
}

// WRITE: add a product
export function useAddProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (title: string) => {
      const res = await api.post<Product>("/products/add", { title })
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  })
}

// WRITE: delete a product
export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await api.delete<Product>(`/products/${id}`)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  })
}
```

Read it slowly:

- `useQueryClient()` gives us the shared cache (`queryClient`).
- `mutationFn` receives **one** argument — the `title` to add, or the `id` to delete — and returns a promise.
- `onSuccess` runs **only if the write succeeds**, and it refreshes the list.

> **Important — DummyJSON add/delete are MOCKED.** DummyJSON *pretends* to add and delete. The response looks completely real — you get back a new product with an `id`, or `{ isDeleted: true }` — but the change is **not saved** on their server. So after `invalidateQueries` refetches the list, your new item won't be there and your "deleted" item comes back. **This is expected and perfectly fine for learning.** The React code you write is exactly what you would use against a real backend. Nothing to fix.

---

## 30.4 The five UI states

Any screen that loads data can be in one of **five states**. Beginners often handle only two (loading + data), so their app feels broken the moment anything goes wrong. Handle all five and it feels professional.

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
- `isError` → show the **error card** (call `refetch()` on Retry).
- `data.length === 0` → show the **empty state**.
- otherwise → show the **data**.

---

## 30.5 Add the Skeleton component

A **skeleton** is a grey placeholder shaped like the content that's coming — the shimmer you see on YouTube or Facebook while things load. It reassures the user that something is on the way. Add shadcn's skeleton:

```bash
npx shadcn@latest add skeleton
```

This creates `src/components/ui/skeleton.tsx`. Use it like a `<div>` — give it a size with Tailwind classes and it animates on its own:

```tsx
<Skeleton className="h-40 w-full rounded-xl" />
```

> Try changing `h-40` to `h-24` and watch the placeholder shrink. A `<Skeleton>` is just a styled box.

---

## 30.6 Upgrade `DashboardPage.tsx` to the final version

Now bring it all together. Replace `src/pages/DashboardPage.tsx` with the version below. It handles every state and wires up both mutations with toasts.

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
          Data from DummyJSON. Adding and deleting are{" "}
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

      {/* LOADING — skeleton grid */}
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

      {/* ERROR — message + Retry */}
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

      {/* EMPTY — nothing to show */}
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

      {/* DATA — the grid */}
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

Run `npm run dev` and visit `/dashboard`. You should see:

- **On load** — a grid of six grey shimmering cards (the skeletons) for a moment, then the real products.
- **Add** — type a name and click **Add product**; a green toast pops up. The list refetches. Because DummyJSON is mocked, your new item won't appear after the refresh — expected.
- **Delete** — click **Delete** on any card; a toast confirms it. After refetch the card returns (again, mocked).
- **Empty input test** — click **Add product** with the box empty and you get a red toast: "Please type a product name first."

> To see the **error state** on purpose, temporarily break the URL in `src/lib/axios.ts` (e.g. change `dummyjson.com` to `dummyjsonBROKEN.com`), reload, and the error card appears. Fix the URL, click **Retry**, and the list loads.

---

## 30.7 Two `onSuccess` callbacks working together

Notice we set `onSuccess` in **two** places, and that is on purpose:

- In the **hook** (`use-products.ts`) → `invalidateQueries` — a *data* concern (refresh the list). Always needed.
- In the **component** (`.mutate(name, { onSuccess, onError })`) → the toast and clearing the input — *UI* concerns.

Both callbacks run. Keeping data logic in the hook and UI logic in the component keeps your hooks reusable across pages.

> **One-line mention:** for instant feedback you can also do an *optimistic update* — update the screen before the server replies, then roll back if it fails. That is an advanced topic; the pattern above (refresh after success) is the right default to learn first.

---

## Practice Exercises

1. **Slow the loading down** — DummyJSON is fast, so you barely see the skeletons. In `useProducts()`'s `queryFn`, add an artificial delay *before* the request:
   `await new Promise((r) => setTimeout(r, 1500))`. Reload and admire your skeleton grid, then remove the delay.

2. **Test the error state** — Break the base URL in `src/lib/axios.ts`, reload, confirm the error card appears, click **Retry** (still broken → still error), then fix the URL and Retry again to recover.

3. **Prevent double deletes** — Right now every Delete button disables while *any* delete is pending. Make only the card being deleted disable. (Hint: `deleteProduct.variables` holds the `id` currently being deleted — compare it to `p.id`.)

4. **Nicer success toast** — The mutation's `onSuccess` receives the value your `mutationFn` returned. Change the add toast to use it, e.g. `addProduct.mutate(name, { onSuccess: (product) => toast.success(\`Server created id ${product.id}\`) })`.

---

## Key Takeaways
- **Queries read, mutations write.** `useMutation` only runs when you call `.mutate(...)`.
- `mutationFn` does the write; `onSuccess` runs afterwards — call `queryClient.invalidateQueries({ queryKey })` there to **refresh** the affected list.
- Use the **same query key** in the query and the mutation, or the refresh won't find the list.
- Every data screen has **five states**: idle, loading, error, empty, data. Handle all five with skeletons, an error card + `refetch()`, and a friendly empty state.
- Show **toasts** (`toast.success` / `toast.error`) so users get instant feedback on writes.
- DummyJSON's add/delete are **mocked** — the code is correct even though the change doesn't persist.
- Next class: **Class 31 — Deploy!** We run `npm run build`, push the project to GitHub with the `gh` CLI, and put your live portfolio online with Firebase Hosting.
