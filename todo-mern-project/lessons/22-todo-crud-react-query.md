# Class 22: Todo CRUD with React Query

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 21 (all the account screens work)

## What You Will Learn

- Setting up **React Query**, and what it does that `useState` + `useEffect` cannot.
- **Query keys** that include your filters — and why that one detail makes caching work.
- **`useMutation`** plus **`invalidateQueries`**, so the list refreshes itself.
- Wiring filters, search and pagination to the `meta` block from Class 17.
- **Loading, error and empty states** that are not an afterthought.

---

## Where we are

`TodosPage` is a placeholder. The five todo endpoints from Classes 16–17 have no interface.

```
webapp/src/
├── main.tsx                      # + QueryClientProvider
├── hooks/useTodos.ts             # NEW — all five endpoints
├── schemas/todo.ts               # NEW
├── pages/TodosPage.tsx           # the real thing
└── components/
    ├── TodoCard.tsx              # NEW
    ├── TodoFormDialog.tsx        # NEW — create and edit
    └── TodoFilters.tsx           # NEW
```

> **Revisit if needed:** React Class 29 (`useQuery`), Class 30 (`useMutation`, loading/error/empty states).

---

## 22.1 Why React Query

You could do this with what you already know:

```tsx
// The manual way — correct, and about to get painful
const [todos, setTodos] = useState<Todo[]>([]);
const [isLoading, setIsLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  api.get("/todos")
    .then((res) => setTodos(res.data.data))
    .catch((err) => setError(err.message))
    .finally(() => setIsLoading(false));
}, []);
```

Three state variables for one list. Then the questions start:

- After creating a todo, how does the list update? Refetch by hand, or splice it in?
- Two components need the todos. Two fetches, or lift the state up?
- The user changes a filter. Refetch — and show a spinner over the old data, or blank the screen?
- They navigate away and back. Fetch again from scratch, or show what you had?
- Their laptop was asleep for an hour. Is the data stale?

Every one of those is answerable with `useState`, and the answers add up to several hundred lines of cache management you did not set out to write.

**React Query is that code, already written.** You describe *what* to fetch and it handles caching, refetching, loading and error states, and keeping multiple components in step.

> **The important distinction: server state is not UI state.** Whether a dialog is open is UI state — it belongs to your component, and `useState` is perfect. A list of todos is **server state**: it lives in a database, somebody else may have changed it, and your copy is only ever a cache. React Query exists to manage copies of somebody else's data. Reach for `useState` for the dialog; reach for React Query for the todos.

### Setup

```tsx
// webapp/src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Treat data as fresh for 30 seconds before considering a refetch.
      staleTime: 30_000,
      // Do not retry a 4xx — a 401 or 403 will not succeed on a second try.
      retry: (failureCount, error) => {
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status && status >= 400 && status < 500) return false;
        return failureCount < 2;
      },
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);
```

Two defaults worth setting deliberately.

**`staleTime: 30_000`** — React Query's default is `0`, meaning data is stale the instant it arrives, so it refetches whenever a component remounts or the window regains focus. Correct for a live dashboard; excessive for a todo list. Thirty seconds is a sensible compromise.

**The `retry` rule** matters more. By default React Query retries a failed query three times. For a network blip that is helpful. For a **401** it is actively harmful: three doomed requests, three trips through your response interceptor (Class 19), and a redirect that takes three times longer than it should. A 4xx means *you* were wrong — retrying changes nothing.

---

## 22.2 Query keys, and the one detail that matters

A **query key** is how React Query identifies a cached result. Get it wrong and everything else misbehaves.

```ts
// webapp/src/hooks/useTodos.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiResponse, PaginatedResponse, Todo } from "@/types";

export interface TodoFilters {
  completed?: boolean;
  priority?: "low" | "medium" | "high";
  search?: string;
  sort?: "newest" | "oldest" | "priority";
  page?: number;
  limit?: number;
}

/**
 * All todo query keys in one place.
 *
 * The filters are PART of the key, so each combination is cached separately
 * and changing a filter is a new query — not a mutation of an existing one.
 */
export const todoKeys = {
  all: ["todos"] as const,
  list: (filters: TodoFilters) => [...todoKeys.all, "list", filters] as const,
  detail: (id: string) => [...todoKeys.all, "detail", id] as const,
};

export function useTodos(filters: TodoFilters) {
  return useQuery({
    queryKey: todoKeys.list(filters),
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Todo>>("/todos", { params: filters });
      return res.data;   // { data, meta }
    },
    // Keep showing the previous page while the next one loads.
    placeholderData: (previous) => previous,
  });
}
```

### Why the filters must be in the key

Imagine the key were just `["todos"]`.

The user searches for "milk". React Query looks up `["todos"]`, finds the unfiltered list in the cache, and shows that — the wrong results. Or it refetches and overwrites the unfiltered cache with search results, so clearing the search shows milk todos until something else happens.

With the filters in the key, `{ search: "milk" }` and `{}` are **different queries** with different caches. Switch back and the previous result is already there, instantly.

> **The rule: everything that changes the response belongs in the key.** Page number, search text, sort order, filters. A key is the identity of a result, so two requests that would return different things must have different keys.

### `params: filters`

```ts
api.get("/todos", { params: filters })
```

Axios builds the query string for you, and **omits `undefined` values**. So `{ page: 2, search: undefined }` becomes `?page=2` — no empty `&search=`, which Class 17's validator would have rejected.

### `placeholderData` stops the flicker

Without it, changing page unmounts the list, shows a spinner, and remounts it — the layout jumps and the eye loses its place. With `placeholderData: (previous) => previous`, the old page stays visible while the new one loads, and you can dim it slightly using `isFetching`. Small change; the app feels twice as solid.

---

## 22.3 Mutations

A **mutation** is anything that changes data. The pattern is identical for all four.

```ts
// webapp/src/hooks/useTodos.ts  (continued)

export interface TodoInput {
  title: string;
  description?: string;
  priority: "low" | "medium" | "high";
}

export function useCreateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TodoInput) => {
      const res = await api.post<ApiResponse<Todo>>("/todos", input);
      return res.data.data;
    },
    onSuccess: () => {
      // Every cached todo list is now out of date. Throw them all away and
      // let the ones on screen refetch.
      queryClient.invalidateQueries({ queryKey: todoKeys.all });
    },
  });
}

export function useUpdateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...input }: Partial<TodoInput> & { id: string; completed?: boolean }) => {
      const res = await api.put<ApiResponse<Todo>>(`/todos/${id}`, input);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todoKeys.all });
    },
  });
}

export function useDeleteTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    // DELETE answers 204 with an empty body (Class 17) — nothing to return.
    mutationFn: async (id: string) => {
      await api.delete(`/todos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todoKeys.all });
    },
  });
}
```

### `invalidateQueries` is the whole trick

```ts
queryClient.invalidateQueries({ queryKey: todoKeys.all });
```

`todoKeys.all` is `["todos"]`, and invalidation matches by **prefix** — so this marks *every* todo query stale, whatever its filters or page. Anything currently on screen refetches; anything cached but unmounted is simply discarded.

This is why `todoKeys` is structured as it is. One call, and every list in the app is correct again. No manual splicing into arrays, no working out which page a new todo should appear on, no bugs where one component updates and another does not.

> **Why not update the cache by hand?** You can — `setQueryData` — and it is faster. But you must then replicate the server's logic in the browser: does this new todo belong on the current page? Does it match the active search? Does it change `totalPages`? Get any of it wrong and the UI disagrees with the database. **Invalidating is correct by construction**, and one extra request is a fair price. Optimistic updates are a genuine optimisation for later — exercise 4.

### `Partial<TodoInput>` on update

Our `PUT` accepts any subset of fields (Class 17's `!== undefined` checks), so the type reflects that. It is what lets one hook serve both "edit the title" and "tick the checkbox":

```ts
updateTodo.mutate({ id, completed: !todo.completed });
updateTodo.mutate({ id, title: "New title", priority: "high" });
```

---

## 22.4 The page

```tsx
// webapp/src/pages/TodosPage.tsx  (the core)
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import TodoCard from "@/components/TodoCard";
import TodoFilters from "@/components/TodoFilters";
import TodoFormDialog from "@/components/TodoFormDialog";
import { useTodos, type TodoFilters as Filters } from "@/hooks/useTodos";

export default function TodosPage() {
  const [filters, setFilters] = useState<Filters>({ page: 1, limit: 10, sort: "newest" });
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data, isPending, isError, error, isFetching, refetch } = useTodos(filters);

  const todos = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Todos</h1>
        <Button onClick={() => setIsCreateOpen(true)}>New todo</Button>
      </div>

      <TodoFilters
        filters={filters}
        // Any filter change resets to page 1 — otherwise you can land on
        // page 3 of a 1-page result and see nothing at all.
        onChange={(next) => setFilters({ ...filters, ...next, page: 1 })}
      />

      {/* 1. First load — no data at all yet */}
      {isPending && (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      )}

      {/* 2. It failed */}
      {isError && (
        <div className="border-destructive/50 rounded-lg border p-6 text-center">
          <p className="text-destructive text-sm">
            {(error as Error).message || "Could not load your todos."}
          </p>
          <Button variant="outline" className="mt-3" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}

      {/* 3. It worked, and there is genuinely nothing */}
      {!isPending && !isError && todos.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">
            {hasActiveFilters(filters) ? "Nothing matches those filters" : "No todos yet"}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            {hasActiveFilters(filters)
              ? "Try clearing the search or the priority filter."
              : "Create your first todo to get started."}
          </p>
        </div>
      )}

      {/* 4. Data */}
      {todos.length > 0 && (
        <div className={isFetching ? "space-y-3 opacity-60 transition-opacity" : "space-y-3"}>
          {todos.map((todo) => (
            <TodoCard key={todo._id} todo={todo} />
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            disabled={!meta.hasPrevPage}
            onClick={() => setFilters({ ...filters, page: meta.page - 1 })}
          >
            Previous
          </Button>

          <span className="text-muted-foreground text-sm">
            Page {meta.page} of {meta.totalPages} · {meta.total} total
          </span>

          <Button
            variant="outline"
            disabled={!meta.hasNextPage}
            onClick={() => setFilters({ ...filters, page: meta.page + 1 })}
          >
            Next
          </Button>
        </div>
      )}

      <TodoFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </div>
  );
}

function hasActiveFilters(filters: Filters): boolean {
  return Boolean(filters.search || filters.priority || filters.completed !== undefined);
}
```

### The four states, properly

React Class 30 made this point and it is worth repeating, because skipping it is the single clearest difference between a student project and a finished one.

| State | Condition | What the user sees |
| --- | --- | --- |
| **Loading** | `isPending` | Skeletons shaped like the content |
| **Error** | `isError` | What went wrong, and a retry button |
| **Empty** | Success, `length === 0` | An explanation, and what to do next |
| **Data** | `length > 0` | The list |

Two details that are easy to get wrong:

**`isPending`, not `isLoading`.** In React Query v5, `isPending` means "there is no data yet". `isFetching` means "a request is in flight" — which is also true while refetching in the background, when you already have perfectly good data to show. Using the wrong one makes the whole list flash a skeleton every time somebody types in the search box.

**The empty state changes its message.** "No todos yet" and "Nothing matches those filters" are completely different situations. Showing "No todos yet" to somebody who has thirty todos and an active search is confusing, and they will assume the app has lost their data.

### Resetting the page on filter change

```tsx
onChange={(next) => setFilters({ ...filters, ...next, page: 1 })}
```

Without `page: 1`, this happens: the user is on page 3, types a search matching two todos, and the API is asked for page 3 of a 1-page result. It correctly returns an empty array, and the user sees "nothing matches" for a search that has two results.

Always jump to page 1 when the filter set changes.

---

## 22.5 The card, and the toggle

```tsx
// webapp/src/components/TodoCard.tsx  (the essentials)
export default function TodoCard({ todo }: { todo: Todo }) {
  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  function toggle() {
    updateTodo.mutate(
      { id: todo._id, completed: !todo.completed },
      {
        onError: () => toast.error("Could not update that todo"),
      }
    );
  }

  function remove() {
    deleteTodo.mutate(todo._id, {
      onSuccess: () => {
        setIsConfirmOpen(false);
        toast.success("Todo deleted");
      },
      onError: () => toast.error("Could not delete that todo"),
    });
  }

  return (
    <div className="flex items-start gap-3 rounded-lg border p-4">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={toggle}
        disabled={updateTodo.isPending}
        className="mt-1"
        aria-label={`Mark "${todo.title}" as ${todo.completed ? "not done" : "done"}`}
      />

      <div className="min-w-0 flex-1">
        <p className={todo.completed ? "text-muted-foreground line-through" : "font-medium"}>
          {todo.title}
        </p>
        {todo.description && (
          <p className="text-muted-foreground mt-1 text-sm">{todo.description}</p>
        )}
        <Badge variant="outline" className="mt-2">
          {todo.priority}
        </Badge>
      </div>

      <div className="flex gap-1">
        <Button variant="ghost" size="sm" onClick={() => setIsEditOpen(true)}>
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsConfirmOpen(true)}
          disabled={deleteTodo.isPending}
        >
          Delete
        </Button>
      </div>

      <TodoFormDialog open={isEditOpen} onOpenChange={setIsEditOpen} todo={todo} />
      {/* A Dialog asking "Delete this todo?" with Cancel and Delete */}
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        onConfirm={remove}
        isPending={deleteTodo.isPending}
      />
    </div>
  );
}
```

### `!todo.completed` is why Class 17 mattered

```ts
updateTodo.mutate({ id: todo._id, completed: !todo.completed });
```

When a completed todo is un-ticked, this sends `{"completed": false}`.

Class 17 used `if (completed !== undefined)` precisely so that works. With the truthiness version, `false` would have been silently ignored and this checkbox would tick but never un-tick. **If un-ticking does nothing, that backend line is why** — a bug that reports as "the front end is broken" when the fault is twelve files away.

### A confirm dialog, not `window.confirm`

Delete asks first. Use a shadcn `Dialog` rather than `window.confirm` — and note the warning in this course's own guidance: a native browser dialog **blocks everything**, which matters for automated testing and looks out of place.

> **No undo.** Class 17 chose a hard delete, so the confirm step is the only protection the user has. That is the trade-off made visible: a soft delete would allow an "Undo" toast instead, which is nicer. Name it in your defence.

### Accessible labels

```tsx
aria-label={`Mark "${todo.title}" as ${todo.completed ? "not done" : "done"}`}
```

A bare checkbox announces itself as "checkbox, unchecked" with no indication of what it controls. On a page of ten identical checkboxes, that is unusable with a screen reader. One template string fixes it.

---

## 22.6 The form dialog, for both create and edit

One component, two jobs — decided by whether a `todo` prop was passed:

```tsx
// webapp/src/components/TodoFormDialog.tsx  (the core)
export default function TodoFormDialog({
  open,
  onOpenChange,
  todo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  todo?: Todo;
}) {
  const isEdit = Boolean(todo);
  const createTodo = useCreateTodo();
  const updateTodo = useUpdateTodo();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TodoValues>({
    resolver: zodResolver(todoSchema),
    defaultValues: {
      title: todo?.title ?? "",
      description: todo?.description ?? "",
      priority: todo?.priority ?? "medium",
    },
  });

  async function onSubmit(values: TodoValues) {
    try {
      if (isEdit && todo) {
        await updateTodo.mutateAsync({ id: todo._id, ...values });
        toast.success("Todo updated");
      } else {
        await createTodo.mutateAsync(values);
        toast.success("Todo created");
      }

      reset();
      onOpenChange(false);
    } catch (error: unknown) {
      if (!axios.isAxiosError<ApiError>(error)) {
        toast.error("Something went wrong");
        return;
      }

      const body = error.response?.data;

      // Per-field messages from express-validator — the same handler as Class 20.
      if (body?.errors?.length) {
        body.errors.forEach((item) => {
          setError(item.field as keyof TodoValues, { message: item.message });
        });
        return;
      }

      toast.error(body?.message ?? "Something went wrong");
    }
  }

  // ... Dialog with Field/Input for title, Textarea for description,
  //     and a Select for priority wired through <Controller>
}
```

### `mutateAsync`, not `mutate`

| | `mutate` | `mutateAsync` |
| --- | --- | --- |
| Returns | nothing | a Promise |
| Errors | only in `onError` | **throwable, so `try`/`catch` works** |

We need `mutateAsync` here because the error must be caught in order to call `setError` and place server messages under the right fields. `mutate` with callbacks is fine for the checkbox toggle, where a toast is the whole response.

### `<Controller>` for the Select

`register` works for native inputs because they emit standard DOM events. A shadcn `Select` is a custom component with its own `value`/`onValueChange` API, so it needs `<Controller>`:

```tsx
<Controller
  name="priority"
  control={control}
  render={({ field }) => (
    <Select value={field.value} onValueChange={field.onChange}>
      {/* SelectTrigger, SelectContent, SelectItem ... */}
    </Select>
  )}
/>
```

This is exactly the pattern from React Class 27 — `register` for inputs, `<Controller>` for anything custom.

### The Zod schema

```ts
// webapp/src/schemas/todo.ts
import { z } from "zod";

export const todoSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be under 100 characters"),
  description: z.string().max(500, "Description must be under 500 characters").optional(),
  priority: z.enum(["low", "medium", "high"]),
});

export type TodoValues = z.infer<typeof todoSchema>;
```

The same numbers as `backend/src/validators/todo.validator.ts`, duplicated on purpose, for the reason Class 9 gave and Class 20 repeated.

---

## 22.7 Try it

Both servers running, logged in.

| Step | Expected |
| --- | --- |
| Open `/todos` fresh | Skeletons, then your list (or the empty state) |
| Create a todo | Dialog closes, toast, **the list updates with no refresh** |
| Tick a todo | Title goes struck-through and grey |
| **Un-tick it** | It goes back. If not, see 22.5 |
| Edit the title | Dialog pre-filled; saving updates the card |
| Delete | Confirm dialog, then the todo disappears |
| Type "milk" in search | The list narrows. Try `MILK` too |
| Set priority to High | Only high-priority todos |
| Create 15 todos | Pagination appears |
| Page 2, then search | **Back on page 1** with correct results |
| Submit a 2-character title | Zod error, **no request sent** |

### Watch the cache work

Open the **Network** tab:

1. Load `/todos` → one request.
2. Search "milk" → one request.
3. Clear the search → **no request**. The unfiltered result is still cached.
4. Search "milk" again → **no request**.

That is the query key doing its job. Four interactions, two requests.

Then test `staleTime`: wait 30 seconds, switch to another browser tab and back.

**Behaviour:** a background refetch. The list does not flicker, because `isFetching` only dims it — you have data, so there is no reason to show a skeleton.

### And the ownership rule, from the UI

The real proof that eighteen classes of backend work paid off.

1. Note the `_id` of one of your todos (Network tab, or Atlas).
2. Log out, register a **second** account, log in.
3. **Behaviour:** an empty list. None of the first user's todos.
4. In the console: `await api.get("/todos/<first-user-todo-id>")`

**Behaviour:** a **403**, and — importantly — **you are not logged out**. Class 19's interceptor only reacts to 401.

Your front end never checks ownership. It does not have to. The server does, on every single request, and that is the only place it can be done safely.

Commit:

```bash
git add .
git commit -m "Add todo CRUD with React Query, filters and pagination"
```

---

## 22.8 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| List does not update after create | No `invalidateQueries` | Add it in `onSuccess` |
| Search shows the wrong results | Filters missing from the query key | `todoKeys.list(filters)` |
| Skeleton flashes on every keystroke | Using `isFetching` for the loading state | Use `isPending`; dim with `isFetching` |
| Un-ticking does nothing | Backend truthiness check | `if (completed !== undefined)` (Class 17) |
| Empty list after searching from page 3 | Page not reset | Set `page: 1` on filter change |
| Four requests on one failed call | Default retry | Do not retry 4xx |
| `No QueryClient set` | Provider missing | Wrap `<App />` in `QueryClientProvider` |
| Select always empty | `register` on a custom component | Use `<Controller>` |
| Server field errors not shown | Using `mutate` instead of `mutateAsync` | Switch, and `try`/`catch` |
| Edit dialog opens blank | `defaultValues` read before `todo` arrived | Key the dialog on `todo._id`, or `reset()` in an effect |
| `?search=` sent when empty | Passing `""` instead of `undefined` | Axios omits `undefined` only |
| 401 and everything logs out | Token expired | Correct behaviour. Log in again |

---

## Practice Exercises

1. **Put filters in the URL (20 minutes)** — Replace `useState` for filters with `useSearchParams` from React Router, so `/todos?search=milk&page=2` is shareable and survives a refresh. Confirm the Back button moves through filter states. Explain in one sentence why the query key still works unchanged.

2. **Debounce the search** — Typing "milk" currently fires four requests. Add a 300 ms debounce with `useState` + `useEffect` + `setTimeout`, so only the final value reaches the query key. Count the requests in the Network tab before and after.

3. **A count badge per filter** — Show the total for each priority next to the filter buttons, e.g. "High (3)". Use `useQueries` or three small `useQuery` calls with distinct keys. Then write one sentence on why adding a `GET /api/todos/stats` endpoint to the backend would be better than three requests.

4. **Optimistic toggle** — Make the checkbox feel instant: in `useUpdateTodo`, add `onMutate` to update the cache with `setQueryData` before the request, keep the previous value, and roll it back in `onError`. Test it by stopping your backend mid-click. Then write two sentences on what you gained and what new way to be wrong you introduced.

---

## Key Takeaways

- **Server state is not UI state.** React Query manages copies of somebody else's data; `useState` is still right for whether a dialog is open.
- **Everything that changes the response belongs in the query key** — filters, search, sort, page. This is what makes the cache correct rather than merely fast.
- `invalidateQueries({ queryKey: ["todos"] })` matches by **prefix**, so one call refreshes every list in the app. Correct by construction, unlike editing the cache by hand.
- Use **`isPending`** for "no data yet" and **`isFetching`** to dim a background refetch. Confusing them makes the list flash on every keystroke.
- **Do not retry 4xx.** A 401 will not succeed on the second attempt, and retrying just delays the redirect.
- Build **all four states** — loading, error, empty, data — and make the empty state say *why* it is empty.
- **Reset to page 1 whenever filters change**, or you will show "nothing found" for a search that has results.
- `mutateAsync` throws, so `try`/`catch` can place server field errors. `mutate` with callbacks is fine when a toast is the whole response.
- `register` for native inputs, **`<Controller>`** for custom components like `Select`.
- The front end never checks ownership — **the server does, on every request.** Your UI only decides what to show.
- Next class: **Class 23 — Deploy the Web App**: the last step, and the full stack goes live.
