# Class 9: Validation with express-validator

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 8 (a Postman collection you can send deliberately bad requests from)

## What You Will Learn

- Why the validation you wrote with **Zod** in React is a convenience, never a defence.
- Why the rules in your **model** are not enough either.
- **Validator chains**: `body`, `param`, `query`, and what `.bail()` saves you from.
- **Sanitisers** — cleaning data rather than just rejecting it.
- One shared **`validateResult`** middleware, and one error shape for the whole API.

---

## Where we are

In Class 7 you sent `{"name":"A"}` and got a wall of Mongoose text. In Class 8 you learned to send rubbish on purpose. Today we answer properly.

```
src/
├── middleware/
│   └── validate.ts            # NEW — turns failures into a 400
└── validators/
    └── auth.validator.ts      # NEW — the rules for register and login
```

Both are ready for Class 10, which finally writes the register controller.

---

## 9.1 You already validated. On the wrong machine.

In the React course you built forms with React Hook Form and Zod:

```ts
const contactSchema = z.object({
  email: z.string().email("Enter a valid email"),
  message: z.string().min(10, "Tell us a bit more"),
});
```

That was genuinely useful — instant red text under the field, no round trip, a pleasant form.

It defends nothing.

Here is your beautifully validated form being completely ignored:

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"","email":"haha","password":"1","role":"admin"}'
```

No browser. No React. No Zod. Your Zod schema is JavaScript that runs **on the user's machine**, and the user can press F12, delete it, or — as above — skip the website entirely.

> **The bouncer analogy.** The sign outside saying "over 18s only" is your Zod schema: helpful, polite, and stops honest people wasting a journey. The bouncer on the door is your server validation. Taking the sign down does not get you in. Taking the bouncer away does.

So you validate **twice**, and the two are not duplication because they have different jobs:

| | Zod, in the browser | express-validator, on the server |
| --- | --- | --- |
| Purpose | A good experience | **Security** |
| Can the user skip it? | **Yes, trivially** | No |
| Runs | As they type | On every request, always |
| If it is missing | Slightly annoying form | **Anyone can send anything** |

Note that last row in the final column. Without server validation, that curl command above would create a user with an empty name, a nonsense email, a one-character password — and the role `admin`.

---

## 9.2 "But my model already has rules"

Fair question. `User.ts` says the email must match a pattern and the password must be at least 6 characters. Why not just let Mongoose refuse?

Three reasons.

**1. The error is for a developer, not a person.**

```json
{ "message": "User validation failed: email: Please provide a valid email address, password: Password must be at least 6 characters" }
```

One long string. A React app cannot work out which field to put a red border around.

**2. It only guards the database, not your logic.** Mongoose checks at the moment you save. Everything the controller does *before* that — hashing a password, looking up an email, sending a reset code — has already happened with rubbish input. Validate at the door, not at the filing cabinet.

**3. It cannot see things that are not fields.** `page`, `limit`, `sort` and `search` from Class 17 never go near a model. Neither does `currentPassword` in Class 13. Mongoose has no opinion on any of them.

> **Keep both.** The validator is your front door, giving precise, per-field answers. The model is the last line of defence, in case code ever writes to the database without going through a route. Belt and braces, deliberately.

---

## 9.3 Chains

**express-validator** describes rules as a *chain* of method calls, one per field.

```ts
import { body } from "express-validator";

body("email")
  .exists({ checkFalsy: true }).withMessage("Email is required")
  .isEmail().withMessage("Please provide a valid email address")
  .normalizeEmail();
```

Read it as a sentence: *take the `email` field from the body; it must exist; it must look like an email; then tidy it up.*

Three functions pick where to look:

| Function | Looks in | For |
| --- | --- | --- |
| `body("x")` | `req.body` | JSON you were sent |
| `param("x")` | `req.params` | The `:id` in the path |
| `query("x")` | `req.query` | After the `?` |

And `.withMessage(...)` always applies to **the check immediately before it**. That is why there is one after each.

### The checks we use

| Check | Passes when |
| --- | --- |
| `.exists({ checkFalsy: true })` | Present, and not `""`, `0`, `null` or `undefined` |
| `.isEmail()` | Looks like an email |
| `.isLength({ min, max })` | String length is in range |
| `.isIn([...])` | Value is one of a list |
| `.isBoolean()` | `true`, `false`, `"true"` or `"false"` |
| `.isInt({ min, max })` | A whole number in range |
| `.isMongoId()` | A valid 24-character ObjectId |
| `.optional()` | Skip every later check if the field is absent |
| `.not().exists()` | The field must **not** be there |

> **Plain `.exists()` is not enough.** Without `checkFalsy: true`, an empty string `""` counts as existing — so `{"name": ""}` sails straight through a `required` check. Use `checkFalsy: true` on anything you genuinely require.

---

## 9.4 `.bail()` — stop after the first failure

Consider `{"email": ""}` against a chain with no `.bail()`:

```json
{
  "errors": [
    { "field": "email", "message": "Email is required" },
    { "field": "email", "message": "Please provide a valid email address" }
  ]
}
```

Two complaints about one field. The second is noise — of course an empty string is not a valid email. A React form showing both under one input looks broken.

`.bail()` means "if we have got this far with a failure, stop checking this field":

```ts
body("email")
  .exists({ checkFalsy: true }).withMessage("Email is required")
  .bail()
  .isEmail().withMessage("Please provide a valid email address")
  .normalizeEmail();
```

**Behaviour:** `{"email": ""}` now produces exactly one error: `Email is required`.

> **The habit:** put `.bail()` after the existence check, and after any check that makes later ones meaningless. One field, one message.

---

## 9.5 Sanitisers clean instead of rejecting

Validators ask a yes/no question. **Sanitisers** change the value and let it through.

| Sanitiser | Effect |
| --- | --- |
| `.trim()` | Removes surrounding spaces |
| `.normalizeEmail()` | Lowercases and tidies the address |
| `.toInt()` | `"2"` → `2` |
| `.toBoolean()` | `"true"` → `true` |

They matter because **everything arrives as text**. `req.query.page` is `"2"`, not `2`, and `"2" - 1` happens to work in JavaScript while `"2" + 1` gives `"21"`. One `.toInt()` in Class 17 prevents a genuinely baffling pagination bug.

```ts
query("page").optional().isInt({ min: 1 }).withMessage("Page must be 1 or more").toInt();
```

After that, `req.query.page` really is a number.

> **Order matters.** `.trim()` before `.isLength()` means `"  ab  "` is measured as 2 characters and rejected. `.isLength()` before `.trim()` measures 6 and accepts it. Sanitise first, then check — otherwise spaces can sneak past your minimum length.

---

## 9.6 One middleware to report the failures

A chain only *records* problems; it never responds. Something has to look at the record and decide. That is one small file, used by every route in the project.

```ts
// backend/src/middleware/validate.ts
// Class 9 — the single place we turn validation failures into a 400 response.
import type { Request, Response, NextFunction } from "express";
import { validationResult, type ValidationError } from "express-validator";

/**
 * Runs after a validator chain.
 *
 * If express-validator recorded any problems, stop here and answer 400 with
 * a tidy list. If it found none, hand over to the controller.
 *
 * Every error in this project uses the same envelope:
 *   { "message": "...", "errors": [{ "field": "...", "message": "..." }] }
 */
export const validateResult = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map((err: ValidationError) => ({
      // "field" errors carry the parameter name; other kinds do not.
      field: err.type === "field" ? err.path : "unknown",
      message: err.msg as string,
    }));

    res.status(400).json({ message: "Validation failed", errors });
    return;
  }

  next();
};
```

This is Class 5's middleware pattern exactly: either answer, or call `next()`.

`result.array()` gives express-validator's own objects; we reshape each into `{ field, message }`. The `err.type === "field"` check is there because the library can also produce errors that belong to no single field, and those have no `path`.

### The envelope, decided once

```json
{
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address" },
    { "field": "password", "message": "Password must be between 6 and 72 characters" }
  ]
}
```

- **`message`** — always present on a failure. Safe to show to a user as-is.
- **`errors`** — only on validation failures. One entry per field, so a React form can put each message under the right input.

In Class 20 you will write roughly this:

```ts
// webapp, Class 20 — a preview of why the shape matters
error.response.data.errors?.forEach((e) => {
  form.setError(e.field, { message: e.message });
});
```

Four lines, and every server message lands under the correct field — but only because every endpoint answers in the same shape. **Consistency is what makes that possible.** An API where one route says `{error: "..."}` and another says `{message: "..."}` forces a special case for each, and that developer is you, in eleven classes' time.

---

## 9.7 The register and login rules

```ts
// backend/src/validators/auth.validator.ts
// Classes 9–15 — the rules every auth request must satisfy before a
// controller is allowed to run.
import { body } from "express-validator";

// Reusable pieces, so the same rule is never written twice.
const emailRule = () =>
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail();

const passwordRule = (field: string, label: string) =>
  body(field)
    .exists({ checkFalsy: true })
    .withMessage(`${label} is required`)
    .bail()
    .isLength({ min: 6, max: 72 })
    .withMessage(`${label} must be between 6 and 72 characters`);

export const registerValidator = [
  body("name")
    .exists({ checkFalsy: true })
    .withMessage("Name is required")
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  emailRule(),
  passwordRule("password", "Password"),
  body("phone")
    .exists({ checkFalsy: true })
    .withMessage("Phone number is required")
    .bail()
    .trim()
    .isLength({ min: 7, max: 20 })
    .withMessage("Phone number must be between 7 and 20 characters"),
];

export const loginValidator = [
  emailRule(),
  body("password").exists({ checkFalsy: true }).withMessage("Password is required"),
];
```

Four things to point out.

**A validator is just an array of chains.** Nothing clever — Express accepts an array of middleware anywhere one middleware is allowed.

**`emailRule()` and `passwordRule()` are functions, not constants.** Each chain carries its own state while a request is being checked, so every route needs a fresh one. Share a single chain object between routes and you get strange, intermittent results. Call the function; do not reuse the value.

**`passwordRule` takes a label** so the same rule produces "Password is required" or "New password is required" as needed. Class 13 uses it for `newPassword` without rewriting anything.

**`loginValidator` deliberately does *not* check the password length.** Think about why. If login rejected a 3-character password with "must be at least 6 characters", you have told an attacker something about the rules — and worse, a user whose account predates a rule change could be locked out by a validator rather than being told their password is simply wrong. On login, the only correct answer to a bad password is "invalid email or password". Class 11 returns exactly that.

**Where is the maximum of 72?** bcrypt, in Class 10, ignores anything past 72 bytes. A 100-character password would silently have its tail discarded — so two different passwords could both work. Rejecting it here is more honest than quietly truncating.

**And where is `role`?** Not in the validator, on purpose. There is no rule for it because the client is never allowed to send it at all. Class 10's controller takes `name`, `email`, `password` and `phone` and nothing else, so `"role": "admin"` in a request body is simply ignored. A validator that accepted `role` with `isIn(["user","admin"])` would be a self-service promotion to administrator.

---

## 9.8 Wiring it up

The order is always the same, and it reads left to right as the journey:

```ts
router.post("/register", registerValidator, validateResult, register);
//                       ↑ rules           ↑ reports        ↑ the work
```

The real `authRoutes.ts` arrives in Class 10. To see it working today, add a temporary route to `index.ts`:

```ts
// TEMPORARY — delete at the end of this class.
import { registerValidator } from "./validators/auth.validator";
import { validateResult } from "./middleware/validate";

app.post(
  "/api/validate-test",
  registerValidator,
  validateResult,
  (req: Request, res: Response) => {
    res.json({ message: "Validation passed", cleaned: req.body });
  }
);
```

Now send things at it from Postman.

**Everything wrong:**

```json
{ "name": "A", "email": "not-an-email", "password": "123" }
```

**Behaviour:** 400, with four separate entries — name too short, email invalid, password too short, phone required. One per field, each a sentence you wrote. Compare that with the single blob of Mongoose text from Class 7.

**Empty strings:**

```json
{ "name": "", "email": "", "password": "", "phone": "" }
```

**Behaviour:** 400 with exactly four errors, not eight. That is `.bail()` and `checkFalsy` working together.

**Valid, but messy:**

```json
{ "name": "  Asha Rai  ", "email": "ASHA@Example.COM", "password": "secret123", "phone": " 9800000001 " }
```

**Behaviour:** 200, and look at `cleaned` in the response — the name and phone are trimmed, the email is lowercased. The controller will receive tidy data without doing any work itself.

**Trying to become an admin:**

```json
{ "name": "Sneaky Person", "email": "sneaky@example.com", "password": "secret123", "phone": "9800000001", "role": "admin" }
```

**Behaviour:** 200 — the request is *valid*. The `role` is still sitting in `req.body`, and it is Class 10's controller that must refuse to read it. Validation and authorisation are different jobs; do not expect one to do the other's work.

**Delete the temporary route**, then commit:

```bash
git add .
git commit -m "Add validateResult middleware and auth validators"
```

---

## 9.9 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| Bad data reaches the controller | `validateResult` missing from the route | Add it after the validator array |
| Nothing is ever validated | Validator array placed after the handler | Order is: validator, `validateResult`, controller |
| Two errors for one empty field | No `.bail()` | Add it after the existence check |
| `{"name": ""}` passes a required check | Plain `.exists()` | Use `.exists({ checkFalsy: true })` |
| `req.query.page` is still a string | No `.toInt()` | Add the sanitiser |
| A valid value is rejected for length | `.isLength()` before `.trim()` | Sanitise first, then check |
| Intermittent, inexplicable results | A chain object shared between routes | Make it a function and call it per route |
| `errors` is `undefined` in React | Not a validation error — a plain `{message}` | Check for `errors` before looping |
| `req.body` is `undefined` | `express.json()` missing | Class 5 |

---

## Practice Exercises

1. **Validate the practice router (10 minutes)** — Create `validators/todo.validator.ts` with a `createTodoValidator`: `title` required and 3–100 characters after trimming, `priority` optional and one of `low`/`medium`/`high`, `description` optional and at most 500 characters. Wire it onto your practice `POST /api/todos` and prove each rule with a Postman request.

2. **Query validation** — Add a `listTodosValidator` for `GET /api/todos` checking `page` (optional, integer, 1 or more, converted with `.toInt()`) and `limit` (optional, integer, 1–100, converted). Log `typeof req.query.page` in the handler, and confirm it says `number` and not `string`.

3. **Prove the bouncer** — Write down, in two or three sentences, exactly what the curl command at the start of section 9.1 would have created in your database if there were no server validation. Then explain why your React Zod schema would not have prevented it.

4. **Reusable fragment** — Write a `mongoIdParam()` function that returns `param("id").isMongoId().withMessage("Invalid id")`, and use it on two different routes. Then try the same thing with a shared `const` instead of a function, use it on both routes, and see whether you can produce odd behaviour. Write down what you observe.

---

## Key Takeaways

- Browser validation (Zod) is for **experience**; server validation (express-validator) is for **security**. The user controls the browser completely, so client checks defend nothing.
- Model rules are a **last line of defence**, not a front door: they produce one developer-facing string, they run too late, and they cannot see `page` or `currentPassword`.
- A validator is an **array of chains**. `body`, `param` and `query` pick where to look; `.withMessage()` applies to the check immediately before it.
- **`.exists({ checkFalsy: true })`** for anything required — plain `.exists()` lets `""` through.
- **`.bail()`** after the existence check, so one field produces one message.
- **Sanitise before you check**: `.trim()` then `.isLength()`, and `.toInt()` so numbers really are numbers.
- The route order is always **validator → `validateResult` → controller**.
- Make reusable chains **functions**, never shared constants.
- One error envelope for the whole API — `{ message, errors: [{ field, message }] }` — is what lets a React form place every message correctly in four lines.
- Fields the client must never set (like `role`) get **no validation rule at all**; the controller simply ignores them.
- Next class: **Class 10 — Register & Password Hashing**: the first real endpoint, and the end of storing passwords as plain text.
