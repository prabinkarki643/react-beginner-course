# Class 18: Modern JavaScript — Modules, Async & Fetch

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 17 — DOM & events

This is our final pure-JavaScript class, and it is a big one. First we meet the small modern features that appear on **every page of React code**: template literals, optional chaining, nullish coalescing, and short-circuit tricks. Then we learn to split code across files with **modules**. Finally we open the door to the wider internet and fetch real data from a public API — exactly how React apps load their data.

## What You Will Learn
- Template literals, optional chaining `?.`, nullish coalescing `??`, short-circuit `&&` / `||`
- Splitting code with `import` / `export` and `<script type="module">`
- Synchronous vs asynchronous code, and what a Promise is
- `async` / `await` with `try` / `catch`
- The `fetch` API: parsing JSON and handling HTTP errors from JSONPlaceholder

---

## 18.1 Template literals

You already joined strings with `+`. Template literals use backticks (`` ` ``) and `${ }` to **embed values** directly.

```js
const name = "Aarya";
const marks = 78;

const message = `Hi ${name}, you scored ${marks}/100.`;
console.log(message); // "Hi Aarya, you scored 78/100."
```

Any expression works inside `${ }`, and backticks allow real multi-line strings:

```js
const a = 5, b = 3;
console.log(`Sum: ${a + b}`);                 // "Sum: 8"
console.log(`Bigger: ${a > b ? "a" : "b"}`);  // "Bigger: a"

const html = `
    <article>
        <h2>${name}'s notes</h2>
        <p>Marks: ${marks}/100</p>
    </article>
`;
console.log(html); // real line breaks, no "\n" needed
```

From now on, prefer template literals almost everywhere. In React they are used constantly to build class names, URLs, and messages.

---

## 18.2 Optional chaining `?.`

Reading a nested property on something that might be missing used to crash:

```js
const user = { name: "Aarya" }; // no address
console.log(user.address.city); // TypeError: Cannot read properties of undefined
```

Optional chaining `?.` fixes this. If anything to its left is `null` or `undefined`, the whole expression short-circuits to `undefined` instead of crashing.

```js
const user = { name: "Aarya" };
console.log(user?.address?.city); // undefined  (no error!)
console.log(user?.name);          // "Aarya"
```

It also works on methods and arrays:

```js
const obj = {};
obj.greet?.();          // undefined — only calls greet if it exists

const list = null;
console.log(list?.[0]); // undefined — no error
```

Use `?.` whenever a value **might** be missing — typically data from an API, React props, or user input.

---

## 18.3 Nullish coalescing `??`

`??` returns the **right-hand** value if the left is `null` or `undefined`, otherwise it returns the left.

```js
const a = null;
console.log(a ?? "default"); // "default"

const c = "Aarya";
console.log(c ?? "default"); // "Aarya"
```

### `??` vs `||` — the important difference

`||` falls back when the left is **falsy** (which includes `0`, `""`, `false`). `??` only falls back for `null` or `undefined`.

```js
const score = 0;
console.log(score || 10); // 10  ← whoops! 0 is falsy, so the fallback wins
console.log(score ?? 10); // 0   ← what we usually want
```

This matters hugely for prices, counts, and "the user genuinely typed 0" cases. Combine `?.` and `??` for a classic one-liner:

```js
const user = { settings: null };
const theme = user?.settings?.theme ?? "light";
console.log(theme); // "light"
```

"Read `theme` if it exists at all levels, otherwise default to `'light'`." One line replaces about eight lines of older code.

---

## 18.4 Short-circuit evaluation

`&&` and `||` do not return strictly `true`/`false` — they return one of their **operands** and stop as soon as the answer is known.

```js
// && returns the first falsy value, or the last value
console.log(true && "hi");  // "hi"
console.log(0 && "b");      // 0  (stops early)

// || returns the first truthy value, or the last value
console.log(false || "fallback"); // "fallback"
console.log("a" || "b");          // "a"
```

This enables concise conditional patterns:

```js
const isAdmin = true;
isAdmin && console.log("Welcome, admin"); // runs only if isAdmin is truthy
```

You will see this exact shape all over React:

```tsx
{isLoggedIn && <Dashboard />}
```

---

## 18.5 Splitting code across files: ES modules

Until now every project had one `app.js`. Real projects split code into many files, each doing one job. JavaScript's official answer is **ES modules**: each file chooses what it shares.

### `<script type="module">`

Module files must be loaded with `type="module"`:

```html
<script type="module" src="app.js"></script>
```

Modules are automatically deferred and have stricter scope (no global leaks). They must be served over `http://` — **double-clicking the file will not work**. Use Live Server.

### Named exports and default exports

`math.js` (named exports — good for a bunch of related helpers):

```js
export const PI = 3.14159;
export function add(a, b) {
    return a + b;
}
export function multiply(a, b) {
    return a * b;
}
```

`format.js` (one **default** export — good for the file's headline thing, plus named alongside):

```js
const formatGBP = amount => `£${amount.toFixed(2)}`;
export default formatGBP;

export const formatNPR = amount => `Rs ${amount.toFixed(2)}`;
```

### Importing

`app.js`:

```js
// Named imports — names and braces must match the export
import { add, multiply, PI } from "./math.js";

// Default import — any name you like, no braces
import formatGBP, { formatNPR } from "./format.js";

// Rename on the way in
import { add as plus } from "./math.js";

console.log(add(2, 3));       // 5
console.log(multiply(4, 5));  // 20
console.log(PI);              // 3.14159
console.log(formatGBP(19.5)); // "£19.50"
console.log(formatNPR(199));  // "Rs 199.00"
console.log(plus(1, 1));      // 2
```

`index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Modules demo</title>
    <script type="module" src="app.js"></script>
</head>
<body>
    <h1>Open the console</h1>
</body>
</html>
```

Open with Live Server (not double-click!) and check the console — you should see all the values logged.

### Named vs default — when to use which

| Use case | Style |
|---|---|
| Single, headline thing in the file | **default** export |
| A bunch of related helpers | **named** exports |
| Both? | one default + several named (very common) |

In React, components are usually **default**-exported; hooks and utilities are usually **named**-exported. You will type `import` and `export` dozens of times a day, so this is worth getting comfortable with now.

---

## 18.6 Synchronous vs asynchronous

JavaScript reads code top-to-bottom. Most code is **synchronous** — each line finishes before the next begins:

```js
console.log("1");
console.log("2");
console.log("3");
// Output: 1  2  3
```

But some operations take time: requesting data over the network, waiting for a timer. We cannot freeze the whole program for them, so those operations are **asynchronous** — they start now, finish later, and call us back when done.

```js
console.log("Before");
setTimeout(() => {
    console.log("Inside timeout (1 second later)");
}, 1000);
console.log("After");
```

**Output:**
```
Before
After
Inside timeout (1 second later)
```

The timer was scheduled, but JavaScript did not wait — it carried on and printed "After" first. That is asynchronous behaviour.

---

## 18.7 What is a Promise?

A **Promise** is a placeholder for a value that does not exist yet. Think of ordering food: the waiter hands you a **receipt** immediately (the promise). The food (the result) arrives later. A promise ends in one of three states:

| State | Meaning |
|---|---|
| `pending` | Cooking — not done yet. |
| `fulfilled` (resolved) | The result arrived. |
| `rejected` | Something went wrong; here is the error. |

You rarely create promises yourself — most APIs already return them — but here is one so you can see the shape:

```js
const food = new Promise((resolve, reject) => {
    setTimeout(() => {
        const lucky = Math.random() > 0.2; // 80% success
        if (lucky) resolve("Veg momo!");
        else reject(new Error("Out of stock"));
    }, 1000);
});

food
    .then(value => console.log("Got:", value))
    .catch(err => console.log("Failed:", err.message))
    .finally(() => console.log("Done."));
```

**Likely output (success):**
```
Got: Veg momo!
Done.
```

- `.then(fn)` runs `fn` when the promise resolves.
- `.catch(fn)` runs `fn` if it rejects.
- `.finally(fn)` runs `fn` either way (clean-up).

Because each `.then` returns a new promise, they chain: `fetchUser().then(...).then(...).catch(...)`. Chains were the standard for years, but modern code prefers a much nicer style.

---

## 18.8 `async` and `await`

`async`/`await` is **syntax sugar** over promises — same machinery, far easier to read.

Rules:
1. Mark a function `async` to use `await` inside it.
2. `await` pauses that function until the promise resolves, then gives you the value.
3. Catch errors with a normal `try` / `catch`.

```js
async function loadFeed() {
    try {
        const user = await fetchUser();
        const posts = await fetchPosts(user.id);
        console.log(posts);
    } catch (err) {
        console.error(err);
    }
}

loadFeed();
```

It reads **like synchronous code** — that is the whole point. Note that `await` only pauses the function it is in; the rest of the program keeps running. JavaScript is still single-threaded:

```js
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function run() {
    console.log("Step 1");
    await wait(500);
    console.log("Step 2 (half a second later)");
}

run();
console.log("This line runs before Step 2");
```

**Output:**
```
Step 1
This line runs before Step 2
Step 2 (half a second later)
```

React apps use `async`/`await` inside `useEffect` and event handlers constantly, so this pattern becomes second nature.

---

## 18.9 The `fetch` API

`fetch` is the built-in browser function for HTTP requests. It returns a promise that resolves to a `Response` object.

```js
const response = await fetch("https://jsonplaceholder.typicode.com/posts/1");
const data = await response.json();
console.log(data);
```

**Expected output:**
```
{
  userId: 1,
  id: 1,
  title: "sunt aut facere repellat provident occaecati...",
  body: "quia et suscipit\nsuscipit recusandae..."
}
```

> `jsonplaceholder.typicode.com` is a free fake-data API — a pretend blog with 100 posts and 10 users. Perfect for learning, and we use it for the rest of the course.

**Why two awaits?** The first `await fetch(...)` waits for the **server to respond**. The second `await response.json()` waits for the body to be **parsed as JSON** — and `response.json()` itself returns a promise, so it needs awaiting too.

---

## 18.10 Handling HTTP errors

Beginners always miss this. `fetch` only rejects on **network failure** (for example, your wifi is off). If the server returns a 404 or 500, `fetch` **still resolves** — you must check `response.ok` yourself.

```js
async function loadPost(id) {
    try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status} — ${response.statusText}`);
        }

        const data = await response.json();
        console.log(data);
    } catch (err) {
        console.error("Failed to load:", err.message);
    }
}

loadPost(1);    // works
loadPost(9999); // 404 — caught by our throw
```

`response.ok` is `true` only for status codes 200–299. Anything else (404, 500, …) should be treated as an error.

---

## 18.11 Putting it together: fetch and render posts

Now we build a complete page that fetches 10 posts and renders them, handling **loading**, **error**, **empty**, and **success** states.

**index.html**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Posts</title>
    <style>
        body { font-family: sans-serif; padding: 2rem; max-width: 720px; }
        article { border: 1px solid #ddd; border-radius: 8px; padding: 1rem; margin-bottom: 1rem; }
        article h2 { margin: 0 0 0.5rem; font-size: 1.1rem; text-transform: capitalize; }
        article p { margin: 0; color: #444; }
        .status { color: #666; }
        .error { color: #b00020; }
    </style>
    <script src="app.js" defer></script>
</head>
<body>
    <h1>Latest posts</h1>
    <p id="status" class="status">Loading...</p>
    <main id="posts"></main>
</body>
</html>
```

**app.js**
```js
const statusEl = document.querySelector("#status");
const postsEl = document.querySelector("#posts");

const renderPosts = (posts) => {
    postsEl.innerHTML = "";
    for (const post of posts) {
        const article = document.createElement("article");
        article.innerHTML = `
            <h2>${post.title}</h2>
            <p>${post.body}</p>
        `;
        postsEl.appendChild(article);
    }
};

async function loadPosts() {
    // 1. Loading
    statusEl.textContent = "Loading...";
    statusEl.classList.remove("error");
    postsEl.innerHTML = "";

    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/posts?_limit=10"
        );

        // 2. Error (HTTP)
        if (!response.ok) {
            throw new Error(`Server replied with ${response.status}`);
        }

        const posts = await response.json();

        // 3. Empty state
        if (posts.length === 0) {
            statusEl.textContent = "No posts to show.";
            return;
        }

        // 4. Success
        statusEl.textContent = `Loaded ${posts.length} posts.`;
        renderPosts(posts);
    } catch (err) {
        // Error (network or thrown)
        statusEl.textContent = "Sorry — could not load posts. " + err.message;
        statusEl.classList.add("error");
    }
}

loadPosts();
```

Open `index.html` with Live Server. You should see:
1. "Loading..." for a fraction of a second.
2. "Loaded 10 posts." followed by ten styled cards.

Turn off your wifi and reload — instead of a crash, you get the friendly error message. That is what `try`/`catch` buys us. Try changing `?_limit=10` to `?_limit=3` and see what happens.

> `?_limit=10` is a JSONPlaceholder feature. It also supports `/posts/1` for one post and `/posts?userId=1` for a single user's posts.

---

## 18.12 Where this leads

Everything you wrote today maps almost one-to-one onto the React phase:

| Today (plain JS) | Later in React |
|---|---|
| `loadPosts()` on page load | `useEffect(() => { loadPosts() }, [])` |
| `statusEl.textContent = "Loading..."` | `if (isLoading) return <Spinner />` |
| `posts.length === 0` empty state | Empty-state UI |
| `try` / `catch` error | React Query's `error` state |
| Manual `fetch` + status text | `useQuery` hides all of it |

You have just hand-built what React Query will eventually give you in a few lines. That is exactly the right way round — you will understand the tool because you built its foundation.

---

## Practice Exercises

1. **`||` vs `??` quiz** — For each line, predict the result then check in the console:
   ```js
   const a = 0    || "fallback";
   const b = 0    ?? "fallback";
   const c = ""   || "fallback";
   const d = null ?? "fallback";
   ```

2. **Refactor into modules** — Take any single-file project from earlier classes and split it into at least two modules: one for data/utility functions, one for the page wiring. Load it with `<script type="module">` and verify it works in Live Server.

3. **Render users** — Build a page that fetches all 10 users from `https://jsonplaceholder.typicode.com/users` and shows each name, email and `address.city`. Use optional chaining (`?.`) for safety, and handle loading and error states.

4. **Error simulation** — Change the posts URL to an obviously wrong one (`/postzzz`) and confirm your error message shows. Then turn wifi off and reload — confirm the same message shows. This is why we always wrap `fetch` in `try`/`catch`.

---

## Key Takeaways
- Template literals, `?.`, `??` and short-circuit `&&`/`||` make code shorter and safer — you will use all of them in React constantly.
- ES modules use `import` / `export` (named and default), served with `<script type="module">`. Components are default-exported; hooks and utilities are named-exported.
- Asynchronous code lets the program keep working while slow operations finish. A **Promise** is a placeholder for a future value: `pending`, `fulfilled`, or `rejected`.
- `async`/`await` with `try`/`catch` is the modern, readable way to handle promises.
- `fetch(url)` returns a response; **always check `response.ok`**, because `fetch` does not throw on 404/500. The loading / error / empty / success pattern is the foundation of every React data screen.
- Next class: Tooling — Node, npm, and Git & GitHub, so we can install React and manage our code like professionals.
