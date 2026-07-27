# Class 12: CSS Grid & Responsive Design

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 11 (CSS Layout — Display, Position & Flexbox)

## What You Will Learn
- When to reach for Grid versus Flexbox
- `display: grid`, `grid-template-columns` / `grid-template-rows`, `gap` and `fr` units
- `repeat()`, `minmax()` and the `auto-fit` / `auto-fill` responsive one-liner
- Named grid areas (briefly) for whole-page layouts
- The **mobile-first** mindset with breakpoints aligned to Tailwind (640 / 768 / 1024 / 1280)
- `@media (min-width: …)`, fluid type with `clamp()`, and hide/show patterns

Grid is the second big modern layout tool. With Flexbox (last class) and Grid together, you can build almost any layout cleanly — and then make it adapt to any screen.

---

## 12.1 Flexbox vs Grid — when to use which?

The simplest way to choose:

| Use Flexbox when | Use Grid when |
|------------------|---------------|
| Items flow in **one direction** (row OR column) | You need **rows AND columns** at the same time |
| Items have varying sizes that should adapt | You want **strict alignment** across both axes |
| Building a navbar, a toolbar, a list of tags | Building a page layout, a dashboard, a gallery |
| "How should these items share this row?" | "I want a 3-column grid, this item spanning two columns" |

They are not rivals. A common pattern: Grid lays out the page (header, sidebar, main, footer); Flexbox lays out the contents *inside* each region.

---

## 12.2 Making a grid container

```html
<div class="grid">
  <div class="box">1</div>
  <div class="box">2</div>
  <div class="box">3</div>
  <div class="box">4</div>
  <div class="box">5</div>
  <div class="box">6</div>
</div>
```

```css
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;   /* three equal columns */
  gap: 10px;
}

.box {
  background: cornflowerblue;
  color: white;
  font-size: 24px;
  text-align: center;
  padding: 24px 0;
}
```

Open it and you get a tidy 3-column grid with two rows. The browser worked out the row count for you — six items in three columns = two rows.

That's the magic: with Grid you declare the **column structure** and the browser arranges the items.

---

## 12.3 `fr` — the fraction unit

`1fr` means "one share of the leftover space". It only exists inside Grid (and the Flexbox shorthand).

```css
grid-template-columns: 1fr 1fr 1fr;       /* three equal columns */
grid-template-columns: 1fr 2fr;           /* second column twice as wide */
grid-template-columns: 200px 1fr;         /* fixed sidebar, fluid main column */
grid-template-columns: 200px 1fr 200px;   /* two sidebars and a main column */
```

You can mix `fr`, `px`, `%`, `rem` and `auto` freely. The `fr` units share whatever is left over after the fixed sizes are taken out. This is exactly how real dashboards lay things out.

### `repeat()` — stop typing `1fr 1fr 1fr 1fr 1fr`

```css
grid-template-columns: repeat(5, 1fr);    /* five equal columns */
grid-template-columns: repeat(4, 100px);  /* four 100px columns */
```

Use `repeat()` any time you have more than two of the same track.

---

## 12.4 `grid-template-rows` and `gap`

By default rows are as tall as their content. You can set explicit row sizes too:

```css
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  grid-template-rows: 100px 200px;
  gap: 10px;
}
```

Now the first row is 100px tall and the second is 200px. Any extra rows take their content height.

`gap` gives you spacing without margins — the same idea as in Flexbox:

```css
gap: 16px;             /* same for rows and columns */
gap: 24px 16px;        /* row-gap | column-gap */
row-gap: 24px;         /* or set them separately */
column-gap: 16px;
```

No more "put margin-right on every item except the last".

---

## 12.5 `minmax()` — flexible columns with limits

`minmax(min, max)` says: this column should be at least `min` wide and at most `max` wide.

```css
.grid {
  display: grid;
  grid-template-columns: 1fr minmax(200px, 800px) 1fr;
}
```

That gives a centred middle column that grows up to 800px, with two flexible gutters either side. Resize the window — the middle stays bounded, the gutters absorb the change.

---

## 12.6 `auto-fit` / `auto-fill` — the responsive magic line

This is the trick everyone shares when they first discover Grid. Combine `repeat()`, `auto-fit` and `minmax()`:

```css
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
```

Read it as: **fit as many columns as you can; each must be at least 220px wide; let the rest share equally**.

Drop in any number of cards. On a wide desktop they form a 5- or 6-column grid; on a phone they become a single column. No media queries. No JavaScript. One line.

### `auto-fit` vs `auto-fill`

The difference only matters when there are not enough items to fill a row:

- `auto-fit` — empty tracks **collapse**, leaving fewer wider columns
- `auto-fill` — empty tracks are **preserved**, leaving blank spaces

Most of the time you want `auto-fit`. Use `auto-fill` only if you specifically want consistent column widths even when the row is half empty.

---

## 12.7 Placing items and named areas (briefly)

Grid lines are numbered starting at 1. You can tell an item which lines to span:

```css
.feature {
  grid-column: 1 / 3;    /* shorthand: start / end — spans columns 1 and 2 */
  grid-row: 1 / 3;       /* rows 1 and 2 */
}

.big {
  grid-column: span 2;   /* take two columns from wherever I land */
}
```

A common dashboard trick: make the first card span two columns so it feels important (`grid-column: span 2`).

For whole-page layouts, **named areas** read like ASCII art. You name each region, then "draw" the layout in the parent:

```css
.page {
  display: grid;
  grid-template-columns: 200px 1fr 200px;
  grid-template-rows: auto 1fr auto;
  gap: 12px;
  min-height: 100vh;

  grid-template-areas:
    "header header header"
    "nav    main   aside"
    "footer footer footer";
}

.page__header { grid-area: header; }
.page__nav    { grid-area: nav; }
.page__main   { grid-area: main; }
.page__aside  { grid-area: aside; }
.page__footer { grid-area: footer; }
```

Read the `grid-template-areas` block top to bottom — that **is** the page. Repeating a name (`header header header`) makes that area span those cells; use a `.` (dot) for an empty cell. This is the cleanest way to build the classic header / nav / main / aside / footer layout.

---

## 12.8 What "responsive" means

A responsive page **adapts its layout** to the screen it's shown on. The same HTML and CSS look great on a phone, a tablet, a laptop and an ultrawide monitor. Three tools work together:

1. **Flexible layouts** — `%`, `fr`, `flex-wrap`, `minmax(...)` so things rearrange naturally.
2. **Media queries** — CSS conditionals that apply rules only at certain screen sizes.
3. **Fluid type and spacing** — sizes that scale smoothly instead of jumping.

If your layout already uses `repeat(auto-fit, minmax(220px, 1fr))` or `flex-wrap: wrap`, you may need *very few* media queries. Fewer breakpoints means fewer bugs.

### The viewport meta tag — non-negotiable

Before any responsive CSS works on a phone, you need this line in your `<head>`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

Without it, mobile browsers pretend the screen is 980px wide and zoom out, which breaks every responsive trick. Every HTML5 boilerplate already includes it — just make sure it's there before testing on a phone.

---

## 12.9 Mobile-first thinking

There are two ways to design responsively:

- **Desktop-first**: write CSS for big screens, add overrides for smaller ones with `max-width`.
- **Mobile-first**: write CSS for small screens, add overrides for larger ones with `min-width`.

**Mobile-first wins** because most users are on phones, the CSS is simpler (you start small and **add** complexity), and `min-width` queries stack predictably — each builds on the last.

```css
/* Base styles — for phones (no media query) */
.container {
  padding: 16px;
}

/* Tablets and up */
@media (min-width: 768px) {
  .container {
    padding: 24px;
    max-width: 720px;
    margin: 0 auto;
  }
}

/* Desktops and up */
@media (min-width: 1024px) {
  .container {
    max-width: 960px;
  }
}
```

You only override what changes; the base rules carry through unless replaced.

---

## 12.10 Standard breakpoints

There is no official set of breakpoints, but we will use the same ones as Tailwind CSS — because a later phase of this course is Tailwind, and the muscle memory transfers.

| Name | `min-width` | Roughly fits |
|------|-------------|--------------|
| `sm` | `640px` | Larger phones, small tablets in portrait |
| `md` | `768px` | Tablets |
| `lg` | `1024px` | Small laptops, tablets in landscape |
| `xl` | `1280px` | Most laptops and desktops |
| `2xl` | `1536px` | Large monitors |

For most projects you only need two or three (typically `md` and `lg`). Don't add breakpoints out of habit — add them when something genuinely breaks at a certain width.

```css
@media (min-width: 768px)  { /* tablet overrides */ }
@media (min-width: 1024px) { /* desktop overrides */ }
@media (min-width: 1280px) { /* wide desktop, only if needed */ }
```

Inside the curly braces, write normal CSS rules — they apply only when the condition is true. You can combine conditions too, e.g. `@media (min-width: 768px) and (max-width: 1023px)` targets tablets only. For now you'll mostly use `min-width`.

---

## 12.11 Fluid typography with `clamp()`

Sometimes you want text to grow smoothly instead of jumping between breakpoints. `clamp(min, preferred, max)` is the tool.

```css
h1 {
  font-size: clamp(1.5rem, 4vw + 1rem, 3rem);
}
```

That reads:
- never smaller than `1.5rem`
- ideally `4vw + 1rem` (4% of viewport width plus 1rem)
- never bigger than `3rem`

On a phone the heading sits near the minimum; on a wide desktop it hits the maximum; in between it scales smoothly. This often replaces three or four media queries with one line:

```css
h1 { font-size: clamp(2rem, 5vw + 0.5rem, 3.5rem); }
h2 { font-size: clamp(1.5rem, 3vw + 0.5rem, 2.5rem); }
h3 { font-size: clamp(1.25rem, 2vw + 0.5rem, 1.75rem); }
```

You can use `clamp()` for spacing too — `padding: clamp(1rem, 5vw, 4rem)` gives generous padding on big screens and tight padding on phones.

---

## 12.12 Hide and show patterns

A common need: show something on desktop, hide it on mobile (or vice versa).

```css
/* Hidden on mobile, shown on tablet and up */
.desktop-only { display: none; }

@media (min-width: 768px) {
  .desktop-only { display: block; }
}

/* Shown only on mobile, hidden from tablet up */
.mobile-only { display: block; }

@media (min-width: 768px) {
  .mobile-only { display: none; }
}
```

For example, a desktop navbar shows full text links while a mobile screen shows a hamburger button. One note: `display: none` removes the element from the screen **and** from screen readers — usually fine, but never hide content that genuinely matters on mobile.

---

## 12.13 A complete responsive gallery

A page with a navbar that becomes a hamburger on mobile, a hero that scales with `clamp()`, and a gallery that adapts.

`index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Responsive gallery</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <header class="navbar">
      <strong class="navbar__brand">My Gallery</strong>
      <button class="navbar__menu mobile-only" aria-label="Menu">☰</button>
      <nav class="navbar__nav desktop-only">
        <a href="#">Home</a>
        <a href="#">Photos</a>
        <a href="#">About</a>
      </nav>
    </header>

    <section class="hero">
      <h1 class="hero__title">Photo gallery</h1>
      <p class="hero__text">Resize the window and watch the grid adapt.</p>
    </section>

    <section class="gallery">
      <figure class="card"><div class="thumb"></div><figcaption>Sunrise</figcaption></figure>
      <figure class="card"><div class="thumb"></div><figcaption>Mountain</figcaption></figure>
      <figure class="card"><div class="thumb"></div><figcaption>River</figcaption></figure>
      <figure class="card"><div class="thumb"></div><figcaption>Forest</figcaption></figure>
      <figure class="card"><div class="thumb"></div><figcaption>City</figcaption></figure>
      <figure class="card"><div class="thumb"></div><figcaption>Desert</figcaption></figure>
      <figure class="card"><div class="thumb"></div><figcaption>Ocean</figcaption></figure>
      <figure class="card"><div class="thumb"></div><figcaption>Lake</figcaption></figure>
    </section>
  </body>
</html>
```

`style.css`:

```css
*, *::before, *::after { box-sizing: border-box; }

:root { --max-width: 1100px; }

body {
  margin: 0;
  font-family: system-ui, Arial, sans-serif;
  color: #1f2937;
  background: #f9fafb;
  line-height: 1.6;
}

/* ---------- Utility classes ---------- */
.mobile-only  { display: block; }
.desktop-only { display: none; }

@media (min-width: 768px) {
  .mobile-only  { display: none; }
  .desktop-only { display: block; }
}

/* ---------- Navbar ---------- */
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

.navbar__brand { font-size: 18px; }

.navbar__menu {
  font-size: 24px;
  background: none;
  border: none;
  cursor: pointer;
}

.navbar__nav { display: flex; gap: 20px; }
.navbar__nav a { text-decoration: none; color: #374151; }
.navbar__nav a:hover { color: hsl(210, 80%, 45%); }

/* ---------- Hero ---------- */
.hero {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: clamp(2rem, 6vw, 5rem) 16px;
  text-align: center;
}

.hero__title {
  font-size: clamp(1.75rem, 5vw + 0.5rem, 3.5rem);
  line-height: 1.2;
  margin: 0 0 12px;
}

.hero__text { color: #4b5563; margin: 0; }

/* ---------- Gallery ---------- */
.gallery {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 0 16px 48px;

  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
}

.card {
  margin: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}

.thumb {
  height: 160px;
  background: linear-gradient(135deg, hsl(210, 80%, 60%), hsl(280, 60%, 60%));
}

figcaption { padding: 12px 16px; font-weight: 600; }
```

Open it and slowly drag the window from ~320px to ~1600px wide. You should see:

- The hamburger appears under 768px; the link list appears above.
- The heading grows smoothly thanks to `clamp()`.
- The gallery flows from 1 column → 2 → 3 → 4+ columns, driven entirely by the single `repeat(auto-fit, minmax(220px, 1fr))` line — no gallery media queries at all.

Try changing `220px` to `280px` and watch fewer, wider columns appear.

---

## 12.14 Common pitfalls

- **Forgot the viewport meta tag.** Everything looks zoomed out on a phone — check this first.
- **`fr` confusion.** `fr` is *leftover* space, not total space. `1fr 2fr` is one share and two shares of what remains after fixed columns.
- **Items overflow the cell?** Add `min-width: 0` to the grid item; its implicit minimum is its content, which can blow past the column.
- **Too many breakpoints.** If a layout needs two, use two. Five is usually a sign something is wrong.
- **Mixing `min-width` and `max-width`** in one file. Pick one (mobile-first means `min-width`) and stick with it.
- **Testing only in DevTools.** A great first check, but use a real phone before calling a page done.

---

## Practice Exercises

1. **Sidebar layout** — Build a layout with a fixed 240px sidebar on the left and a flexible main area (`grid-template-columns: 240px 1fr`) with a 16px gap. Resize — only the main area should change width.

2. **Responsive gallery** — Recreate the gallery in section 12.13 with your own colours and captions. Confirm by resizing that the column count adapts with **no** media queries on `.gallery`.

3. **Clamp the heading** — Write a hero heading that ranges from `1.5rem` on a phone to `4rem` on a wide desktop using a single `clamp()` line. No media queries allowed.

4. **Three-up cards** — Build a card grid showing 1 column under 640px, 2 columns from 640px–1023px, and 3 columns from 1024px up. Use Grid with `min-width` media queries so the cards line up evenly.

---

## Key Takeaways
- Grid is for **two-dimensional** layouts — rows and columns together; Flexbox is for one direction
- `repeat(auto-fit, minmax(220px, 1fr))` is the **responsive one-liner** you'll reach for again and again
- `grid-template-areas` reads like ASCII art and is great for whole-page layouts
- Always include the **viewport meta tag**, and design **mobile-first** with `min-width` queries
- Use the breakpoints **640 / 768 / 1024 / 1280** so your mental model matches Tailwind later
- `clamp(min, preferred, max)` scales type and spacing smoothly without breakpoints
- Next class: pull it all together — style the portfolio page from Class 7 into a polished, responsive site.
