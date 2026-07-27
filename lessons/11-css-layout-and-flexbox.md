# Class 11: CSS Layout — Display, Position & Flexbox

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Classes 8–10 (selectors, box model, colours, typography)

## What You Will Learn
- `display`: `block`, `inline`, `inline-block`, `none` — why headings sit on their own line while links don't
- `position`: `static`, `relative`, `absolute`, `fixed`, `sticky` — pinning and nudging elements
- `overflow` and `z-index` basics — clipping content and controlling what sits on top
- **Flexbox**: the container/items mental model, the main properties, and the everyday patterns
- Three patterns you will reuse forever: a navbar, perfect centring, and a wrapping card row

---

## 11.1 Why layout matters

So far our boxes just stack on top of each other in HTML order. That's fine for a single article, but real pages have navbars pinned to the top, badges floating on cards, and rows of cards. To move beyond a one-column page we need two ideas: how an element *displays*, and how it is *positioned*.

`display` and `position` are the foundation. But the tool you will actually reach for every day is **Flexbox**, which we cover from section 11.6 onward. Learn the foundations quickly, then spend most of your energy on Flexbox.

---

## 11.2 `display` — block, inline, and friends

Every HTML element has a default `display` value. Some flow top-to-bottom; others flow side-by-side.

- **`block`** — `<div>`, `<p>`, `<h1>`–`<h6>`, `<section>`, `<ul>`, `<li>`. Fills the parent's width, starts on a new line, respects `width`/`height`.
- **`inline`** — `<span>`, `<a>`, `<strong>`, `<em>`. Sits on the same line as siblings; `width`/`height` are **ignored**; only horizontal padding/margin behaves.
- **`inline-block`** — sits inline **and** respects `width`/`height`. Great for buttons or tags in a row.
- **`none`** — removes the element entirely; it takes up no space.

```html
<a class="tag" href="#">CSS</a>
<a class="tag" href="#">HTML</a>
<a class="tag" href="#">JavaScript</a>
```

```css
.tag {
  display: inline-block;
  padding: 6px 12px;
  margin-right: 8px;
  background-color: #e5e7eb;
  border-radius: 999px;
  text-decoration: none;
  color: #1f2937;
  font-size: 14px;
}
```

The three tags sit on one line, each with its own padding and rounded shape. Try giving a plain `inline` link `width: 200px` — nothing happens. That is inline behaviour.

> **Three ways to "hide"**: `display: none` removes the element (no space); `visibility: hidden` hides it but keeps its space; `opacity: 0` keeps it fully there but invisible (and still clickable).

### Summary table

| Value | New line? | Width / height respected? | Padding & margin? |
|-------|-----------|---------------------------|-------------------|
| `block` | Yes | Yes | Yes (all sides) |
| `inline` | No | No | Horizontal only |
| `inline-block` | No | Yes | Yes (all sides) |
| `none` | Removed from layout | — | — |

Coming up: `display: flex` (this class) and `display: grid` (next class).

---

## 11.3 `position` — getting elements out of the normal flow

The `position` property controls how an element is placed and whether it takes part in the normal top-to-bottom flow.

- **`static`** (default) — normal flow; `top`/`left`/etc. have no effect.
- **`relative`** — still in flow, but you can nudge it with `top`/`right`/`bottom`/`left`. Its original space is kept. Crucially, it becomes a **positioning anchor** for `absolute` children.
- **`absolute`** — removed from flow; positioned relative to the nearest ancestor that has a non-`static` position.
- **`fixed`** — positioned relative to the viewport; stays put when you scroll.
- **`sticky`** — behaves like `relative` until you scroll past a threshold, then sticks.

### The classic pattern — a badge pinned to a card

```html
<article class="card">
  <span class="card__badge">NEW</span>
  <h3>Product title</h3>
  <p>Some description text here.</p>
</article>
```

```css
.card {
  position: relative;            /* anchor for the badge */
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  width: 300px;
}

.card__badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: tomato;
  color: white;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 999px;
}
```

The badge sits 12px from the card's top-right corner. Remove `position: relative` from `.card` and the badge jumps to the top-right of the **page** instead — because it falls back to the `<body>`. **Always set `position: relative` on the parent before using `position: absolute` on the child.**

### A fixed "back to top" button

```css
.back-to-top {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: none;
  background-color: hsl(210, 80%, 50%);
  color: white;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
```

Add enough content to make the page scroll — the button stays glued to the bottom-right corner the whole time.

> **Sticky gotcha**: `position: sticky` only works if you give it a `top` (or `bottom`) value **and** the parent is tall enough to scroll. Forgetting either is the usual reason it "doesn't work".

### Summary table

| `position` | Removed from flow? | Anchored to | Scrolls with page? |
|------------|--------------------|-------------|--------------------|
| `static` | No | — | Yes |
| `relative` | No (just nudged) | Original spot | Yes |
| `absolute` | Yes | Nearest positioned ancestor | Yes (with that ancestor) |
| `fixed` | Yes | Viewport | No |
| `sticky` | No | Original spot, until threshold | Yes, then sticks |

---

## 11.4 `overflow` and `z-index` basics

### `overflow` — content too big for its box

When content is taller or wider than its box, `overflow` decides what happens.

```css
.box {
  width: 200px;
  height: 80px;
  border: 1px solid steelblue;
  padding: 8px;

  overflow: visible;   /* default — content spills outside (ugly) */
  /* overflow: hidden; */  /* anything outside the box is clipped */
  /* overflow: auto;   */  /* scrollbars appear only when needed */
}
```

A common trick — trim a long title with a tidy `...`:

```css
.title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}
```

### `z-index` — who sits on top

When elements overlap, later elements in the HTML are drawn on top by default. Once an element is **positioned** (anything other than `static`), you can override that with `z-index` — higher numbers come forward.

```css
.red  { position: absolute; z-index: 1; }
.blue { position: absolute; z-index: 2; }   /* sits on top of red */
```

A sensible scale for a project:

| Layer | `z-index` |
|-------|-----------|
| Sticky headers | `10` |
| Navbar dropdowns | `100` |
| Modal overlay | `1000` |
| Toast notifications | `2000` |

**Important rule**: `z-index` only works on positioned elements. It is silently ignored on `static` ones.

---

## 11.5 Flexbox — why it exists

Before Flexbox arrived (around 2015), arranging boxes side by side meant clever tricks with `float`, `inline-block` and manual `margin` maths. Vertical centring was a meme: "How do I centre a div?" filled Stack Overflow.

Flexbox fixes all of that. Give a parent `display: flex` and its direct children become **flexible items** that align themselves elegantly.

**Reach for Flexbox when:**
- Items flow in **one direction** — a row OR a column
- You want **alignment** along that axis
- You want items to **grow or shrink** to share the available space

For full two-dimensional grids (rows *and* columns at once), CSS Grid is the better tool — that's next class.

---

## 11.6 The mental model — container, items, axes

Three vocabulary words:

- **Flex container** — the parent. You make it one with `display: flex`.
- **Flex items** — the *direct* children. Grandchildren are not affected.
- **Axes** — every container has a **main axis** and a **cross axis**, perpendicular to each other.

With `flex-direction: row` (the default), the main axis runs **horizontally** and the cross axis runs **vertically**.

```
        ───── main axis ─────►
       ┌──────────────────────────────┐
   │   │  ┌────┐ ┌────┐ ┌────┐         │
 cross │  │ 1  │ │ 2  │ │ 3  │         │
 axis  │  └────┘ └────┘ └────┘         │
   ▼   └──────────────────────────────┘
```

Switch to `flex-direction: column` and the axes swap (main becomes vertical).

**Remember this one sentence and half the battle is won:**
`justify-content` aligns along the **main** axis; `align-items` aligns along the **cross** axis.

---

## 11.7 Making a flex container

```html
<div class="row">
  <div class="box">1</div>
  <div class="box">2</div>
  <div class="box">3</div>
</div>
```

```css
.row {
  display: flex;
  background: #eef2f7;
  padding: 10px;
}

.box {
  width: 80px;
  height: 80px;
  background: cornflowerblue;
  color: white;
  font-size: 28px;
  text-align: center;
  line-height: 80px;
  margin: 4px;
}
```

The three boxes line up horizontally. Without `display: flex` they would stack vertically (because `<div>` is `block`). That one line changed everything.

---

## 11.8 The container properties

### `flex-direction` — which way the main axis runs

```css
.row { flex-direction: row; }            /* default — left to right */
.row { flex-direction: column; }         /* top to bottom */
.row { flex-direction: row-reverse; }    /* right to left */
```

Use `column` for vertically stacked layouts (sidebars, mobile menus).

### `justify-content` — alignment on the **main** axis

The most-used flex property.

| Value | What it does |
|-------|--------------|
| `flex-start` | Pack to the start (default) |
| `flex-end` | Pack to the end |
| `center` | Pack to the centre |
| `space-between` | First at start, last at end, equal gaps between (navbar pattern) |
| `space-around` | Equal space *around* each item |
| `space-evenly` | Equal space between items, including the ends |

```css
.row { display: flex; justify-content: space-between; }  /* navbar pattern */
```

Try each value on the demo from 11.7 — five seconds each and you'll *see* the difference.

### `align-items` — alignment on the **cross** axis

```css
.row {
  display: flex;
  height: 200px;            /* give the cross axis some room */
  align-items: center;
}
```

| Value | What it does |
|-------|--------------|
| `stretch` | Items fill the cross axis (default) |
| `flex-start` | Pack to the top |
| `flex-end` | Pack to the bottom |
| `center` | Centre on the cross axis |
| `baseline` | Align by text baseline |

### `gap` — spacing between items

```css
.row {
  display: flex;
  gap: 16px;          /* 16px between every pair of items */
}
```

Before `gap` we fiddled with `margin-right` on each item. `gap` makes that history — modern, clean, no edge cases.

### `flex-wrap` — multi-row layouts

By default flex items stay on **one line** and shrink to fit. `flex-wrap: wrap` lets them jump to a new line when there is no room.

```css
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
```

This combination is the secret to responsive card grids — see section 11.11.

---

## 11.9 The item properties (`flex`)

So far everything has been on the container. Now the properties you set on each **item**, controlling how it shares leftover space.

- **`flex-grow`** — a number (usually 0 or 1). Items with `flex-grow > 0` grow to fill spare space, sharing it in proportion.
- **`flex-shrink`** — how willing an item is to shrink (default `1`). Set `0` to stop something being squashed.
- **`flex-basis`** — the item's starting size before growing/shrinking (like `width` inside a flex row).

In real code you write the **`flex` shorthand** rather than all three separately:

```css
.item { flex: 1; }            /* grow, shrink, basis 0  →  share the row equally */
.item { flex: 0 0 200px; }    /* don't grow, don't shrink, exactly 200px */
.item { flex: 1 1 250px; }    /* grow & shrink, starting at 250px */
```

| Shorthand | Meaning | When |
|-----------|---------|------|
| `flex: 1` | grow, shrink, basis 0 | "share the row equally" |
| `flex: 0 0 auto` | fixed at content size | "do not stretch this item" |
| `flex: 0 0 200px` | fixed at 200px | logo, sidebar |

If you remember only one: **`flex: 1`** on items makes them share the row evenly.

> **Also handy**: `align-self` overrides the parent's `align-items` for a single item, and `order` changes an item's visual position without touching the HTML (use sparingly — source order matters for screen readers).

---

## 11.10 Container & item reference

| Container property | Purpose |
|--------------------|---------|
| `display: flex` | Become a flex container |
| `flex-direction` | Direction of the main axis |
| `flex-wrap` | Whether items wrap to a new line |
| `justify-content` | Alignment along the **main** axis |
| `align-items` | Alignment along the **cross** axis |
| `gap` | Spacing between items |

| Item property | Purpose |
|---------------|---------|
| `flex` (grow/shrink/basis) | How the item shares space |
| `order` | Visual order (default `0`) |
| `align-self` | Override `align-items` for one item |

---

## 11.11 Three practical patterns

### Pattern 1 — The classic navbar

```html
<header class="navbar">
  <strong class="navbar__brand">My Site</strong>
  <nav class="navbar__nav">
    <a href="#">Home</a>
    <a href="#">Posts</a>
    <a href="#">About</a>
  </nav>
  <button class="navbar__cta">Sign in</button>
</header>
```

```css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, Arial, sans-serif; }

.navbar {
  display: flex;
  align-items: center;        /* vertically centre everything */
  gap: 24px;
  padding: 12px 24px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

.navbar__nav {
  display: flex;
  gap: 16px;
  flex-grow: 1;               /* take the spare room — pushes the button right */
}

.navbar__nav a {
  text-decoration: none;
  color: #374151;
}

.navbar__cta {
  padding: 8px 16px;
  background: hsl(210, 80%, 50%);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
```

The brand, links and button sit on one row, vertically centred, with the button pushed right by `flex-grow: 1` on the nav.

### Pattern 2 — Centring anything (both axes)

```html
<main class="screen">
  <div class="card">
    <h2>Welcome</h2>
    <p>This box is perfectly centred using three lines of CSS.</p>
  </div>
</main>
```

```css
.screen {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;          /* one full screen tall */
  background: #f3f4f6;
}

.card {
  width: 320px;
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
}
```

Three properties solve a problem that gave developers nightmares for fifteen years. This is why Flexbox is loved.

### Pattern 3 — A card row that wraps on small screens

```html
<section class="cards">
  <article class="card">Card 1</article>
  <article class="card">Card 2</article>
  <article class="card">Card 3</article>
</section>
```

```css
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px;
}

.cards .card {
  flex: 1 1 250px;            /* grow, shrink, starting basis 250px */
  background: white;
  padding: 24px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}
```

That `flex: 1 1 250px` means: each card wants to be at least **250px**, can **grow** to fill the row, can **shrink** when the row is narrow, and **wraps** to a new line when three no longer fit. Resize the window — three across becomes two, then one. **Zero media queries.** This one pattern covers most real layout problems.

---

## 11.12 Common pitfalls

- **Vertical alignment not working?** The container needs height. `align-items: center` centres within whatever vertical room the container has — if it's only as tall as the items, there's nothing to centre.
- **Items overflowing instead of wrapping?** You forgot `flex-wrap: wrap` (the default is `nowrap`).
- **Badge in the wrong place?** The parent needs `position: relative` before the child uses `position: absolute`.
- **`z-index` ignored?** The element must be positioned (not `static`).
- **A grandchild isn't aligning?** Flexbox only affects *direct* children. Make the flex item itself a flex container.

---

## Practice Exercises

1. **Badge on a card** — Build a product card with a small red "SALE" badge pinned to the top-right corner. Confirm it stays put when you move the card around the page.

2. **Navbar** — Build a navbar with a logo on the left, three links in the middle, and a "Sign up" button on the right. Use `gap` for spacing and `flex-grow` to push the button to the edge.

3. **Card row** — Build three cards in a row, each with a title and a description and at least 280px wide. Make them wrap to a new line on small screens **without a single media query**.

4. **Centring lab** — Centre a 200×200 box inside a 600×400 container two ways: first with absolute positioning + `transform: translate(-50%, -50%)`, then with `display: flex; justify-content: center; align-items: center;`. Write down which felt easier and why.

---

## Key Takeaways
- `display` decides whether elements stack (`block`) or flow inline (`inline`); `inline-block` gives you both
- `position: relative` nudges an element *and* anchors `absolute` children; `fixed` pins to the viewport; `sticky` is the modern hybrid
- `overflow` clips or scrolls oversized content; `z-index` (positioned elements only) controls what sits on top
- `display: flex` makes the **parent** a container; its direct children become flex items
- `justify-content` aligns on the main axis, `align-items` on the cross axis; `gap` handles spacing
- `flex: 1` shares the row evenly; `flex-wrap: wrap` plus a `flex-basis` gives responsive layouts with no media queries
- Next class: **CSS Grid & Responsive Design** — when you need rows *and* columns at once, plus media queries to adapt across screen sizes.
