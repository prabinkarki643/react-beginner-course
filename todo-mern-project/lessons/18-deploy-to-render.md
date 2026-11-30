# Class 18: Deploy to Render

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 17 (the API is complete and the ownership test passes)

## What You Will Learn

- What actually runs in production, and why it is not `tsx`.
- How to push to GitHub with `.env` still safely ignored.
- How to create a **Render** web service pointed at a folder inside your repository.
- Why you must never hard-code the port, and what Render expects you to bind to.
- The honest limits of the free tier, and how to demo around them.

---

## Where we are

Your API works beautifully on `localhost:4000`, where exactly one person on earth can reach it: you. Today it gets a public URL.

Nothing is added to `src/`. What changes is `package.json`, a GitHub repository, and a service on Render.

---

## 18.1 What deployment actually means

Four things have to be true for your API to work for somebody else:

1. A computer somewhere runs your code, continuously.
2. It has a public address.
3. It can reach your database.
4. It has your secrets — without them being in the repository.

**Render** handles 1 and 2: you point it at a GitHub repository, it installs, builds and runs your code, and gives you an `https://` URL. Atlas already handles 3. Point 4 is a dashboard form, and it is the one people get wrong.

> **Why Render and not Firebase Hosting?** Your React apps went to Firebase because they are *static* — HTML, CSS and JavaScript files a browser downloads. There is no program running. An Express API is the opposite: a long-running process that must stay alive waiting for requests. Firebase Hosting cannot do that. Render, Railway and Fly all can. (Your React front end still goes to Firebase, in Class 23.)

---

## 18.2 Development and production run differently

All course long you have used:

```bash
npm run dev     # tsx watch src/index.ts
```

`tsx` compiles your TypeScript in memory, every time you save. Wonderful for development, wrong for production: it recompiles on every start, it carries a compiler you do not need, and `typescript` is a **devDependency** that a production install may skip entirely.

Production does it in two separate steps:

```bash
npm run build   # tsc            → turns src/*.ts into dist/*.js
npm start       # node dist/index.js  → plain Node runs plain JavaScript
```

| | Development | Production |
| --- | --- | --- |
| Command | `npm run dev` | `npm run build`, then `npm start` |
| Tool | `tsx` | `tsc` once, then `node` |
| Restarts on save | Yes | No — it is not editing anything |
| TypeScript present at runtime | Yes | **No** |

The scripts have been in your `package.json` since Class 3:

```json
"scripts": {
  "dev": "tsx watch src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js",
  "typecheck": "tsc --noEmit"
}
```

### Test the production path locally first

Do this **before** going anywhere near Render. It is much easier to debug on your own machine.

```bash
npm run build
```

**Behaviour:** a `dist/` folder appears, mirroring `src/` but with `.js` files. No output means success — `tsc` is silent when it is happy.

```bash
npm start
```

**Behaviour:** `MongoDB connected successfully` and `Server running on http://localhost:4000`, exactly as with `npm run dev`. Hit `/api/health` to confirm.

> **If `npm run build` fails but `npm run dev` worked**, you have just found a real bug that `tsx` was hiding. `tsx` is forgiving about some type errors; `tsc` is not. Fix them now — Render will run `tsc` and refuse to deploy otherwise. This is also why `npm run typecheck` is worth running before every commit.

`dist/` is in `.gitignore` (Class 3) and should stay there. Build output is generated, not source; Render builds its own copy.

---

## 18.3 Push to GitHub

Render deploys from a repository, so the code has to be on GitHub.

### Check `.env` one last time

```bash
git status --short
```

**`.env` must not appear.** This is the final moment to catch it. If it is listed, stop — add it to `.gitignore`, and if it has *ever* been committed, treat every secret in it as public: generate a new `JWT_SECRET`, rotate the Atlas password, and regenerate your Mailtrap credentials. Deleting the file in a later commit does not remove it from the history.

Also confirm the committed template is there:

```bash
git check-ignore -v .env        # should print the .gitignore rule
git ls-files | grep env         # should list .env.example ONLY
```

### Create the repository

Using the GitHub CLI from the React course:

```bash
cd /path/to/react-beginner-course    # or wherever your project root is
git add .
git commit -m "Complete Todo API backend"
gh repo create todo-mern-project --private --source=. --push
```

**Behaviour:** `gh` creates the repository and pushes. It prints the URL.

> **`--private` is deliberate.** Nothing secret is committed, but a private repository is the right habit while you are learning. You can make it public later for your portfolio — after a careful look through the history.

If you prefer the website: create an empty repository, then

```bash
git remote add origin https://github.com/your-username/todo-mern-project.git
git branch -M main
git push -u origin main
```

### A note on your folder layout

If you followed the course structure, your repository root contains `todo-mern-project/backend/`, not `package.json`. That is fine — Render has a **Root Directory** setting for exactly this. Note the path from the repository root to the folder containing `package.json`; you will need it in a moment.

---

## 18.4 Prepare Atlas for production

Two things to check.

**Network access.** Render connects from an IP address you cannot predict, and it changes. In Atlas → **Network Access**, confirm `0.0.0.0/0` is still allowed. This is the trade-off we discussed in Class 6 — the password is still required.

**The database name.** Your connection string ends with `/todo-app`. You have two reasonable options:

| Option | How | Trade-off |
| --- | --- | --- |
| Share one database | Use the same string | Simple, but your local testing writes to live data |
| Separate databases | Change the name to `/todo-app-prod` in Render only | Cleaner, and free — it is one word in the string |

The second is better practice and costs nothing: MongoDB creates a database the first time something is written to it. Your live users and your experiments stay apart.

> **Remember Class 6's exercise?** This is why it mattered. Changing one word in the connection string gives you a completely separate production database, with no code change at all.

> **One free-tier detail worth knowing:** Render also offers a free Postgres database, and **those expire 30 days after creation**. Atlas M0 does not expire. That is part of why this course uses Atlas rather than Render's own database — a project that dies a month after you submit it is not a good portfolio piece.

---

## 18.5 Create the Render service

Sign up at [render.com](https://render.com) with your GitHub account — that way it can see your repositories.

**New** → **Web Service** → connect your repository.

| Setting | Value |
| --- | --- |
| **Name** | `todo-api-yourname` — becomes part of your URL |
| **Language** | Node |
| **Branch** | `main` |
| **Region** | Singapore (closest to Nepal) |
| **Root Directory** | `todo-mern-project/backend` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |
| **Instance Type** | **Free** |

Three of those deserve explanation.

**Root Directory** is the path to the folder holding `package.json`. Get this wrong and the build fails immediately with "no package.json found" — which is actually one of the friendlier errors you can get. Leave it blank only if `package.json` is at the repository root.

**Build Command** does two jobs: `npm install` fetches dependencies, `npm run build` runs `tsc` to produce `dist/`. Without the second half there is no `dist/`, and the start command fails with `Cannot find module '/opt/render/project/src/dist/index.js'`.

**Region** matters for the same reason as Class 6: every database query is a round trip. Put the API in the same region as your Atlas cluster where you can.

Do **not** click Create yet. Scroll to the environment variables first — a service that starts without them will only crash.

---

## 18.6 Environment variables

This is step 4 from section 18.1, and the one that catches everybody.

Your `.env` is **not** deployed. It is gitignored, correctly — so Render has never seen it. Every value has to be typed into the dashboard.

Under **Environment Variables**, add:

| Key | Value | Notes |
| --- | --- | --- |
| `MONGODB_URI` | your Atlas string | Consider `/todo-app-prod` |
| `JWT_SECRET` | **a new random value** | See below |
| `JWT_EXPIRES_IN` | `7d` | |
| `CLIENT_URL` | `http://localhost:5173` for now | Changed in Class 23 |
| `SMTP_HOST` | `sandbox.smtp.mailtrap.io` | |
| `SMTP_PORT` | `587` | |
| `MAIL_SECURE` | `false` | |
| `SMTP_USERNAME` | your Mailtrap username | |
| `SMTP_PASSWORD` | your Mailtrap password | |
| `SMTP_DEFAULT_FROM` | `no-reply@todo-app.example` | |
| `OTP_EXPIRY_MINUTES` | `10` | |

**Do not set `PORT`.** Render sets it for you — more on that next.

> **Generate a different `JWT_SECRET` for production.** Run the Class 4 command again and use a fresh value. Development secrets end up in screenshots, in chat messages to classmates, and in terminal scrollback. If production uses the same one, anybody who ever saw it can forge a token for your live API. Different environment, different secret — and it costs you one command.
>
> Side effect worth knowing: tokens issued by your local server will not work against the live one, and vice versa. That is not a bug; that is the secrets being genuinely different.

Now click **Create Web Service**.

**Behaviour:** the build log streams. You should see `npm install` run, then `tsc`, then:

```
==> Build successful 🎉
==> Running 'npm start'
MongoDB connected successfully
Server running on http://localhost:10000
==> Your service is live 🎉
```

Those two log lines are the ones from `index.ts` and `database.ts`, and seeing them is the proof that it all worked.

---

## 18.7 Why you must never hard-code the port

Look at that log again: **port 10000**, not 4000.

Render chooses the port and tells you through `process.env.PORT`. Its documented default is 10000. This is why Class 4 insisted on:

```ts
const PORT: number = Number(process.env.PORT) || 4000;
```

Hard-code `4000` and your service listens on a port Render is not forwarding traffic to. The deployment appears to succeed, the logs look healthy, and every request times out. Render eventually reports "no open ports detected" — one of the most confusing failures available, because nothing in your code is wrong except one number.

> **Render also requires binding to host `0.0.0.0`**: its docs say *"Every Render web service must bind to a port on host `0.0.0.0` to serve HTTP requests."*
>
> `app.listen(PORT, callback)` with no host argument already binds to all available interfaces, which satisfies this. But if you ever "tidy up" by writing `app.listen(PORT, "127.0.0.1")`, your service becomes reachable only from inside its own container. Leave the host out.

The log says `http://localhost:10000` because that string is hard-coded in our `console.log` — harmless, and a reminder that a log message is only ever as truthful as whoever wrote it.

---

## 18.8 Test the live API

Render gives you a URL like `https://todo-api-yourname.onrender.com`.

```bash
curl https://todo-api-yourname.onrender.com/api/health
```

**Behaviour:** `{"status":"ok","message":"Todo API is running"}` — over **HTTPS**, with a certificate Render provisioned for you, from a server you have never logged into.

### Point Postman at it

Remember Class 8's environment? This is the payoff. **Duplicate** the environment, call it **Todo API — Live**, and change one variable:

```
baseUrl = https://todo-api-yourname.onrender.com/api
```

Select it, and run your whole collection.

**Behaviour:** every request works against production, including register, login, the OTP flow and the ownership test. One variable changed; thirty requests moved environments.

Run the **ownership test** against the live API now. It is the one thing that must be true in production, and this is the first time you are testing the real thing.

> **Your live database starts empty** (especially with `/todo-app-prod`). Register fresh users. If login fails against production with credentials that work locally, that is correct — different database, different users.

---

## 18.9 The free tier, honestly

Three limits, from Render's own documentation. Know them, because one of them will affect your demo.

**Services spin down after 15 minutes of inactivity.** Render: *"Render spins down a Free web service that goes 15 minutes without receiving any inbound traffic."* The next request wakes it, and **reactivation takes roughly a minute**, during which the caller waits.

**750 instance hours per month**, per workspace. One service running continuously is about 730 hours, so a single always-on service fits — just. Two do not. Exceed it and Render suspends your free services until the next month.

**Outbound bandwidth and build minutes are also metered**, and are generous enough that a course project will not notice.

### What spin-down means for your defence

Picture the demo: you open your app, the examiner watches a spinner for a minute, and you explain that the server is waking up. Not ideal.

Four honest ways to handle it:

| Approach | Reality |
| --- | --- |
| **Warm it up first** | Load the API five minutes before you present. Simple, free, works. **Do this.** |
| Expect it and explain it | A good answer: name the tier, the limit, and the fix |
| An uptime pinger | Free services pinging every 10 minutes keep it awake — but it burns your 750 hours and Render discourages it |
| Pay | About $7/month removes spin-down entirely |

**Warm it up before you present**, and have the explanation ready. "It is a free instance that sleeps after fifteen minutes; a paid instance or a health-check ping removes it" is a confident, informed answer. Pretending not to know is not.

> Add it to your known-limitations slide alongside the others we have collected: no rate limiting, no refresh tokens, no email verification on registration, hard deletes, `localStorage` token storage.

### Health checks

Under **Settings** → **Health Check Path**, set `/api/health`.

Render then calls it to decide whether a deployment actually worked. Without it, Render only knows the process started — which it does even if the database connection failed. With it, a broken deployment is caught and the previous working version stays live.

This is `/api/health` finally earning its keep, five classes after you wrote it in Class 3.

### Automatic deployments

By default Render redeploys on every push to `main`. Watch this happen:

```bash
# make a small change, then
git add . && git commit -m "Tweak health message" && git push
```

**Behaviour:** Render starts a new build within seconds, and the live service updates once it succeeds. That is continuous deployment, and you now have it.

> **Which also means a broken push breaks production.** `npm run typecheck && npm run build` before pushing, every time. Your health check path limits the damage.

---

## 18.10 When things go wrong

| Message | Cause | Fix |
| --- | --- | --- |
| `No package.json found` | Root Directory wrong | Set it to the folder containing `package.json` |
| `Cannot find module '.../dist/index.js'` | Build command omitted `npm run build` | Use `npm install && npm run build` |
| `tsc: not found` | `typescript` in the wrong dependency group | It belongs in `devDependencies`; Render installs those by default during build |
| Build fails with type errors | `tsx` was hiding them | Run `npm run build` locally and fix properly |
| `No open ports detected` | Port hard-coded | `Number(process.env.PORT) \|\| 4000` |
| Deploy succeeds, all requests time out | Bound to `127.0.0.1` | Omit the host from `app.listen` |
| `JWT_SECRET is missing` or `MongoDB connection failed` | Environment variables not set in the dashboard | Add every one. `.env` is not deployed |
| `Could not connect to any servers` | Atlas Network Access | Allow `0.0.0.0/0` |
| `bad auth : authentication failed` | Password mistyped into the dashboard | Re-copy it. Watch for a trailing space |
| Works locally, 401 on live login | Different `JWT_SECRET` and different database | Expected. Register on production |
| First request takes a minute | Free-tier spin-down | Warm it up, or explain it |
| CORS error from your React app | `CLIENT_URL` still points at localhost | Class 23 |
| Service keeps restarting | Crashing on start-up | Read the logs — the real error is there |

> **The Logs tab is your terminal.** Every `console.log` and `console.error` you wrote goes there, including the `register error:` and `getTodos error:` lines from your controllers. That is why Class 10 insisted on logging the real error even while returning a vague message to the client — in production, those logs are the only thing you have.

---

## Practice Exercises

1. **Deploy it (20 minutes)** — Work through sections 18.3 to 18.8. Finish with: your live `/api/health` response, a successful registration against production, and your full Postman collection passing with `baseUrl` pointed at Render. Screenshot the build log showing `Your service is live`.

2. **Prove the port lesson** — Temporarily hard-code `const PORT = 4000;`, push, and watch the deployment. Record what Render reports and how long it takes to give up. Then restore `Number(process.env.PORT) || 4000`, push, and confirm it recovers. Write one sentence explaining what Render was waiting for.

3. **Measure the cold start** — Leave your service alone for 20 minutes. Then time a request:
   ```bash
   time curl -s -o /dev/null -w "%{http_code}\n" https://your-api.onrender.com/api/health
   ```
   Record it. Immediately run it again and record that. Write down both numbers and the explanation you would give an examiner.

4. **Break it safely** — Set the health check path to `/api/health`, then deliberately break `MONGODB_URI` in the dashboard and redeploy. Does the old version stay live? Read the logs and find the exact line from `database.ts` that reports the failure. Fix the variable, redeploy, and write two sentences on what the health check protected you from.

---

## Key Takeaways

- **Development runs `tsx`; production runs `tsc` once and then plain `node`.** TypeScript is not present at runtime.
- Run `npm run build` **locally first**. If it fails while `npm run dev` worked, `tsx` was hiding a real type error that Render will not forgive.
- Check `git status` for `.env` before every push. A secret committed once is in the history forever — rotate it rather than just deleting the file.
- **Root Directory** is the path to the folder containing `package.json`. **Build Command** must include `npm run build`, or there is no `dist/` to start.
- **Never hard-code the port.** Render sets `process.env.PORT` (default 10000), and a hard-coded port produces "no open ports detected" with nothing visibly wrong in your code.
- Render requires binding to host **`0.0.0.0`** — which `app.listen(PORT, callback)` already does. Never add `"127.0.0.1"`.
- **`.env` is not deployed.** Every variable must be entered in the dashboard, and `JWT_SECRET` should be a **new** value for production.
- A separate production database costs one word in the connection string. Use it.
- Free services **spin down after 15 minutes** and take about a minute to wake. **Warm it up before your demo**, and be able to explain the tier.
- Set the **health check path** so a broken deployment does not replace a working one.
- Pushing to `main` deploys automatically — so typecheck and build before you push.
- Next class: **Class 19 — Web App Setup & the API Client**: Part B begins, and your React skills meet your own API.
