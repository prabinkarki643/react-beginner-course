# Class 31: Deploy — Build, GitHub & Firebase Hosting

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 30 (your **My Portfolio** app is complete — portfolio page, contact form, and the products Dashboard all working with `npm run dev`)

## What You Will Learn
- What a **production build** is, how to create one with `npm run build`, and how to preview it locally with `npm run preview`.
- How to push your finished project to **GitHub** using the `gh` CLI you learned in Class 19.
- How to put your app on the internet for free with **Firebase Hosting**, so anyone can visit a real `https://…web.app` URL.
- Why a **single-page app (SPA)** needs a special "rewrite" rule so refreshing `/dashboard` doesn't break.
- What **environment variables** (`VITE_*`) are, and why our course doesn't need any.

Congratulations for making it to the final class. Today you take everything you built and **ship it to the world**.

---

## 31.1 What "deploying" actually means

Until now, your app has only ever run on **your computer**. When you type `npm run dev`, Vite starts a little development server at an address like `http://localhost:5173`. That address only exists on your machine — nobody else can visit it.

**Deploying** means copying your finished app onto a computer that is *always on and connected to the internet* (a "server"), and giving it a public web address. Think of it like the difference between cooking a meal in your own kitchen and putting that dish on the menu of a restaurant that anyone can walk into.

There are three steps, and we'll do them in order:

| Step | Tool | What it produces |
| --- | --- | --- |
| 1. Build | Vite (`npm run build`) | A `dist/` folder — your app, optimised |
| 2. Save the code | Git + GitHub (`gh`) | A public repository others can see |
| 3. Publish | Firebase Hosting | A live `https://…web.app` URL |

Let's go.

---

## 31.2 The production build — `npm run build`

Your source code (all those `.tsx` files, imports, and Tailwind classes) is written for **humans to read**. A web browser doesn't understand `.tsx`, and it certainly doesn't understand `@/components/...` imports. Someone has to translate your code into plain HTML, CSS and JavaScript that every browser understands, and make it as small and fast as possible.

That translator is the **build**. Run it from your project folder:

```bash
npm run build
```

You'll see output similar to this:

```
vite v6.0.0 building for production...
✓ 342 modules transformed.
dist/index.html                   0.46 kB │ gzip:  0.30 kB
dist/assets/index-a1b2c3.css     28.14 kB │ gzip:  6.02 kB
dist/assets/index-d4e5f6.js     241.87 kB │ gzip: 78.44 kB
✓ built in 3.21s
```

When it finishes, a new folder appears in your project: **`dist/`** (short for *distribution*). Open it and you'll see something like:

```
dist/
├── index.html
└── assets/
    ├── index-a1b2c3.css
    └── index-d4e5f6.js
```

This `dist/` folder **is your website**. Notice a few things:

- All your components have been bundled into a single small `.js` file.
- The filenames have odd codes like `-a1b2c3` in them. That's on purpose — it's called *cache-busting*, so browsers always fetch the newest version.
- The code is *minified* (whitespace removed, names shortened) so it downloads faster.

> **Do not edit files inside `dist/`.** It's generated automatically. Every time you run `npm run build`, Vite deletes it and makes a fresh one. You only edit `src/`.

### Check it locally before publishing — `npm run preview`

The `dist/` folder isn't running yet — it's just files. Before you send it to the internet, it's wise to test the *built* version exactly as visitors will see it:

```bash
npm run preview
```

```
➜  Local:   http://localhost:4173/
➜  press h + enter to show help
```

Open that address in your browser. This is **not** the dev server — there's no hot-reloading here. It's serving the real `dist/` files, so it behaves just like the deployed site will. Click around: the portfolio, the theme toggle, the Dashboard fetching products from DummyJSON. If it all works here, it will work live.

Press `Ctrl + C` in the terminal to stop the preview.

> **Try this**: with `npm run preview` running, visit `http://localhost:4173/dashboard` directly (type it in and press Enter). It works — because `preview` understands SPAs. Remember this feeling; in Section 33.5 we make sure Firebase does the same.

---

## 31.3 Push to GitHub with the `gh` CLI

Before publishing, let's save your code to **GitHub**. This gives you a backup, a shareable link for your CV, and a permanent home for the project. We'll use the **GitHub CLI (`gh`)** from Class 19.

First, make sure you're signed in (you did this in Class 19; run it again if unsure):

```bash
gh auth status
```

If it says you're not logged in, run `gh auth login` and follow the prompts (choose **GitHub.com** → **HTTPS** → **login with a web browser**).

### Turn the folder into a Git repository (if it isn't already)

If your project isn't yet tracked by Git, initialise it:

```bash
git init
git add .
git commit -m "Complete My Portfolio app"
```

If Git is already set up (you've committed before), just save your latest work:

```bash
git add .
git commit -m "Ready to deploy"
```

> **Important**: your `.gitignore` should already ignore `node_modules/` and `dist/` — these are generated and must never be committed. The default Vite template sets this up for you. Quickly confirm with `cat .gitignore` and check both are listed.

### Create the GitHub repo and push in one command

Here's the magic `gh` command that creates the repository on GitHub **and** uploads your code:

```bash
gh repo create my-portfolio --public --source=. --push
```

Reading it left to right:

| Part | Meaning |
| --- | --- |
| `gh repo create my-portfolio` | Make a new repo called `my-portfolio` |
| `--public` | Anyone can view it (great for a CV) |
| `--source=.` | Use the code in the current folder (`.`) |
| `--push` | Upload your commits straight away |

You'll see:

```
✓ Created repository your-username/my-portfolio on GitHub
✓ Added remote https://github.com/your-username/my-portfolio.git
✓ Pushed commits to https://github.com/your-username/my-portfolio.git
```

Visit `https://github.com/your-username/my-portfolio` — your code is now online. From now on, whenever you make changes, the workflow is simply:

```bash
git add .
git commit -m "Describe what you changed"
git push
```

---

## 31.4 Publish with Firebase Hosting

**Firebase Hosting** is a free service from Google that serves static websites (exactly what our `dist/` folder is) on fast servers with a proper `https://` address. It's a perfect fit for a Vite + React app.

### Install the Firebase tools

Install the Firebase command-line tool globally (the `-g` flag means "available everywhere on your machine", not just this project):

```bash
npm i -g firebase-tools
```

Check it installed:

```bash
firebase --version
```

```
13.29.1
```

### Log in

```bash
firebase login
```

This opens your browser and asks you to sign in with a Google account and grant permission. When it's done, the terminal shows:

```
✔  Success! Logged in as your.name@gmail.com
```

### Initialise Hosting

Now, **inside your project folder**, set up hosting:

```bash
firebase init hosting
```

Firebase asks you a short series of questions. Answer them **exactly** like this:

| Prompt | Your answer |
| --- | --- |
| *Please select an option* | **Create a new project** (or *Use an existing project* if you already made one) |
| *Unique project id* | e.g. `your-name-portfolio` (must be globally unique; add numbers if taken) |
| *What do you want to use as your public directory?* | **`dist`** ← this is the key answer |
| *Configure as a single-page app (rewrite all urls to /index.html)?* | **Yes** |
| *Set up automatic builds and deploys with GitHub?* | **No** (we deploy manually) |
| *File dist/index.html already exists. Overwrite?* | **No** ← never overwrite it |

Two things matter most here:

1. **Public directory = `dist`** — because that's the folder your build produced (Section 33.2).
2. **Single-page app = Yes** — we'll explain why in the next section, but the short version is: it stops page refreshes from breaking your routes.

> If you were asked to overwrite `dist/index.html` and you accidentally chose Yes, don't worry — just run `npm run build` again to regenerate it correctly.

---

## 31.5 The `firebase.json` file (and why the SPA rewrite matters)

`firebase init hosting` creates two files in your project:

- **`.firebaserc`** — remembers *which* Firebase project this folder deploys to.
- **`firebase.json`** — the hosting settings. Open it and you'll see:

```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

Let's read the important parts:

- `"public": "dist"` — serve the files from your build folder.
- `"ignore"` — don't upload these (config files, hidden files, `node_modules`).
- `"rewrites"` — **this is the single-page app rule**, and it's worth understanding.

### Why the rewrite is essential

Your app uses **React Router** (Class 28). When someone is on your live site and clicks the "Dashboard" link, React Router changes the URL to `/dashboard` *inside the browser* — no new file is requested from the server. That works perfectly.

But what happens if a visitor **types `https://your-site.web.app/dashboard` directly**, or **refreshes** the page while on `/dashboard`? The browser now asks Firebase's server for a file at `/dashboard`. There is no such file — your `dist/` only contains `index.html`. Without help, the server would return a **404 Not Found**.

The rewrite rule solves this. `"source": "**"` means *any* address, and `"destination": "/index.html"` means *always send back `index.html`*. So no matter which URL a visitor requests, Firebase hands them your app's `index.html`, React starts up, and **React Router** reads the URL and shows the right page.

> **Analogy**: Firebase is a receptionist who only has one door — `index.html`. Whoever asks for whatever room, the receptionist always points them through that one door, and once inside, React Router walks them to the correct room. Choosing **Yes** for the SPA question is what installs this receptionist.

---

## 31.6 Deploy — go live!

You have a build, a `firebase.json`, and you're logged in. Time to publish.

First, make sure your `dist/` is up to date (always build right before deploying):

```bash
npm run build
```

Then deploy just the hosting:

```bash
firebase deploy --only hosting
```

```
=== Deploying to 'your-name-portfolio'...

i  deploying hosting
i  hosting[your-name-portfolio]: beginning deploy...
i  hosting[your-name-portfolio]: found 4 files in dist
✔  hosting[your-name-portfolio]: file upload complete
i  hosting[your-name-portfolio]: finalizing version...
✔  hosting[your-name-portfolio]: release complete

✔  Deploy complete!

Hosting URL: https://your-name-portfolio.web.app
```

**Open that `Hosting URL` in your browser.** Your portfolio is now live on the real internet — you can send that link to anyone, anywhere.

Test everything on the live site:

- The portfolio page, the theme toggle, the contact form.
- Click through to **Dashboard** — products load from DummyJSON.
- **Refresh the page while on `/dashboard`** — thanks to the SPA rewrite, it stays put instead of showing a 404.

### Deploying updates later

Whenever you improve the app, the update loop is just three lines:

```bash
npm run build
firebase deploy --only hosting
git push
```

Build, deploy, and save your code to GitHub. That's the whole professional workflow.

---

## 31.7 A quick word on environment variables

You may have heard of **environment variables** — a way to store settings (like secret API keys) *outside* your code. In a Vite project they live in a file called `.env` and **must start with the prefix `VITE_`** to be visible to your app. You read them with `import.meta.env`:

```ts
// .env
VITE_API_BASE_URL=https://dummyjson.com

// somewhere in your code
const baseUrl = import.meta.env.VITE_API_BASE_URL
```

Two important beginner facts:

- **They are baked in at build time.** When you run `npm run build`, Vite copies each `VITE_` value directly into your bundled JavaScript. This means **anything in a `VITE_` variable is visible to anyone** who inspects your site. Never put a real secret (a private password or a paid API key) in a `VITE_` variable — front-end code cannot keep secrets.
- **Our course needs none.** Both APIs we used, **JSONPlaceholder** (`https://jsonplaceholder.typicode.com`) and **DummyJSON** (`https://dummyjson.com`), are completely public and free — no keys required. That's exactly why we chose them. So your portfolio deploys with **zero** configuration.

You now know they exist and when you'll reach for them — the moment you build something with a real, private back-end.

---

## Practice Exercises

**Ship it. Your final deliverable for the whole course is a live URL.**

1. **Build and preview** — Run `npm run build`, confirm a `dist/` folder appears, then `npm run preview` and click through every page (portfolio, theme toggle, contact, dashboard). Fix anything that misbehaves before deploying.
2. **Push to GitHub** — Commit your work and run `gh repo create my-portfolio --public --source=. --push`. Confirm your code appears at `https://github.com/your-username/my-portfolio`.
3. **Deploy to Firebase** — Install `firebase-tools`, run `firebase login` and `firebase init hosting` (public dir `dist`, SPA rewrite **Yes**, don't overwrite `index.html`), then `firebase deploy --only hosting`. Open the live `.web.app` URL and refresh `/dashboard` to confirm the SPA rewrite works.
4. **Submit** — Send your instructor **two links**: your live **`https://…web.app`** URL and your **GitHub repository** URL. That's your capstone submission. 🎉

---

## Key Takeaways
- `npm run build` translates your `src/` code into an optimised **`dist/`** folder — that folder *is* your website. Never edit it by hand.
- `npm run preview` serves the built `dist/` locally so you can test exactly what visitors will see before publishing.
- `gh repo create my-portfolio --public --source=. --push` creates a GitHub repo and uploads your code in one command; after that the loop is `git add` → `commit` → `push`.
- Firebase Hosting publishes `dist/` to a real `https://…web.app` URL. Set the public directory to **`dist`** and answer **Yes** to the single-page app question so the **rewrite** in `firebase.json` sends every URL to `index.html` and React Router takes over.
- Redeploy any time with `npm run build` then `firebase deploy --only hosting`.
- `VITE_*` environment variables are baked in at build time and are **never secret** — our public APIs need none.

**What's next — your journey from here.**

Take a moment. You started this course not knowing how to write a single line of code. Look at what you can do now:

- **HTML, CSS and JavaScript** — the foundations of every website (Classes 1–18).
- **TypeScript** — types that catch mistakes before they happen (Class 20).
- **React** — components, props, state, lists and conditional rendering (Classes 21–26).
- **Styling & theming** — Tailwind CSS, shadcn/ui and a dark/light theme (Classes 22 and 25).
- **Real forms** — shadcn Field, React Hook Form and Zod validation (Class 27).
- **Routing** — multiple pages with React Router (Class 28).
- **Real data** — Axios and React Query, with proper loading, error and empty states, plus mutations (Classes 29–30).
- **Shipping** — build, Git, GitHub and a live Firebase deployment (this class).

You built a complete, modern, professional-looking **portfolio and dashboard** — the kind of project real junior developers show at interviews — and you put it on the internet. That is a genuine achievement. Be proud of it.

**Where to go from here:**

- **Real back-ends and authentication** — right now your data comes from public placeholder APIs and your contact form opens an email client. The next step is a real server with a real database and real user log-ins. That's the front door to full-stack development.
- **Testing** — tools like Vitest and Playwright let you write tests that automatically check your app still works after every change. We only mentioned these; they're worth learning next.
- **Animations and polish** — libraries like Framer Motion add smooth, delightful motion to your interfaces.
- **Keep building.** The single best way to improve is to build your *own* ideas. Clone a website you like. Turn a spreadsheet into an app. Every project teaches you something new.
- **Look under the hood (optional).** The bonus **Class 32** opens up custom hooks, the Context API and providers — explaining exactly how the shadcn theme recipe you pasted back in Class 22 actually works.

**Ready for full-stack?** When you want to add real servers, databases and authentication, continue with the **MERN course** (MongoDB, Express, React, Node) at `/triton-college/react-node-course/`. It picks up exactly where the React skills you now have leave off.

Thank you for your curiosity and your hard work throughout this course. It has been a pleasure teaching you. Now go and build something wonderful.

— *Er. Prabin Karki*
