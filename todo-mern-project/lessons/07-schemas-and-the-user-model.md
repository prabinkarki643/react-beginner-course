# Class 7: Schemas & the User Model

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 6 (`MongoDB connected successfully` on start-up)

## What You Will Learn

- The difference between a **schema**, a **model** and a **document**.
- Every field option you need: `required`, `unique`, `minlength`, `match`, `enum`, `default`, `trim`.
- What `timestamps: true` gives you for free.
- **`select: false`** — the one line that keeps password hashes out of your responses.
- How to write the matching **TypeScript interface**, and why we spell out `_id`.

---

## Where we are

MongoDB will happily store `{ "titel": "Buy milk" }` — a typo, saved forever, alongside the correctly spelled ones. That flexibility is the point of a document database, and it is also a trap.

Today we add the rules:

```
src/
├── config/database.ts
└── models/
    └── User.ts           # NEW — our first model
```

The `User` comes before the `Todo` because a todo has an owner, and the owner has to exist first.

---

## 7.1 Schema, model, document

Three words that get muddled constantly.

| Word | What it is | Analogy |
| --- | --- | --- |
| **Schema** | The rules. "A user has a name, an email, and a password of at least 6 characters." | The blank form |
| **Model** | The tool built from those rules, used to query. `User.findOne(...)`, `User.create(...)` | The filing clerk who owns that drawer |
| **Document** | One actual record. `{ _id: ..., name: "Asha Rai", ... }` | One filled-in form |

In code:

```ts
const userSchema = new Schema<IUser>({ /* the rules */ });     // schema
const User = mongoose.model<IUser>("User", userSchema);        // model
const user = await User.create({ name: "Asha Rai", ... });     // document
```

> **The model name decides the collection name.** `mongoose.model<IUser>("User", ...)` makes Mongoose use a collection called **`users`** — lowercased and pluralised automatically. `"Todo"` becomes `todos`, `"OtpToken"` becomes `otptokens`. This surprises people when they go looking in Atlas, so expect it.

---

## 7.2 Building the User, field by field

Our user needs: a name, an email to log in with, a password, a phone number, and a role.

### The skeleton

```ts
// backend/src/models/User.ts
import mongoose, { Schema, type Document, type Types } from "mongoose";

const userSchema = new Schema({
  // fields go here
});
```

### name

```ts
name: {
  type: String,
  required: [true, "Name is required"],
  trim: true,
  minlength: [2, "Name must be at least 2 characters"],
  maxlength: [50, "Name must be under 50 characters"],
},
```

Note the `[value, message]` pairs. You could write `required: true`, but then a failure produces Mongoose's own wording. Supplying the message means the user reads a sentence you chose.

`trim: true` strips spaces from both ends before saving, so `"  Asha  "` is stored as `"Asha"`. Small, and it prevents a surprising number of "why does this not match?" problems.

### email

```ts
email: {
  type: String,
  required: [true, "Email is required"],
  unique: true,
  lowercase: true,
  trim: true,
  match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
},
```

Three deliberate choices:

- **`unique: true`** — no two users share an email. This is what makes "an account with this email already exists" possible in Class 10.
- **`lowercase: true`** — stored lowercased, always. Without it, `Asha@example.com` and `asha@example.com` become two separate accounts, and the person cannot work out why their password "stopped working".
- **`match`** — a regular expression: some non-space characters, an `@`, more non-space, a dot, more non-space.

> **Why such a simple email pattern?** A regex that fully implements the email standard is over 6,000 characters long and still accepts addresses no mail server would deliver to. The only real proof an address works is sending something to it. This pattern catches typos like `asha.example.com`; that is all it is for.

### password

```ts
password: {
  type: String,
  required: [true, "Password is required"],
  minlength: [6, "Password must be at least 6 characters"],
  // Never send the hash back by accident. Queries that genuinely need it
  // (login, change-password) must ask for it: .select("+password")
  select: false,
},
```

**`select: false` is the most important line in this file.** It means: when you query a user, do **not** include this field unless explicitly asked.

Without it, `GET /api/auth/me` would cheerfully return the password hash to the browser. The hash is not the password — you cannot read it — but it is the thing an attacker needs in order to start guessing offline. It must never leave the server.

With `select: false`, the two places that genuinely need it say so:

```ts
// Normal query — no password in the result
const user = await User.findById(id);

// Login and change-password — explicitly ask for it
const user = await User.findOne({ email }).select("+password");
```

Forget the `.select("+password")` in Class 11 and `user.password` is `undefined`, so `bcrypt.compare` throws. Now you will know why.

> **`minlength: 6` is a teaching compromise.** A real product should require more, check against lists of breached passwords, and encourage a passphrase. Six keeps typing short in class. Say so in your defence rather than letting an examiner point it out.

### phone and role

```ts
phone: {
  type: String,
  required: [true, "Phone number is required"],
  trim: true,
},
role: {
  type: String,
  enum: ["user", "admin"],
  default: "user",
},
```

**Why is a phone number a `String`?** Because `9800000001` as a number loses any leading zero, cannot hold `+977`, and you will never do arithmetic with it. **If you would never add it up, it is not a number.** The same goes for postcodes and bank account numbers.

**`enum`** restricts the value to a list. Anything else is rejected before it reaches the database. **`default`** fills the field in when the request does not mention it — so nobody can register themselves as an admin simply by sending `"role": "admin"`... which is not quite true yet, and we fix that properly in Class 10.

---

## 7.3 Timestamps

```ts
const userSchema = new Schema<IUser>(
  {
    /* ... fields ... */
  },
  // Adds createdAt and updatedAt, maintained by Mongoose.
  { timestamps: true }
);
```

That second argument to `Schema` is the options object. `timestamps: true` adds two fields and maintains them for you:

- **`createdAt`** — set once, when the document is first saved.
- **`updatedAt`** — rewritten on every save.

Free, always correct, and you never have to remember. Use it on every model.

---

## 7.4 The TypeScript interface

Mongoose knows the shape at runtime. TypeScript needs telling separately.

```ts
export type UserRole = "user" | "admin";

/**
 * The shape of one user document, for TypeScript.
 *
 * We spell out `_id` because Mongoose's base Document type leaves it loose;
 * naming it here means `user._id` is properly typed everywhere else.
 */
export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}
```

Then hand it to both the schema and the model:

```ts
const userSchema = new Schema<IUser>({ ... });
const User = mongoose.model<IUser>("User", userSchema);
```

Now TypeScript knows what comes back:

```ts
const user = await User.findById(id);
user.nmae;          // ✗ caught as you type
user.role === "x";  // ✗ caught — role can only be "user" or "admin"
user.createdAt;     // ✓ a Date
```

Three things to notice:

**`UserRole` is exported** so other files reuse it — `middleware/auth.ts` does exactly that in Class 12, rather than writing `"user" | "admin"` a second time.

**`createdAt` is a `Date`**, not a string. Mongoose hands you a real `Date` object. It only becomes a string when `res.json()` converts it for the wire.

**`_id: Types.ObjectId` is spelled out.** The base `Document` type leaves `_id` deliberately loose, and without this line `user._id.toString()` fails to compile. One line here removes awkward casts in three later files.

> **The two shapes must agree.** Add a field to the schema and forget the interface, and TypeScript insists the field does not exist. Add it to the interface only, and it is never saved. Change them together, every time.

---

## 7.5 The finished file

```ts
// backend/src/models/User.ts
// Class 7 — the User model.
import mongoose, { Schema, type Document, type Types } from "mongoose";

export type UserRole = "user" | "admin";

/**
 * The shape of one user document, for TypeScript.
 *
 * We spell out `_id` because Mongoose's base Document type leaves it loose;
 * naming it here means `user._id` is properly typed everywhere else.
 */
export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name must be under 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      // Never send the hash back by accident. Queries that genuinely need it
      // (login, change-password) must ask for it: .select("+password")
      select: false,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  // Adds createdAt and updatedAt, maintained by Mongoose.
  { timestamps: true }
);

const User = mongoose.model<IUser>("User", userSchema);

export default User;
```

---

## 7.6 Field options, for reference

Keep this table; you will come back to it in Class 16.

| Option | Does | Example |
| --- | --- | --- |
| `type` | The data type | `String`, `Number`, `Boolean`, `Date` |
| `required` | Must be present | `required: [true, "Name is required"]` |
| `unique` | No duplicates in the collection | `unique: true` |
| `default` | Used when not supplied | `default: "user"` |
| `enum` | Only these values allowed | `enum: ["low", "medium", "high"]` |
| `minlength` / `maxlength` | String length limits | `minlength: [3, "Too short"]` |
| `min` / `max` | Number or date limits | `min: [0, "Cannot be negative"]` |
| `match` | Must match a regex | `match: [/^\S+@\S+$/, "Invalid"]` |
| `trim` | Strip surrounding spaces | `trim: true` |
| `lowercase` | Store lowercased | `lowercase: true` |
| `select: false` | Exclude from queries by default | `select: false` |

> **`unique` is not a validation rule.** It asks MongoDB to build a unique **index**, and the error it produces is a `MongoServerError` with code `11000` — not a Mongoose `ValidationError`. That is exactly why Class 10 checks for an existing email *before* creating, instead of relying on this. It is a safety net at the database level, not your first line of defence.

---

## 7.7 Try it

Add a throwaway route to `index.ts`, above the 404 handler:

```ts
import User from "./models/User";

// TEMPORARY — delete after this class.
app.post("/api/test-user", async (req: Request, res: Response) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ data: user });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(400).json({ message });
  }
});
```

Create a valid user:

```bash
curl -X POST http://localhost:4000/api/test-user \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha Rai","email":"ASHA@Example.com  ","password":"secret123","phone":"9800000001"}'
```

**Behaviour:** status 201, and a document containing `_id`, `createdAt`, `updatedAt`, and `"role": "user"`. Look carefully at two things:

- The email came back as `asha@example.com` — lowercased and trimmed, exactly as `lowercase` and `trim` promised.
- **There is no `password` field.** You sent one and it was saved, but `select: false` kept it out of the result. That single line is doing its job already.

Now break it deliberately:

```bash
# Missing fields
curl -X POST http://localhost:4000/api/test-user \
  -H "Content-Type: application/json" -d '{"name":"A"}'
```

**Behaviour:** 400, with a message naming every broken rule at once — the name is too short, the email is required, the password is required, the phone is required. Those are your own sentences from the schema.

```bash
# The same email twice
curl -X POST http://localhost:4000/api/test-user \
  -H "Content-Type: application/json" \
  -d '{"name":"Someone Else","email":"asha@example.com","password":"secret123","phone":"9800000002"}'
```

**Behaviour:** 400, with `E11000 duplicate key error collection: todo-app.users index: email_1`. Ugly, but it is the `unique` index refusing. Class 10 replaces it with a sentence a human would want to read.

Open **Browse Collections** in Atlas. A `users` collection now exists — created automatically the moment the first document was saved.

> **Look at the stored password.** It is still plain text: `secret123`. That is unacceptable, you should feel uncomfortable, and it is exactly what Class 10 fixes. Delete this test user before then.

**Delete the temporary route now** — it creates users with no validation and no password hashing, and it must not survive the class.

Commit:

```bash
git add .
git commit -m "Add the User model"
```

---

## 7.8 When things go wrong

| Message | Cause | Fix |
| --- | --- | --- |
| `User validation failed: email: Please provide a valid email address` | Your schema rules working correctly | Send valid data |
| `E11000 duplicate key error` | Email already exists | Expected. Class 10 turns it into a readable message |
| `Cannot read properties of undefined (reading 'password')` | Forgot `.select("+password")` | Add it on login and change-password queries |
| Property `'x'` does not exist on type `'IUser'` | Field added to the schema but not the interface | Update both together |
| `OverwriteModelError: Cannot overwrite 'User' model` | `mongoose.model("User", ...)` ran twice | Usually a stray duplicate file or a bad import loop |
| Collection is `users`, you expected `User` | Normal — Mongoose lowercases and pluralises | Not a bug |
| Changing `enum` does not affect existing documents | Schema rules apply on **write**, not retrospectively | Old documents keep old values until re-saved |

---

## Practice Exercises

1. **Add a field (10 minutes)** — Add an optional `bio` to the User: a string, maximum 200 characters, trimmed, defaulting to an empty string. Update **both** the schema and the `IUser` interface. Test with a bio of 250 characters and confirm it is rejected with your message.

2. **Build a Note model** — Create `src/models/Note.ts` with a `title` (required, 3–80 characters), `body` (required, max 2,000), `pinned` (boolean, default false), `colour` (one of `yellow`, `blue`, `green`, default `yellow`) and timestamps. Write the matching interface. Test it with a temporary route, then delete the route.

3. **Prove `select: false`** — Add a temporary `GET /api/test-user/:id` that returns `await User.findById(req.params.id)`. Confirm no password comes back. Then change it to `.findById(req.params.id).select("+password")` and confirm it does. Delete the route, and write one sentence on why the default is the safe one.

4. **Investigate `unique`** — In Atlas, open the `users` collection and find **Indexes**. You should see two: `_id_` and `email_1`. Explain where the second came from and which line of your schema created it.

---

## Key Takeaways

- A **schema** is the rules, a **model** is the tool you query with, a **document** is one record.
- The model name is lowercased and pluralised for the collection: `"User"` → `users`.
- Use `[value, "message"]` so failures read in your words, not Mongoose's.
- **`select: false` on `password`** keeps the hash out of every response. The two places that need it must ask with `.select("+password")`.
- `lowercase: true` on email prevents duplicate accounts that differ only by capitals.
- Phone numbers are **Strings** — if you would never add it up, it is not a number.
- `timestamps: true` gives you correct `createdAt` and `updatedAt` for free. Use it everywhere.
- Keep the schema and the TypeScript interface in step, always.
- `unique` builds a database index and throws `E11000`, not a `ValidationError`. It is a safety net, not your main check.
- Next class: **Class 8 — Testing Your API with Postman**: curl is getting painful, and we are about to have a lot more endpoints.
