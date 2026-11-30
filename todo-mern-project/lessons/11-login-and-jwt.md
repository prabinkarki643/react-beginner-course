# Class 11: Login & JSON Web Tokens

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 10 (`POST /api/auth/register` works and stores a bcrypt hash)

## What You Will Learn

- The problem JWTs solve: **HTTP forgets you** between requests.
- A token's three parts — and the fact that the payload is **readable by anyone**.
- What signing with a secret actually guarantees, and what it does not.
- `POST /api/auth/login`, including why both failures must look identical.
- What to put in a token, what to keep out, and how long it should live.

---

## Where we are

Registering works. Logging in does not, and there is no way for the server to know who is making a request.

Today:

```
src/
├── controllers/authController.ts    # + generateToken, + login
├── routes/authRoutes.ts             # + POST /login
└── validators/auth.validator.ts     # loginValidator (written in Class 9)
```

---

## 11.1 The problem

Remember rule 3 from Class 1: **the server forgets you immediately**. Each request arrives knowing nothing about the last one. That is what *stateless* means, and it is deliberate — it is what lets one API serve millions of people, or run on ten servers at once with no shared memory.

But it creates an obvious puzzle:

```
Request 1:  POST /api/auth/login    { email, password }      →  "Correct!"
Request 2:  GET  /api/todos                                  →  "...who are you?"
```

The server checked the password a moment ago. By the next request it has no idea who sent it.

### The obvious wrong answers

**Send the password every time.** It would work. It is also appalling: the password crosses the network on every single request, and every server log and crash report becomes a leak.

**Remember them on the server (sessions).** Keep a list of who is logged in, and give each person an id to send back. This is a real, respectable approach — but it means the server holds state. Restart it and everyone is logged out. Run two servers and the second does not recognise the first's visitors. You need shared storage, which is another thing to run and pay for.

**The JWT answer:** give the user a note saying who they are, in a form they **cannot forge**. They hand it back with each request. The server reads the note and verifies it has not been tampered with — storing nothing.

> **The cinema ticket analogy.** The box office does not keep a list of everyone admitted. It gives you a printed ticket. You show it at the door; the usher checks it is genuine, not a photocopy, and not for yesterday. The usher does not need to remember you, phone the box office, or look you up. Everything needed is on the ticket, and the ticket cannot be convincingly faked.

---

## 11.2 What a token actually is

A JWT is three base64 chunks joined by dots:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjAyZjliMyIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk1MzU3MTA3LCJleHAiOjE3OTU5NjE5MDd9.q1NXiRiNm-lg_uMf8lM38HY-V6xBVlxTbhZQ7bY3GT4
└──────── header ────────┘ └──────────────── payload ──────────────┘ └──── signature ────┘
```

| Part | Holds | Secret? |
| --- | --- | --- |
| **Header** | Which algorithm signed it | No |
| **Payload** | Your data — who this is | **No. Readable by anyone.** |
| **Signature** | Proof it has not been altered | Cannot be forged without the secret |

### Go and read one right now

Take the token from your next login, go to [jwt.io](https://jwt.io), and paste it in.

**Behaviour:** the site shows your payload in plain text — `userId`, `role`, `iat`, `exp` — without asking for any password or secret.

**That is not a bug.** Base64 is not encryption; it is just a way of writing bytes as safe characters. Anyone holding a token can read everything inside it.

> **The single most important sentence about JWTs: a token is signed, not encrypted.** Signing stops people *changing* it. It does nothing to stop them *reading* it.
>
> So never put anything in a payload that the user should not see: no password, no password hash, no private notes, no other users' data. Put an id and a role. That is it.

### What the signature guarantees

The signature is computed from the header, the payload **and your `JWT_SECRET`**:

```
signature = HMAC-SHA256(header + "." + payload, JWT_SECRET)
```

Now suppose an attacker edits the payload from `"role":"user"` to `"role":"admin"`. Easy — it is just base64. But the signature no longer matches the altered payload, and to compute a correct one they would need `JWT_SECRET`, which never leaves your server.

So `jwt.verify` fails and your API returns 401.

This is exactly why Class 4 made you generate a long random secret, and why the import-order trap mattered so much. If your secret is `"fallback-secret"` — a string published in a thousand tutorials — then **anyone can mint a valid admin token for your API**. The signature is only as strong as the secret behind it.

---

## 11.3 Issuing a token

Add to the top of `authController.ts`:

```ts
// backend/src/controllers/authController.ts
import jwt, { type SignOptions } from "jsonwebtoken";

// index.ts loads .env before this file runs, so the value is here by now.
const JWT_SECRET: string = process.env.JWT_SECRET || "";

// The string from .env ("7d", "24h") is exactly what jsonwebtoken expects,
// but TypeScript cannot know that from a plain string, so we tell it.
const JWT_OPTIONS: SignOptions = {
  expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"],
};

export interface TokenPayload {
  userId: string;
  role: UserRole;
}

/** Builds the signed token a client will send back on every future request. */
const generateToken = (user: IUser): string => {
  const payload: TokenPayload = {
    userId: user._id.toString(),
    role: user.role,
  };
  return jwt.sign(payload, JWT_SECRET, JWT_OPTIONS);
};
```

Import `UserRole` alongside `IUser`:

```ts
import User, { type IUser, type UserRole } from "../models/User";
```

> **`TokenPayload` moves house next class.** Class 12 writes `middleware/auth.ts`, which has to *verify* tokens using the same shape. Rather than describing it twice, we will move this interface there and import it back. Define it here today; move it next class.

### Now `JWT_SECRET` is finally required

Class 4 deliberately did **not** check for `JWT_SECRET`, because nothing read it. From this line onwards, everything does.

An empty secret here is the worst kind of failure: `jwt.sign` throws `secretOrPrivateKey must have a value`, but only when somebody tries to log in — possibly in production, possibly at 11pm. Worse, had we written `|| "fallback-secret"` instead of `|| ""`, it would not throw at all; it would quietly sign every token with a string published in a thousand tutorials (Class 4, section 4.5).

So check it once, at start-up, where it cannot be missed:

```ts
// backend/src/index.ts  (just below the dotenv import)

// From this class on, nothing works without a signing secret. Stop now with
// a clear message rather than failing on somebody's first login attempt.
if (!process.env.JWT_SECRET) {
  console.error(
    "JWT_SECRET is missing. Add it to .env — see .env.example.\n" +
      'Generate one with:  node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"'
  );
  process.exit(1);
}
```

**Behaviour:** comment out `JWT_SECRET` in `.env` and run `npm run dev`. The server refuses to start and tells you exactly what to do. Put it back.

`process.exit(1)` ends the program immediately. The `1` means "finished because something went wrong" — `0` would mean success. Render reads that number in Class 18 to decide whether a deployment worked.

This is the pattern from Class 4: **the check lives with the thing that needs it.** `MONGODB_URI` is checked inside `config/database.ts`, where the connection happens. `JWT_SECRET` is checked here, where signing begins.

### What goes in the payload

Two fields, and the restraint is the point.

**`userId`** — everything else can be looked up from it. Note `.toString()`: `_id` is an ObjectId, and a JWT payload must be plain JSON.

**`role`** — so `requireRole` in Class 12 can refuse without a database query.

Nothing else. In particular, **not** the user's name or email, even though it is tempting for the front end. Two reasons: they are readable by anyone holding the token, and tokens live for seven days — so a user who changes their email carries the old one around for a week. `GET /api/auth/me` returns fresh data whenever the app needs it.

### What `expiresIn` buys you

`jwt.sign` adds two timestamps automatically:

- **`iat`** — issued at
- **`exp`** — expires at

`jwt.verify` checks `exp` and refuses anything past it. That matters because **a token cannot be cancelled**. There is no list to delete it from — that was the whole point of being stateless. Once issued, it is valid until it expires.

So if a token is stolen, the attacker has it until `exp`. A short life limits the damage; a long one is convenient. `7d` is our compromise.

> **Logging out is therefore a client-side act.** In Class 20, "log out" deletes the token from `localStorage`. The token itself remains cryptographically valid until it expires — the browser has simply thrown its copy away. Real systems that need instant revocation keep a short-lived access token plus a refresh token they *can* revoke. Know that this exists; it is beyond our scope, and it is a good "future enhancements" slide.

### Register can log you in

Now that tokens exist, `register` should hand one over — nobody wants to register and then immediately log in. Update its final line:

```ts
res.status(201).json({ data: { user: toPublicUser(user), token: generateToken(user) } });
```

---

## 11.4 The login controller

```ts
// ---------------------------------------------------------------------------
// POST /api/auth/login                                              (Class 11)
// ---------------------------------------------------------------------------
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // The model hides `password`, so this query has to ask for it explicitly.
    const user: IUser | null = await User.findOne({ email }).select("+password");

    // Deliberately identical message and status for "no such email" and
    // "wrong password". Anything else tells a stranger which emails exist.
    if (!user) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const isPasswordValid: boolean = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    res.status(200).json({ data: { user: toPublicUser(user), token: generateToken(user) } });
  } catch (error: unknown) {
    console.error("login error:", error);
    res.status(500).json({ message: "Failed to log in" });
  }
};
```

And the route:

```ts
router.post("/login", loginValidator, validateResult, login);
```

### `.select("+password")`

```ts
const user: IUser | null = await User.findOne({ email }).select("+password");
```

Class 7 set `select: false` on the password so it never leaks. Login is one of exactly two places that genuinely needs it, so it asks. Forget the `.select("+password")` and `user.password` is `undefined`, and `bcrypt.compare` throws `data and hash arguments required`. When you see that error, this line is why.

### Why both failures are identical

This is the part students remove because it "looks like a bug", and it is the part examiners ask about.

```ts
if (!user) {
  res.status(401).json({ message: "Invalid email or password" });   // ← same
  return;
}
// ...
if (!isPasswordValid) {
  res.status(401).json({ message: "Invalid email or password" });   // ← same
  return;
}
```

The helpful-looking version:

```ts
// ❌ Friendly, and a gift to an attacker
if (!user) {
  res.status(404).json({ message: "No account with that email" });
  return;
}
if (!isPasswordValid) {
  res.status(401).json({ message: "Wrong password" });
  return;
}
```

With that version, anybody can use your login endpoint as a **membership checker**. Feed it ten thousand email addresses with the password `x`:

- `404 No account with that email` → not registered
- `401 Wrong password` → **registered**

They now hold a confirmed list of your users, with no password needed. That list is worth money, and it is worth more when combined with a password dump from somewhere else: your users who reused a password are now identifiable targets.

This is called **user enumeration**. The defence costs one line of care: same status, same wording, every time.

> **Yes, the trade-off is real.** A user who mistypes their email gets a slightly less helpful message. That is a small price, and it is the choice every serious site makes — try it on your bank's login page.

Class 15 applies exactly the same reasoning to forgot-password, where it matters even more.

> **A deeper version of this problem**, for interest: if no user is found we skip `bcrypt.compare` and answer in 2 ms, whereas a wrong password takes ~100 ms. A patient attacker can time the difference and learn the same thing. The fix is to run a comparison against a dummy hash anyway. It is beyond our scope — but mentioning it in a viva shows you understand *why* the messages match, not just that they do.

---

## 11.5 Try it

Add **POST `{{baseUrl}}/auth/login`** to your Auth folder:

```json
{ "email": "asha@example.com", "password": "secret123" }
```

**Behaviour:** 200, with the user and a long `token` string.

```json
{
  "data": {
    "user": { "_id": "6b02f9b3...", "name": "Asha Rai", "role": "user", "...": "..." },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YjAy..."
  }
}
```

### Set up the token script now

This is the Class 8 trick, and today is when it pays off. On this request, open **Scripts** and add:

```js
pm.test("200 OK", () => pm.response.to.have.status(200));

const token = pm.response.json().data.token;
pm.environment.set("token", token);
```

**Behaviour:** your environment's `token` variable fills in. From Class 12 every protected request uses `{{token}}` and simply works.

### The experiments worth doing

**1. Read your own token.** Paste it into [jwt.io](https://jwt.io). Confirm you can see `userId`, `role`, `iat` and `exp` with no secret. Convert `exp` from a Unix timestamp and check it is seven days away.

**2. Forge an admin token.** On jwt.io, change `"role": "user"` to `"role": "admin"` in the payload. The site rebuilds the token. Copy it and try it against a protected route next class.

**Behaviour:** 401 `Invalid or expired token`. The payload changed, so the signature no longer matches, and without your `JWT_SECRET` they cannot produce one that does. **That is the whole security model, and you just tested it.**

**3. Change one character.** Take a valid token and alter a single character in the middle.

**Behaviour:** 401. Signatures are all-or-nothing.

**4. Confirm the identical failures.** Send two logins — one with a wrong password, one with an email that does not exist. Compare the responses closely: same 401, same message, byte for byte. Add a Postman test that asserts it, so it stays that way:

```js
// On "login (wrong password — expect 401)"
pm.test("401", () => pm.response.to.have.status(401));
pm.environment.set("wrongPasswordMessage", pm.response.json().message);
```

```js
// On "login (unknown email — expect 401)"
pm.test("401", () => pm.response.to.have.status(401));
pm.test("message is identical", () =>
  pm.expect(pm.response.json().message).to.eql(pm.environment.get("wrongPasswordMessage")));
```

Commit:

```bash
git add .
git commit -m "Add login endpoint with JWT tokens"
```

---

## 11.6 When things go wrong

| Message | Cause | Fix |
| --- | --- | --- |
| `data and hash arguments required` | Forgot `.select("+password")` | Add it to the login query |
| `secretOrPrivateKey must have a value` | `JWT_SECRET` is empty | Check `.env`, and that `dotenv` is the first import (Class 4) |
| `invalid signature` on a token you just made | The secret changed between signing and verifying | Usually the import-order trap. Restart after editing `.env` |
| `jwt expired` | Working correctly | Log in again |
| `expiresIn` type error from TypeScript | A plain string is too loose for its types | Keep the `as SignOptions["expiresIn"]` cast |
| Login works but the token is `undefined` | Response shape mismatch | It is `data.token`, not `token` |
| Everyone can log in as admin | Guessable or fallback secret | Generate a real one; never commit it |
| 401 on every login with a correct password | Password stored unhashed, or double-hashed | Re-register the user and check Atlas |

---

## Practice Exercises

1. **Dissect a token (10 minutes)** — Take a real token and decode the header and payload yourself in Node, without jwt.io:
   ```js
   const [h, p] = token.split(".");
   console.log(JSON.parse(Buffer.from(h, "base64url").toString()));
   console.log(JSON.parse(Buffer.from(p, "base64url").toString()));
   ```
   Write down every field you find, including `iat` and `exp` converted to real dates. Then explain in one sentence why this proves you must never put a secret in a payload.

2. **Short expiry** — Temporarily set `JWT_EXPIRES_IN=30s` in `.env` and restart. Log in, wait a minute, then use the token on a protected route next class (or on `/auth/me` once you have it). Record the exact error. Set it back to `7d`.

3. **Prove the signature matters** — Use jwt.io to change your `role` to `admin`, then try the forged token. Confirm 401. Then — carefully — change `JWT_SECRET` in your `.env` to the string jwt.io used, restart, and try again. Explain what happened and why this is the single most important secret in your application. Put your real secret back afterwards.

4. **Enumeration, written up** — In a short paragraph, as if answering an examiner: explain what user enumeration is, how a "helpful" login error enables it, what an attacker does with the resulting list, and what your code does instead. This is a very likely viva question — write the answer now, while it is fresh.

---

## Key Takeaways

- HTTP is **stateless**: the server forgets you between requests. A JWT is a note the user carries that proves who they are.
- A token has three parts. The **payload is readable by anyone** — base64 is not encryption.
- **Signed, not encrypted.** The signature prevents *changing* a token, not *reading* it. Put only an id and a role inside.
- The signature is only as strong as `JWT_SECRET`. A fallback or guessable secret means anybody can forge an admin token.
- `expiresIn` is the only way to limit a stolen token, because **tokens cannot be revoked**. Logging out just deletes the client's copy.
- Login needs **`.select("+password")`**, because the model hides it by default.
- **Both login failures must return an identical 401 and an identical message**, or your endpoint becomes a tool for discovering who has an account.
- Capture the token in Postman with a two-line script. Never paste it by hand.
- Next class: **Class 12 — Protecting Routes**: the token exists; now let the server act on it.
