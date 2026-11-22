# Class 23: Deploy the Web App

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 22 (todo CRUD works locally), and Class 18 (the API is live on Render)

## What You Will Learn

- How to build the app for production with the **live** API URL.
- Why a React Router app needs a **rewrite rule**, and what breaks without one.
- Deploying to **Firebase Hosting**, as in React Class 31.
- The **last CORS step** — and why your app will not work until you do it.
- An **end-to-end demo checklist**, and how to handle the free tier in front of an examiner.

---

## Where we are

Two halves, both working, both reachable only from your laptop:

```
backend/   →  live on Render           ✅ (Class 18)
webapp/    →  localhost:5173 only      ← today
```

By the end of this class a classmate can open a URL, register their own account, and manage their own todos — on their own phone, from anywhere.

Nothing new is written today. This is configuration, and one setting on Render that catches everybody.

---

## 23.1 Point the build at the live API

Your `.env.local` still says `http://localhost:4000/api`. That file is for development, and it is gitignored.

Vite reads a different file for production builds: **`.env.production`**.

```bash
# webapp/.env.production
VITE_API_URL=https://todo-api-yourname.onrender.com/api
```

| File | Used by |
| --- | --- |
| `.env.local` | `npm run dev` |
| `.env.production` | `npm run build` |

Now `npm run dev` keeps talking to localhost while `npm run build` produces a bundle pointing at Render. No code change, no switching values by hand before each deploy.

> **Is it safe to commit `.env.production`?** Yes — and it is the right thing to do. It contains one public URL. Remember Class 19: everything in a front-end build is readable by anyone, so a value in there is published whether you commit it or not. There is no secret here to protect.
>
> `.env.local` stays gitignored purely because it is *yours* — it may point at a different port or a classmate's API.

### Build it and check

```bash
cd webapp
npm run build
```

**Behaviour:** Vite writes `dist/` and reports the bundle sizes.

**Now verify the URL actually got baked in**, because a typo here produces an app that silently cannot reach anything:

```bash
grep -o "https://[a-z0-9.-]*onrender.com" dist/assets/*.js | head -1
```

**Behaviour:** your Render URL. If it prints nothing, the variable did not reach the build — check the filename is exactly `.env.production` and the key starts with `VITE_`.

Then run the built files locally:

```bash
npm run preview
```

**Behaviour:** a server on **http://localhost:4173** serving the production bundle. Open it.

It will **fail to log in**, and the console will show a CORS error. That is correct, and section 23.4 is the fix — but seeing it now, before deploying, means you will recognise it rather than panic.

> **Always `npm run preview` before deploying.** It runs the real built output rather than the dev server, which catches problems the dev server hides: missing environment variables, bad asset paths, and anything that depended on hot reloading.

---

## 23.2 The rewrite rule, and why it matters

This single setting breaks more student deployments than anything else, and the symptom looks like a server fault.

Your app is a **single-page application**. There is one real file, `index.html`. React Router then fakes the URL bar — `/todos`, `/profile`, `/login` are not files on disk; they are JavaScript deciding what to render.

That works while you are clicking links, because the browser never asks the server about them.

But type `https://your-app.web.app/todos` directly, or press F5 while on that page, and the browser asks the host for a file at `/todos`. There is no such file. Default answer: **404**.

```
Clicking a link to /todos      →  React Router handles it   →  ✅ works
Refreshing while on /todos     →  browser asks host for /todos  →  ❌ 404
```

The fix is to tell the host: *whatever path you are asked for, serve `index.html` and let React work it out.*

```json
// webapp/firebase.json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

That `rewrites` block is the whole thing. Every hosting provider has its own name for it — Vercel calls it rewrites, Netlify uses a `_redirects` file, nginx uses `try_files` — but every SPA on every host needs it.

> **The symptom to recognise:** the app works when you click around, but a refresh or a shared link gives a 404. That is always a missing rewrite rule, and it is never a problem with your React code. Students lose hours to this because the error looks like a hosting failure.

You met this in React Class 31. Same rule, same reason.

---

## 23.3 Deploy to Firebase Hosting

Same tool and flow as React Class 31.

```bash
npm install -g firebase-tools
firebase login
```

**Behaviour:** a browser window opens for your Google account.

```bash
cd webapp
firebase init hosting
```

Answers:

| Question | Answer |
| --- | --- |
| Use an existing project or create new | Create a new one, e.g. `todo-app-yourname` |
| Public directory | **`dist`** |
| Configure as a single-page app (rewrite to /index.html) | **Yes** |
| Set up automatic builds with GitHub | No (for now) |
| Overwrite `dist/index.html`? | **No** |

> **That third answer is the rewrite rule.** Saying yes writes the `rewrites` block for you. If you answered no, add it to `firebase.json` by hand as shown above.
>
> **And that last answer matters.** Firebase offers to write a placeholder `index.html` into `dist/`. Saying yes overwrites your built app with a "Welcome to Firebase" page, and you deploy that instead. Always say **no**.

Then:

```bash
npm run build
firebase deploy
```

**Behaviour:**

```
✔  Deploy complete!
Hosting URL: https://todo-app-yourname.web.app
```

Open it. The login page loads, over HTTPS, from a URL anybody can reach.

Try logging in. **It will fail.** On to the step everybody forgets.

---

## 23.4 The last CORS step

Your API's `CLIENT_URL` is still `http://localhost:5173`, so its CORS policy allows that origin and no other (Class 5). Your app now lives at `https://todo-app-yourname.web.app`, which is **not** that origin.

**Behaviour in the browser console:**

```
Access to XMLHttpRequest at 'https://todo-api-yourname.onrender.com/api/auth/login'
from origin 'https://todo-app-yourname.web.app' has been blocked by CORS policy:
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

Fix it on **Render**, not in your code:

1. Render dashboard → your service → **Environment**.
2. Change `CLIENT_URL` to `https://todo-app-yourname.web.app`
3. Save. Render restarts the service automatically.

**No trailing slash.** `https://todo-app-yourname.web.app/` does not match `https://todo-app-yourname.web.app`, and the resulting error is identical to having no setting at all.

Wait for the restart, reload your app, and log in.

**Behaviour:** it works. Your deployed React app is talking to your deployed API, which is talking to your Atlas database.

> **Note where the fix was.** Nothing in the front end changed. CORS is a rule *the server states* and *the browser enforces* — so the server is the only place it can be configured. This is the Class 5 lesson, in production.

### Firebase gives you two URLs

Both `todo-app-yourname.web.app` and `todo-app-yourname.firebaseapp.com` serve the same site. If you use both, CORS will reject the one not in `CLIENT_URL`.

Your backend allows a single origin. Pick `.web.app`, use it consistently, and share only that one.

> **Allowing several origins** means changing `cors({ origin: ... })` to accept an array or a function. Worth knowing it exists — but one origin is simpler and you should not add configuration you do not need.

---

## 23.5 The end-to-end checklist

Run every line. This is also exactly what to demonstrate in your defence.

### Accounts and auth

- [ ] Open the live URL in a **private window** (no cached token)
- [ ] Register a brand-new account → lands on the todos page
- [ ] Log out → back to login
- [ ] Log in again → works
- [ ] Press **F5** on `/todos` → still logged in, **no 404** (the rewrite rule)
- [ ] Open `https://your-app.web.app/profile` **directly** in a new tab → loads, no 404
- [ ] Log in with a wrong password → `Invalid email or password`
- [ ] Register the same email twice → "already exists"

### Profile and password

- [ ] Edit your name → saves, and the nav bar updates immediately
- [ ] Change your password → log out, log in with the new one
- [ ] Forgot password → code arrives in **Mailtrap** → reset → log in
- [ ] Reuse the same code → refused

### Todos

- [ ] Create three todos with different priorities
- [ ] Tick one → struck through. **Un-tick it** → back to normal
- [ ] Edit a title → updates
- [ ] Delete one → confirm dialog, then gone
- [ ] Search → narrows. Try different capitals
- [ ] Filter by priority → correct subset
- [ ] Create 15 todos → pagination appears and works

### The one that matters most

- [ ] Register a **second** account in a different browser or private window
- [ ] Confirm its todo list is **empty** — none of the first account's todos
- [ ] Create a todo as the second user; confirm the first user cannot see it
- [ ] In the console, as the second user, request the first user's todo by id → **403**
- [ ] Confirm you are **not** logged out by that 403

> **Do the last block in front of the examiner.** Two browser windows side by side, two accounts, and a visible 403. It takes thirty seconds and it demonstrates the single hardest thing in the project — that your data is genuinely private. Most student projects cannot show this, because most never implemented it.

### On a phone

- [ ] Open the URL on your phone
- [ ] Register, create a todo, tick it
- [ ] Check the reset-code field brings up a **numeric keypad** (Class 21)

---

## 23.6 Demo day, honestly

Three things will go wrong if you do not plan for them.

**1. The cold start.** Render's free tier spins down after 15 minutes of inactivity and takes about a minute to wake (Class 18). If your API has been idle, the first login hangs for a minute while an examiner watches.

**Load the app five minutes before you present.** Then keep the tab open — any activity resets the timer. Have the explanation ready anyway: *"it is a free instance that sleeps after fifteen minutes; a paid instance or a health-check ping removes it."*

**2. The venue's network.** Both your services are on the public internet, so you need working Wi-Fi. Have a phone hotspot ready, and a screen recording of the full flow as a fallback. A recorded demo is far better than a silent spinner.

**3. An empty database.** A fresh account shows an empty list, which is a dull first impression. Either seed a few todos beforehand, or make registering a brand-new account part of the story — showing the empty state and then filling it is a perfectly good demo.

### What to say about the limitations

You have collected these honestly through eighteen classes. Put them on a slide and say them before you are asked:

| Limitation | What you would do |
| --- | --- |
| Token in `localStorage` | An `httpOnly` cookie resists XSS, at the cost of CSRF protection |
| No token revocation | A short access token plus a revocable refresh token |
| No rate limiting | `express-rate-limit` on login and forgot-password |
| No email verification at sign-up | Reuse the Class 15 OTP machinery — `purpose` already supports it |
| Hard delete | A `deletedAt` field, filtered from every query, enabling undo |
| Free-tier cold start | A paid instance, or a health-check ping |
| Priority sorts alphabetically | A numeric `priorityOrder` field (Class 17, exercise 4) |
| Error matching on message text | An error `code` in the response envelope (Class 21) |

> **Naming your own limitations is a strength, not a weakness.** It shows you understand the system rather than merely finishing it. An examiner who finds a flaw you have already identified and explained will mark you higher than one who finds a flaw you did not know about.

---

## 23.7 Keeping it deployable

Two scripts and a habit.

```json
// webapp/package.json
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "deploy": "npm run build && firebase deploy"
}
```

`npm run deploy` is then one command. Note `build` runs `tsc -b` first, so a type error stops the deployment rather than shipping broken code.

The habit, before every deploy:

```bash
npm run build && npm run preview     # does the real bundle work?
```

And remember from Class 18: **pushing to `main` redeploys your API automatically.** The front end does not redeploy itself — you run `firebase deploy`. Two halves, two deployment triggers; do not assume a `git push` updated the app.

### Document it in the README

Add to `todo-mern-project/README.md` (or your report):

```markdown
## Live

- Web app: https://todo-app-yourname.web.app
- API: https://todo-api-yourname.onrender.com/api/health

Note: the API is on Render's free tier and sleeps after 15 minutes of
inactivity. The first request may take about a minute.
```

That note is two lines, and it is the difference between a coordinator thinking your project is broken and understanding it is a free tier.

---

## 23.8 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| 404 on refresh, or on a direct link | No rewrite rule | Add `rewrites` to `firebase.json`, rebuild, redeploy |
| "Welcome to Firebase" page | Let `firebase init` overwrite `index.html` | Rebuild and redeploy; answer **no** next time |
| CORS error from the live app | `CLIENT_URL` still localhost | Update it on Render. **No trailing slash** |
| Works on `.web.app`, CORS on `.firebaseapp.com` | Only one origin allowed | Use one URL consistently |
| App calls `localhost:4000` in production | `.env.production` missing or misnamed | Check the name and the `VITE_` prefix; rebuild |
| Login hangs for a minute, then works | Free-tier cold start | Warm it up before demoing |
| Blank white page, console shows 404s for assets | Wrong `public` directory | It is `dist` |
| Old version still served | Browser cache | Hard reload, or a private window |
| Deploy succeeds, nothing changed | Forgot `npm run build` first | Use the `deploy` script |
| `firebase: command not found` | CLI not installed globally | `npm install -g firebase-tools` |
| Mixed-content warning | Calling `http://` from an `https://` page | Your Render URL must be `https://` |

---

## Practice Exercises

1. **Deploy it, then break the rewrite (20 minutes)** — Deploy and complete the checklist in 23.5. Then remove the `rewrites` block, redeploy, and try refreshing on `/todos`. Record exactly what you see. Restore it, redeploy, confirm the fix. Write one sentence explaining what the host was being asked for.

2. **Prove the CORS direction** — With the live app working, change `CLIENT_URL` on Render to something wrong and reload your app. Record the console error. Then confirm with `curl https://your-api.onrender.com/api/health` that the API is **perfectly healthy**. Write two sentences on why the app failed while the API was fine, and where the fix had to go.

3. **Measure and document the cold start** — Leave the API alone for 20 minutes, then time the first request and the second:
   ```bash
   time curl -s -o /dev/null -w "%{http_code}\n" https://your-api.onrender.com/api/health
   ```
   Add both numbers, and the explanation, to the "Live" section of your README.

4. **Write the defence slide** — Produce one slide listing five known limitations of your finished project, each with what you would do about it. Use the table in 23.6 as a starting point, but write it in your own words and add anything you noticed yourself. Then, for one of them, write the three-sentence answer you would give if an examiner asked you to go deeper.

---

## Key Takeaways

- **`.env.production`** supplies the live API URL to `npm run build`, while `.env.local` keeps `npm run dev` on localhost. Commit the former — it holds nothing secret.
- Always **`npm run preview`** before deploying. The dev server hides problems the real bundle will not.
- A single-page app **needs a rewrite rule** sending every path to `index.html`. Without it, refreshing or sharing a link gives a 404 — which looks like a hosting fault and is not.
- Say **no** when `firebase init` offers to overwrite `dist/index.html`.
- After deploying, **update `CLIENT_URL` on Render**. Nothing in the front end changes — CORS is stated by the server and enforced by the browser.
- **No trailing slash** on `CLIENT_URL`, and pick one Firebase domain and stay with it.
- Run the **whole end-to-end checklist**, including the two-account ownership test. That test is the hardest thing in your project and the thing most student projects cannot demonstrate.
- **Warm up the free instance before you present**, and be ready to explain the 15-minute spin-down.
- **Name your own limitations.** Knowing what you did not build, and what you would do instead, is what separates finishing a project from understanding it.
- **You have built a complete full-stack application**: a validated, authenticated, owner-scoped REST API with password reset by email, deployed and talking to a deployed React front end. That is the whole course.
