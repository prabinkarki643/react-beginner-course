# Class 8: Testing Your API with Postman

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 7 (the User model saves to Atlas), and Postman installed

## What You Will Learn

- Why you cannot test a POST request from the browser address bar.
- Postman's **collections**, **folders** and **environments**, and how to build yours.
- How **variables** like `{{baseUrl}}` save you from editing thirty requests.
- How a small **test script** saves your login token so you never paste one by hand.
- How to read a response properly — and why testing the **failure** cases is the real skill.

---

## Where we are

Ten endpoints are coming in the next nine classes. The curl commands have already grown to three lines with quotes that break differently on Windows. Time for a proper tool.

Nothing is added to `src/` today. What you build is a **Postman collection** — and you build it yourself, because a collection you assembled is one you understand. By the end of the course it will be the thing you demo from.

---

## 8.1 Why the browser is not enough

Type a URL and press Enter, and the browser always sends a **GET** with no body and no headers of your choosing. That tests exactly one of our thirteen endpoints properly.

It cannot:

- send a `POST`, `PUT`, `PATCH` or `DELETE`
- attach a JSON body
- set an `Authorization` header — so from Class 12, almost nothing is testable
- show you the status code without digging into dev tools

You need a tool that lets you control every part of the request from Class 1: method, path, headers, body.

---

## 8.2 Your first Postman request

Open Postman. You can **Skip and take me straight to the app** if you would rather not sign in — though signing in syncs your collection across machines, which is worth it if you move between college and home.

Make sure your server is running (`npm run dev`), then:

1. Click **New** → **HTTP Request**.
2. Leave the method as **GET**.
3. Enter `http://localhost:4000/api/health`.
4. Click **Send**.

**Behaviour:** the lower panel shows `{"status":"ok","message":"Todo API is running"}`, and along the top of that panel: **Status: 200 OK**, a time in milliseconds, and a size in bytes.

### A POST with a body

1. Change the method dropdown to **POST**.
2. URL: `http://localhost:4000/api/test-user` — temporarily re-add that route from Class 7 if you deleted it, or wait for Class 10 and use `/api/auth/register`.
3. Click the **Body** tab → choose **raw** → set the type dropdown on the right to **JSON**.
4. Type:
   ```json
   {
     "name": "Asha Rai",
     "email": "asha@example.com",
     "password": "secret123",
     "phone": "9800000001"
   }
   ```
5. **Send**.

**Behaviour:** 201 Created, with the new user — and no `password` field, thanks to Class 7.

> **Choosing "JSON" matters.** That dropdown sets the `Content-Type: application/json` header for you. Leave it on "Text" and Express's `express.json()` ignores the body, so `req.body` is `undefined` and you get a confusing validation error. Check the **Headers** tab to see what Postman added on your behalf.

The four tabs you will live in:

| Tab | For |
| --- | --- |
| **Params** | Query string values — `?completed=true`. Tick and untick them without editing the URL |
| **Authorization** | Tokens. From Class 12, this is where the Bearer token goes |
| **Headers** | Everything else. Postman adds some automatically |
| **Body** | The JSON you are sending |

---

## 8.3 Collections: do not leave requests loose

A single request is fine. Thirty loose requests are a mess.

A **collection** is a saved, organised, named set of requests. Create one:

1. Click **Collections** in the sidebar → **+** → name it **Todo API**.
2. Inside it, create folders: **Health**, **Auth**, **Todos**.
3. Drag your two requests into the right folders.
4. **Save** each one (`Ctrl/Cmd + S`), giving it a clear name.

Name requests after what they *do*, including the expected outcome where it is not obvious:

```
Health/
  GET /health
Auth/
  POST /auth/register
  POST /auth/register (duplicate email — expect 400)
  POST /auth/login
  POST /auth/login (wrong password — expect 401)
Todos/
  GET /todos
  POST /todos
  POST /todos (no token — expect 401)
```

> **Write the expected status in the name.** In six weeks, "POST /todos 2" tells you nothing. "POST /todos (title too short — expect 400)" tells you what it is for and whether it passed, at a glance.

---

## 8.4 Environments and variables

Every request says `http://localhost:4000`. In Class 18 your API moves to `https://todo-api-xxxx.onrender.com`. Editing thirty URLs by hand is both tedious and a guaranteed source of one you forget.

Use a variable instead.

1. Click the **Environments** tab in the sidebar → **+** → name it **Todo API — Local**.
2. Add these variables:

| Variable | Initial value |
| --- | --- |
| `baseUrl` | `http://localhost:4000/api` |
| `email` | `asha@example.com` |
| `password` | `secret123` |
| `token` | *(leave empty)* |

3. **Save**, then select **Todo API — Local** from the environment dropdown at the top right.

Now rewrite your request URLs using `{{baseUrl}}`:

```
{{baseUrl}}/health
{{baseUrl}}/auth/register
{{baseUrl}}/todos
```

**Behaviour:** the requests work exactly as before. Hover over `{{baseUrl}}` and Postman shows the value it will use. If it shows "unresolved variable", you have not selected the environment.

In Class 18 you duplicate this environment, call it **Todo API — Live**, change one value to your Render URL, and your entire collection runs against production. That is the whole payoff.

> **Keep secrets out of "Initial value".** Postman has two columns: **Initial value** (shared if you ever share the collection) and **Current value** (stays on your machine). Real passwords and tokens belong in **Current value** only. Set the `token` variable's type to **secret** so it is masked on screen.

---

## 8.5 Never paste a token by hand

From Class 11, logging in returns a token that every protected request needs. It is about 200 characters of unreadable text. Copying it by hand, every time it expires, is miserable — and the single thing that makes people give up on testing properly.

Postman can capture it for you. On your **POST /auth/login** request, open the **Scripts** tab (called **Tests** in older versions) and add:

```js
// Runs after the response arrives.
pm.test("200 OK", () => pm.response.to.have.status(200));

// Pull the token out of the response and store it in the environment.
const token = pm.response.json().data.token;
pm.environment.set("token", token);
```

Then on every protected request, go to the **Authorization** tab:

- **Type**: Bearer Token
- **Token**: `{{token}}`

**Behaviour:** send the login request once. The `token` variable in your environment fills in automatically, and every protected request works immediately. When the token expires, send login once more and everything works again.

> **The login endpoint does not exist yet** — it arrives in Class 11. Set this up then, and come back to this section. It is here now so you know it is possible before you start copying 200-character strings by hand.

### Set it once for the whole collection

Rather than configuring Authorization on each request: right-click the **collection** → **Edit** → **Authorization** → Bearer Token → `{{token}}`. Every request inherits it. For the handful that must have **no** token (register, login, and your deliberate 401 tests), set their Authorization type to **No Auth**.

---

## 8.6 Tests that check themselves

`pm.test` does more than store tokens. It turns a request into something that passes or fails without you squinting at JSON.

```js
// On POST /auth/register
pm.test("201 Created", () => pm.response.to.have.status(201));

pm.test("never returns the password", () =>
  pm.expect(pm.response.json().data.user).to.not.have.property("password"));
```

**Behaviour:** after sending, a **Test Results** tab appears with green ticks. Break something in your code and it turns red, with the reason.

That second test is worth having on day one. It is a permanent, automatic check that `select: false` is still doing its job — and it will catch the day somebody "helpfully" adds `.select("+password")` where it does not belong.

### Run the whole collection at once

Click the collection → **Run**. Postman sends every request in order and reports how many assertions passed.

**Behaviour:** a summary like `18 requests, 24 assertions, 0 failed`.

> **Order matters in a run.** Requests run top to bottom. Login must come before anything needing a token, and a request that deletes a todo must come after the ones that read it. If a collection run fails but each request passes individually, the order is your problem — not the code.

---

## 8.7 curl, for when Postman is not to hand

Worth knowing: it is on every machine, it goes in documentation, and it is what you will paste when asking for help online.

```bash
# GET
curl http://localhost:4000/api/health

# GET, showing the status code too
curl -i http://localhost:4000/api/health

# POST with a JSON body
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha Rai","email":"asha@example.com","password":"secret123","phone":"9800000001"}'

# With a token
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer eyJhbGciOi..."

# Just the status code — handy in a quick loop
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4000/api/health
```

| Flag | Means |
| --- | --- |
| `-X` | The method (default GET) |
| `-H` | Add a header. Repeat for more |
| `-d` | The request body |
| `-i` | Include the response headers |
| `-s` | Silent — no progress meter |

> **Windows:** single quotes do not work in PowerShell. Use Git Bash (installed with Git) for every curl command in this course, or stick to Postman.

---

## 8.8 Reading a response properly

Four things, every time — not just the body:

| Look at | Question it answers |
| --- | --- |
| **Status** | Did it work, and whose fault was it if not? |
| **Body** | Is the data the right shape, with the right fields? |
| **Time** | 10 ms or 3,000 ms? A slow endpoint is a bug waiting to be reported |
| **Size** | Are you accidentally sending 2 MB when 2 KB would do? |

And on the body, two habits:

- **Check what is *missing*.** Is `password` absent? Is `meta` present on a list?
- **Check the status matches the meaning.** A 200 carrying `{"message":"something went wrong"}` is a bug even though the body looks informative.

---

## 8.9 Test the failures. That is the job.

Anyone can check that a correct request works. The requests that find bugs are the wrong ones.

For every endpoint you build from here, add requests for these:

| Category | Example |
| --- | --- |
| Missing required field | Register with no email |
| Wrong type or format | `"email": "not-an-email"` |
| Too short, too long | A two-letter title; a 300-character one |
| Value not in the list | `"priority": "urgent"` |
| No token | Any protected route with Authorization off |
| Rubbish token | `Authorization: Bearer nonsense` |
| Malformed id | `/todos/not-a-real-id` → 400 |
| Valid id, no such record | `/todos/000000000000000000000000` → 404 |
| Duplicate | Register the same email twice |
| **Somebody else's data** | **Class 17 — must be 403** |

That last row is the one that matters most, and it is the one nobody thinks to test. From Class 16 your todos have owners. The test is: register a second person, log in as them, and try to read, update and delete the first person's todo. All three must answer **403**.

> **Keep two tokens.** Add a second environment variable, `otherToken`, and a second login request that saves into it. Then you can switch between "me" and "somebody else" in one click, which is what makes the ownership test a ten-second check rather than a ten-minute one.

### The pattern to internalise

For each endpoint: **one request that works, and three that should not.** Name each with its expected status. Add a `pm.test` for the status. Then a collection run tells you in two seconds whether today's changes broke anything.

---

## 8.10 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Error: connect ECONNREFUSED 127.0.0.1:4000` | Server not running | `npm run dev` in another terminal |
| `{{baseUrl}}` shown literally, or "unresolved variable" | No environment selected | Pick it from the dropdown, top right |
| `req.body` undefined on the server | Body type not set to JSON | Body → raw → **JSON** |
| 401 on every protected request | `token` variable empty or expired | Send login again |
| `pm.response.json()` throws in a script | The response was not JSON — often an HTML 404 | Check the URL; check your 404 handler returns JSON |
| Works in Postman, CORS error in React | Normal — Postman has no origin rule | Configure `cors` (Class 5) |
| Collection run fails, individual requests pass | Wrong order | Login first; reads before deletes |
| Token works, then stops after a week | It expired — `JWT_EXPIRES_IN=7d` | Log in again. Working as designed |

---

## Practice Exercises

1. **Build the collection (15 minutes)** — Create the **Todo API** collection with **Health**, **Auth** and **Todos** folders, and the **Todo API — Local** environment with `baseUrl`, `email`, `password` and `token`. Add every endpoint that exists so far, using `{{baseUrl}}` in each. Save it.

2. **One pass, three failures** — For `POST /api/test-user` (or `/auth/register` if you are reading this later), add four requests: one valid, one with no email, one with an invalid email, one duplicating an existing email. Name each with its expected status. Add a `pm.test` asserting the status on all four. Run the folder and get four green ticks.

3. **Write a test that would catch a real bug** — On your register request, add a test asserting the response has no `password` property. Then deliberately break it: temporarily change `select: false` to `select: true` in `User.ts`, re-run, and watch the test go red. Put it back. Write one sentence on why this test is worth keeping forever.

4. **curl the same thing** — Take one Postman POST request and write it as curl. Run it in Git Bash and confirm you get the identical response. Then add `-i` and write down the three response headers you find most useful.

---

## Key Takeaways

- The browser address bar can only send GET requests with no body and no headers. It cannot test your API.
- Organise everything into a **collection** with folders, and name each request with its **expected status**.
- Use an **environment** with `{{baseUrl}}`, so one edit moves your whole collection to the live server in Class 18.
- A two-line **script** on the login request captures the token into `{{token}}`. Never paste a token by hand.
- Set Bearer auth on the **collection**, and override to **No Auth** on the few public requests.
- `pm.test` assertions turn requests into checks that pass or fail by themselves, and a **collection run** re-checks everything in seconds.
- Read the **status, body, time and size** — and notice what is *missing* from the body.
- **Testing the failures is the job.** One request that works, three that should not, for every endpoint.
- Next class: **Class 9 — Validation with express-validator**: because Postman proved just how much rubbish a client can send.
