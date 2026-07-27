# Class 17: JavaScript — DOM & Events

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 16 — arrays & objects

So far, all our JavaScript has printed to the console. Today the page truly comes to life: we reach into the HTML from JavaScript, change it, and then make it **listen** to the user — clicks, typing and form submissions. By the end you will have built a small, working to-do list.

## What You Will Learn
- What the DOM is (the page as a tree)
- Selecting elements with `getElementById`, `querySelector` and `querySelectorAll`
- Reading and changing `textContent`, `innerHTML`, attributes and classes
- Creating, appending and removing nodes
- `addEventListener`, the event object, `preventDefault()` and `stopPropagation()`
- Common events (`click`, `input`, `change`, `submit`, `keydown`) and **event delegation**

---

## 17.1 What is the DOM?

When the browser loads an HTML file, it does not keep it as raw text. It builds a **tree** in memory called the **DOM** — the **Document Object Model**. Every tag becomes a **node** in the tree, and JavaScript can move around that tree to inspect, change, add or remove nodes.

Given this HTML:

```html
<body>
    <h1>My Page</h1>
    <ul>
        <li>One</li>
        <li>Two</li>
    </ul>
</body>
```

The DOM tree looks like:

```
document
└── html
    └── body
        ├── h1  ("My Page")
        └── ul
            ├── li ("One")
            └── li ("Two")
```

JavaScript talks to this tree through the global `document` object.

> Open any web page, press **F12**, click the **Elements** tab — that is the DOM, live. The nodes you click are exactly what JS can reach.

---

## 17.2 The HTML we will work with

Create this file once and reuse it for the whole lesson. Save it as `index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>DOM & Events</title>
    <style>
        body { font-family: sans-serif; padding: 2rem; max-width: 480px; }
        button { padding: 0.4rem 0.8rem; cursor: pointer; }
        input { padding: 0.4rem; width: 100%; box-sizing: border-box; }
        .highlight { background: yellow; padding: 0.25rem; }
        .done { text-decoration: line-through; opacity: 0.5; }
        li { display: flex; gap: 0.5rem; align-items: center; margin: 0.25rem 0; }
        li button { margin-left: auto; }
    </style>
    <script src="app.js" defer></script>
</head>
<body>
    <h1 id="title">My To-Do List</h1>
    <p class="subtitle">Things I plan to do today.</p>

    <form id="task-form">
        <input id="task-input" type="text" placeholder="New task..." required>
        <button type="submit">Add</button>
    </form>

    <ul id="todo-list"></ul>
</body>
</html>
```

Then create an empty `app.js` in the same folder. Open `index.html` with Live Server and press **F12** to see the console. We will fill `app.js` section by section.

---

## 17.3 Selecting elements

Before you can change something, you must **find** it. There are three tools.

### `getElementById`

The oldest selector — returns the element with that `id`, or `null` if it does not exist.

```js
const title = document.getElementById("title");
console.log(title); // <h1 id="title">My To-Do List</h1>
```

### `querySelector` — the flexible favourite

Takes any **CSS selector** and returns the **first** match (or `null`).

```js
const title = document.querySelector("#title");        // by id
const subtitle = document.querySelector(".subtitle");  // by class
const input = document.querySelector("#task-input");   // by id
```

Because it accepts any CSS selector, this is the one we reach for most.

### `querySelectorAll`

Returns **all** matches as a `NodeList` (array-like).

```js
const items = document.querySelectorAll("li");
console.log(items.length);

items.forEach(item => console.log(item.textContent));
```

> A `NodeList` supports `forEach` and `for…of`. To use `.map` or `.filter`, convert it first with `Array.from(nodes)` or `[...nodes]`.

### Quick reference

| Method | Returns | Use when |
|---|---|---|
| `getElementById("x")` | one element or `null` | you know the exact id |
| `querySelector("...")` | first match or `null` | any CSS selector, one match |
| `querySelectorAll("...")` | a NodeList of matches | you want every match |

---

## 17.4 Reading and changing content

### `textContent` — plain text only (safe)

```js
const title = document.querySelector("#title");

console.log(title.textContent); // "My To-Do List"
title.textContent = "Today's Plan";
```

After this, the heading on the page reads "Today's Plan".

### `innerHTML` — text **and** markup (powerful, but careful)

```js
const subtitle = document.querySelector(".subtitle");
subtitle.innerHTML = "Things I <em>plan</em> to do <strong>today</strong>.";
```

The browser parses the string as HTML, so `<em>` and `<strong>` become real elements.

> **Security warning**: never feed user-typed text directly into `innerHTML` — a malicious user could inject `<script>` tags. For plain text, prefer `textContent`. React fixes this by default, and we will return to it in the React phase.

---

## 17.5 Attributes and classes

### Reading and changing attributes

```js
const input = document.querySelector("#task-input");

console.log(input.getAttribute("placeholder")); // "New task..."
input.setAttribute("placeholder", "What next?");

// Many attributes are also plain properties:
console.log(input.id);       // "task-input"
input.disabled = true;       // disables it
```

### `classList` — the modern way to manage CSS classes

```js
const title = document.querySelector("#title");

title.classList.add("highlight");            // add
title.classList.remove("highlight");         // remove
title.classList.toggle("done");              // add if missing, remove if present
console.log(title.classList.contains("done")); // true or false
```

You could write `el.className = "highlight"`, but that **wipes** any existing classes. `classList` changes one class at a time without disturbing the others — use it 99% of the time.

---

## 17.6 Creating, appending and removing nodes

Building the page from data is the heart of dynamic web work.

```js
// 1. Create an element (exists in memory, not yet on the page)
const li = document.createElement("li");
li.textContent = "Go for a walk";
li.classList.add("task");

// 2. Attach it to a parent — now it appears on the page
const list = document.querySelector("#todo-list");
list.appendChild(li);

console.log("List now has " + list.children.length + " item(s).");
```

Other handy methods:

| Method | What it does |
|---|---|
| `parent.appendChild(node)` | add `node` as the last child |
| `parent.append(a, b, "text")` | add several nodes/strings at once (modern) |
| `parent.prepend(node)` | add `node` as the first child |
| `node.remove()` | remove `node` from the tree |

```js
const first = document.querySelector("#todo-list li");
first.remove(); // that item is gone from the page
```

Try building three `<li>` items in a loop and appending them — you will use this constantly.

---

## 17.7 From "change once" to "listen": `addEventListener`

Everything so far happened **once**, when the page loaded. To respond to the user, we **register a listener**: a function that runs every time an event fires.

```js
const form = document.querySelector("#task-form");

form.addEventListener("submit", () => {
    console.log("Form submitted!");
});
```

`addEventListener` takes two things:
1. The **event name** as a string (`"click"`, `"submit"`, `"input"`, `"keydown"`…).
2. The **handler function** to run.

### Why not inline handlers?

You may have seen the old style `<button onclick="alert('Hi')">`. It works, but mixes JS into HTML, allows only one handler per event, and is hard to remove later. `addEventListener` solves all three — so we always use it.

> To detach a handler later, give it a name and pass the same reference to `removeEventListener`. Anonymous arrow functions cannot be removed — there is no name to reference.

---

## 17.8 The event object

The handler receives one argument — the **event object**. By convention we call it `event` or `e`.

```js
const form = document.querySelector("#task-form");

form.addEventListener("submit", (event) => {
    console.log("Type:", event.type);      // "submit"
    console.log("Target:", event.target);  // the <form> element
});
```

Most useful properties:

| Property | What it is |
|---|---|
| `event.target` | the element the event actually happened on |
| `event.currentTarget` | the element the listener is attached to |
| `event.type` | the event name (e.g. `"click"`) |
| `event.key` | for keyboard events, the key pressed (e.g. `"Enter"`) |

---

## 17.9 `input` and `change` — reading what the user types

`input` fires on **every keystroke** — perfect for live previews and search-as-you-type. Read the current value with `event.target.value`.

```js
const input = document.querySelector("#task-input");

input.addEventListener("input", (event) => {
    console.log("Now typed:", event.target.value);
});
```

Type in the box — the console logs the value after each keystroke.

`change` is similar but fires only when the user **commits** — on a text input, when it loses focus; on checkboxes and `<select>`, whenever the choice changes.

| Event | When it fires |
|---|---|
| `input` | every keystroke |
| `change` | when you leave a text field, or change a checkbox/select |

For most form behaviour, prefer `input`.

---

## 17.10 `submit` and `preventDefault()`

Forms have a special default: when submitted, the browser **reloads the page**. For an interactive app we almost always want to stop that.

```js
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");

form.addEventListener("submit", (event) => {
    event.preventDefault();          // stop the page reloading
    console.log("Would add:", input.value);
});
```

Type something and press Enter (or click "Add"). The console logs the value, and **the page does not reload**. Without `preventDefault()`, the page would refresh and lose everything.

`preventDefault()` also works on `<a>` clicks (stops navigation), right-click menus and drag-and-drop.

---

## 17.11 Building the to-do list: add + delete

Now let's wire the form up so it really adds tasks. Each task gets a delete button. Put this in `app.js`:

```js
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#todo-list");

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = input.value.trim();
    if (text === "") return; // ignore empty submissions

    // Build the new <li>
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = text;

    // A delete button on the right
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "×";
    deleteBtn.addEventListener("click", () => li.remove());

    li.append(span, deleteBtn);
    list.appendChild(li);

    input.value = "";  // clear for the next task
    input.focus();
});
```

Try it — type tasks, press Enter, and click × to remove them. That is a genuinely interactive page.

Notice we used `textContent` on the span (safe) instead of `innerHTML`, so a task typed as `<b>hi</b>` shows as literal text, not bold.

---

## 17.12 `keydown` — keyboard events

Keyboard events fire on the focused element. The most common is `keydown`, and `event.key` tells you which key.

```js
const input = document.querySelector("#task-input");

input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        input.value = ""; // Escape clears the box
    }
});
```

Type something, press **Escape**, and the box empties. Useful keys include `"Enter"`, `"Escape"`, `"ArrowUp"`, `"ArrowDown"`, `"Backspace"` and character keys like `"a"`.

---

## 17.13 Bubbling and `stopPropagation()`

When you click the delete `×` inside a `<li>`, the click also "bubbles up" — to the `<li>`, then the `<ul>`, then `<body>`. Every parent gets a chance to handle it.

```js
list.addEventListener("click", () => console.log("list clicked"));
```

With the to-do app running, clicking anywhere in the list logs `list clicked` — even when you clicked a button inside it. That bubbling is usually helpful, but occasionally you want to stop it:

```js
deleteBtn.addEventListener("click", (event) => {
    event.stopPropagation(); // do not trigger the parent's click handler
    li.remove();
});
```

> Two different things: **`preventDefault()`** stops the browser's default behaviour (form reload, link navigation). **`stopPropagation()`** stops the event bubbling up to parents.

---

## 17.14 Event delegation — the clever pattern

In 17.11 we attached a listener to **every** delete button. With 100 tasks that is 100 listeners, and each new task needs another. It works, but it does not scale.

**The trick**: attach **one** listener to the parent `<ul>`. When a click bubbles up, check what was actually clicked (`event.target`) and react. `data-*` attributes let one listener handle several actions.

Replace the whole of `app.js` with this final version — an interactive to-do list with **add**, **toggle done** and **delete**:

```js
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#todo-list");

// Add a task
form.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = input.value.trim();
    if (text === "") return;

    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = text;
    span.classList.add("text");

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.textContent = "✓";
    toggleBtn.dataset.action = "toggle";   // sets data-action="toggle"

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "×";
    deleteBtn.dataset.action = "delete";

    li.append(span, toggleBtn, deleteBtn);
    list.appendChild(li);

    input.value = "";
    input.focus();
});

// ONE listener handles every button — now and in the future
list.addEventListener("click", (event) => {
    const button = event.target;
    if (button.tagName !== "BUTTON") return;

    const li = button.closest("li");
    const action = button.dataset.action; // reads data-action

    if (action === "toggle") {
        li.classList.toggle("done");
    } else if (action === "delete") {
        li.remove();
    }
});
```

Add a few tasks, click **✓** to cross them off, and **×** to remove them. One listener, two actions, scales to thousands of items. This is **event delegation** — the standard way to handle "lists of similar items".

> `event.target.closest("li")` walks up from the clicked button to its enclosing `<li>` — a neat way to find "which row was this?".

---

## 17.15 A note on the future: React

Everything today was **manual**: find a node, create it, change its class, remember to update it whenever data changes. This is powerful but fiddly, and easy to get out of sync with your data.

From Class 22 onward you will meet **React**. Instead of hand-writing `createElement` and `appendChild`, you describe *what the page should look like for a given set of data*, and React updates the DOM for you. The concepts today — the DOM, events, `preventDefault`, reading `value` — do not disappear; React just handles the tedious node-shuffling on your behalf. Learning it manually first means you will understand what React is doing under the hood.

---

## Practice Exercises

Use the `index.html` from 17.2.

1. **Build a list from data** — Before wiring up events, loop through the array below, create one `<li>` per item, add the `done` class where `done` is `true`, and append them all to `#todo-list`.

   ```js
   const tasks = [
       { text: "Buy milk", done: false },
       { text: "Finish CSS homework", done: true },
       { text: "Read one chapter", done: false }
   ];
   ```

2. **Complete the to-do app** — Finish the delegated version from 17.14 so add, toggle and delete all work. Then make **Escape** inside the input clear it (see 17.12).

3. **Live task counter** — Add a `<p id="count"></p>` under the list. Write a small `updateCount()` function that reads the current `<li>` items and sets the text to something like `"3 tasks, 1 done"`, then call it after every add, toggle and delete.

4. **Delegation in your own words** — Compare the per-button approach (17.11) with the single delegated listener (17.14). In two or three sentences, explain why delegation scales better.

---

## Key Takeaways
- The DOM is a tree of nodes built from your HTML; JS reaches it via `document`.
- `querySelector` (one) and `querySelectorAll` (all) take any CSS selector — your main tools.
- Use `textContent` for plain text (safe); reserve `innerHTML` for trusted markup.
- Build with `createElement`, attach with `append`/`appendChild`, remove with `.remove()`; manage classes with `classList`.
- `addEventListener` registers handlers; the **event object** carries `target`, `key` and more.
- `preventDefault()` stops browser defaults; `stopPropagation()` stops bubbling; **event delegation** (one parent listener) is the scalable way to handle lists.
- Next class: Modern JS — Modules, Async & Fetch: `import`/`export`, promises, `async`/`await`, and pulling live data from a placeholder API.
