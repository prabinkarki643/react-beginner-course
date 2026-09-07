# React + TypeScript — Project Essentials ✅

A quick recipe of the tools and habits from this course. **Whenever you build a new React project, follow these steps** — they are exactly how we built the two reference projects (`junior-developer-portfolio/` and `school-portfolio/`).

> Each point links to the lesson where we learned it. When in doubt, open the lesson or the reference project code.

---

## 1. Set up with the shadcn Vite CLI

Scaffold the whole modern stack in **one command** — Vite + React + TypeScript + Tailwind CSS + shadcn/ui together:

```bash
npx shadcn@latest init -t vite
```

📖 [Lesson 21 — React + shadcn Project Setup](lessons/21-react-and-shadcn-setup.md)

## 2. Style with Tailwind CSS

We use **Tailwind CSS** for styling in *every* React project — no separate `.css` files, just utility classes in `className`. Keep the docs open while you work:

- **Docs:** https://tailwindcss.com/docs

📖 [Lesson 25 — Styling with Tailwind & shadcn Components](lessons/25-tailwind-and-shadcn-components.md)

## 3. Use shadcn/ui components

Don't build buttons, cards, inputs and dialogs from scratch — **add ready-made shadcn components** and edit them if needed. Add any component with:

```bash
npx shadcn@latest add button card badge input   # add the ones you need
```

- **Components docs:** https://ui.shadcn.com/docs/components

📖 [Lesson 21](lessons/21-react-and-shadcn-setup.md) & [Lesson 25](lessons/25-tailwind-and-shadcn-components.md)

## 4. Forms → React Hook Form + Zod

For **any** form (contact, login, sign-up…), always use **React Hook Form** with **Zod** validation, wired to the shadcn `Field` component. Less code, proper validation, clear error messages.

📖 [Lesson 27 — Forms with shadcn Field, React Hook Form & Zod](lessons/27-forms-field-rhf-zod.md)

## 5. Multi-page website → React Router

If your site has **more than one page**, use **React Router** (`BrowserRouter`, `Routes`, `Route`, `Link`/`NavLink`). One layout (Navbar + Footer), and the page in the middle swaps by URL.

📖 [Lesson 28 — React Router v6](lessons/28-react-router-v6.md)

## 6. API calls → Axios + React Query

To fetch or change data from an API, always use **Axios** (the HTTP client) together with **React Query / TanStack Query** — it handles loading, error and caching for you, so you write far less code.

📖 [Lesson 29 — useEffect, Axios & React Query](lessons/29-useeffect-axios-react-query.md) · [Lesson 30 — Mutations & States](lessons/30-mutations-loading-error-empty.md)

## 7. Deploy for free → Firebase or Vercel

When it's ready, put it online for free with **Firebase Hosting** (what we used in class) or **Vercel**. Run `npm run build`, then deploy.

📖 [Lesson 31 — Deploy: Build, GitHub & Firebase Hosting](lessons/31-deploy-github-firebase.md)

---

## Good habits (that apply to every project)

- **Keep content in a `src/data/` folder** and import it into components — change data, not markup.
- **Use TypeScript everywhere** (`.tsx`) and type your props with `interface`.
- **Small components** — one job each, composed together like LEGO bricks.
- **Commit often** with clear messages, and push to **GitHub**.
- **Test as you go** — check it on mobile widths, and test your forms with empty/invalid/valid input.

---

## See it all working

Both reference projects in this repo use **every** point above. Read their code:

- [`junior-developer-portfolio/`](junior-developer-portfolio/) — the project we built together in class
- [`school-portfolio/`](school-portfolio/) — a multi-page site built with the same patterns

**Keep this checklist — it is the recipe for every React project you build. 🚀**
