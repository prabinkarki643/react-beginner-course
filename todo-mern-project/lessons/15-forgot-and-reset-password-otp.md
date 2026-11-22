# Class 15: Forgot & Reset Password

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 14 (an email arrives in your Mailtrap inbox)

## What You Will Learn

- The whole forgot-password flow, drawn out before any code is written.
- Why the codes live in their **own collection**, with a **TTL index** that cleans up after itself.
- Why we store a **hash** of the code, never the code.
- **Single use**, **time limited**, **five guesses** — and how each is enforced.
- Why both endpoints must refuse to reveal whether an account exists.

---

## Where we are

A user who forgets their password is currently locked out forever. Class 13's change-password needs the old one, which is exactly what they do not have.

Today:

```
src/
├── models/
│   └── OtpToken.ts            # NEW
├── services/
│   └── otpService.ts          # NEW
├── controllers/authController.ts   # + forgotPassword, + resetPassword
├── validators/auth.validator.ts    # + forgotPasswordValidator, + resetPasswordValidator
└── routes/authRoutes.ts            # + 2 public routes
```

This is the most security-sensitive feature in the course. A weak reset flow undoes every other precaution — there is no point in bcrypt and JWTs if anyone can simply request a reset and walk in.

---

## 15.1 The flow, before any code

Draw this on paper first. Every decision later refers back to it.

```
 1. User:    "I forgot my password."  POST /auth/forgot-password { email }
                      │
 2. Server:  Is there an account?
                ├── No  ──▶  answer 200. SEND NOTHING.          ← note this
                └── Yes ──▶  generate a 6-digit code
                             store a HASH of it, with an expiry
                             email the PLAIN code
                             answer 200 (identical wording)
                      │
 3. User:    reads the code from their email
                      │
 4. User:    POST /auth/reset-password { email, code, newPassword }
                      │
 5. Server:  Is the code correct, unexpired, unused, not over-guessed?
                ├── No  ──▶  400, one vague message
                └── Yes ──▶  mark the code used
                             hash and save the new password
                             answer 200
```

Four questions fall out of that, and the rest of the class answers them.

| Question | Answer |
| --- | --- |
| What proves it is really them? | They can read that inbox |
| Where does the code live? | Its own collection, hashed, with an expiry |
| What stops it being guessed? | Six digits, ten minutes, five attempts |
| What stops it being reused? | A `consumedAt` timestamp |

> **Note step 2's "No" branch.** The same 200, the same sentence, and no email. If the reply differed, this endpoint would be a free tool for discovering which emails are registered — the user-enumeration problem from Class 11, and here it is worse, because no password is needed to ask.

---

## 15.2 Why its own collection

The lazy option is extra fields on `User`: `resetCode` and `resetCodeExpiry`. It works. We do not do it, for four reasons.

**MongoDB can delete expired codes for us.** With a **TTL index**, old documents vanish on their own. Fields on a user cannot expire — the stale code sits there forever unless you remember to clear it.

**A user may have several codes in flight.** They click "forgot password" three times because the first email was slow. Two fields can hold one code; a collection holds all three, and lets us decide which should work.

**It keeps `User` clean.** The user model describes a user. Reset machinery is not part of what a user *is*.

**It records attempts.** We need a counter per code to limit guessing. That is another field cluttering `User`, growing with every feature.

---

## 15.3 The OtpToken model

```ts
// backend/src/models/OtpToken.ts
// Class 15 — one-time codes for the forgot-password flow.
//
// A separate collection (rather than extra fields on User) because:
//   * MongoDB can delete expired codes for us with a TTL index
//   * a user may legitimately have more than one code in flight
//   * nothing about password reset clutters the User model
import mongoose, { Schema, type Document, type Types } from "mongoose";

export type OtpPurpose = "password_reset";

export interface IOtpToken extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  purpose: OtpPurpose;
  /** SHA-256 hash of the 6-digit code. The plain code only ever exists in the email. */
  tokenHash: string;
  expiresAt: Date;
  consumedAt?: Date;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
}

const otpTokenSchema = new Schema<IOtpToken>(
  {
    // No `index: true` here — the compound index at the bottom of this file
    // already begins with `user`, which covers user-only lookups too.
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    purpose: {
      type: String,
      enum: ["password_reset"],
      required: true,
    },
    tokenHash: {
      type: String,
      required: true,
    },
    // The TTL index below already indexes this field — adding `index: true`
    // here as well would create a pointless duplicate.
    expiresAt: {
      type: Date,
      required: true,
    },
    consumedAt: {
      type: Date,
      default: undefined,
    },
    attempts: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// TTL index: MongoDB deletes each document as soon as its own expiresAt
// time has passed. No cron job, no cleanup code.
otpTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Fast lookup for "is there a live code for this user and purpose?"
otpTokenSchema.index({ user: 1, purpose: 1, consumedAt: 1 });

const OtpToken = mongoose.model<IOtpToken>("OtpToken", otpTokenSchema);

export default OtpToken;
```

### The TTL index

```ts
otpTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

**TTL** means *time to live*. `expireAfterSeconds: 0` tells MongoDB: delete each document as soon as the time in its own `expiresAt` field has passed.

You write no cleanup code. There is no scheduled job to run, nothing to forget, and no table of dead codes growing forever. A background process in MongoDB sweeps roughly once a minute.

> **"Roughly once a minute" matters.** The sweep is not instant, so an expired document may linger for up to a minute. That is why `verifyOtp` **also** checks the time in code. Never rely on a TTL index for correctness — treat it as housekeeping, and check expiry yourself.

### `ref: "User"` and `purpose`

`ref: "User"` records that this field points at the `users` collection. It is what `populate()` uses; we do not need that here, but it documents the relationship and Class 16 uses the same idea for a todo's owner.

`purpose` is an enum with one value today. Why have it at all? Because the same machinery handles email verification, two-factor codes and account deletion confirmations — and you do not want a code emailed for one purpose to work for another. One field now saves a rewrite later.

### No `index: true` on `user` or `expiresAt`

Both already appear as the **first field of a compound index** at the bottom of the file, and an index starting with `user` serves `user`-only lookups perfectly. Adding `index: true` would build a second, redundant index — costing disk and slowing every write, for nothing.

> **Worth checking yourself:** in Atlas, open the `otptokens` collection's **Indexes** tab. You should see exactly three: `_id_`, `expiresAt_1`, and `user_1_purpose_1_consumedAt_1`. If you see `user_1` as well, you have a redundant index.

---

## 15.4 Issuing a code

```ts
// backend/src/services/otpService.ts
// Class 15 — issuing and checking one-time codes.
//
// Two rules drive everything in this file:
//   1. We store a HASH of the code, never the code itself. A leaked database
//      must not hand an attacker a working reset code.
//   2. A code works once, for a short time, with a limited number of guesses.
import crypto from "crypto";
import type { Types } from "mongoose";
import OtpToken, { type IOtpToken, type OtpPurpose } from "../models/OtpToken";

const MAX_ATTEMPTS = 5;

export function getOtpExpiryMinutes(): number {
  return Number(process.env.OTP_EXPIRY_MINUTES) || 10;
}

/** A 6-digit code as a string, zero-padded, from a cryptographic source. */
function generateCode(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

function hashCode(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex");
}

/**
 * Creates a fresh code for a user, cancelling any earlier unused ones for the
 * same purpose so only the newest email ever works.
 *
 * Returns the PLAIN code — the only moment it exists outside the email.
 */
export async function issueOtp(
  userId: Types.ObjectId,
  purpose: OtpPurpose
): Promise<{ code: string; expiresInMinutes: number }> {
  await OtpToken.updateMany(
    { user: userId, purpose, consumedAt: { $exists: false } },
    { $set: { consumedAt: new Date() } }
  );

  const code: string = generateCode();
  const expiresInMinutes: number = getOtpExpiryMinutes();

  await OtpToken.create({
    user: userId,
    purpose,
    tokenHash: hashCode(code),
    expiresAt: new Date(Date.now() + expiresInMinutes * 60 * 1000),
  });

  return { code, expiresInMinutes };
}
```

### `crypto.randomInt`, not `Math.random`

```ts
crypto.randomInt(0, 1_000_000).toString().padStart(6, "0")
```

`Math.random()` is **not** cryptographically secure. It is fast and statistically fine for shuffling a list, but its output is predictable: given enough observed values, its internal state can be reconstructed and future values computed. For a lottery of a million, with an attacker who can request codes repeatedly, that is a real weakness.

`crypto.randomInt` draws from the operating system's secure random source. Use `crypto` for anything an attacker would benefit from guessing — codes, tokens, salts, secrets.

`padStart(6, "0")` matters too. `randomInt` can return `42`, and `"42"` is not a six-digit code. Without padding, roughly one code in ten is short — and a user staring at a four-digit code in a field expecting six will assume your app is broken.

### Hashing the code

```ts
function hashCode(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex");
}
```

The database stores the **hash**. If it leaks, the attacker gets `dc68e273d1cd08...` and no way to turn it back into `319078`.

> **Why SHA-256 here, when Class 10 insisted on bcrypt for passwords?** A fair question, and a good viva answer.
>
> bcrypt is deliberately slow to make *guessing* expensive — right for passwords, which are long-lived and often weak. A reset code is different: it is **six digits** (a million possibilities), lives **ten minutes**, and allows **five guesses**. The brute-force protection comes from those limits, not from the hash speed. SHA-256 is plenty, and fast enough that verifying does not slow the request.
>
> Also note: no salt. A salt stops precomputation across many records, but with only a million possible codes an attacker could precompute all of them regardless. The protection is the expiry and the attempt limit. For a *password*, a salt is essential; here it buys nothing.

### Cancelling the old codes

```ts
await OtpToken.updateMany(
  { user: userId, purpose, consumedAt: { $exists: false } },
  { $set: { consumedAt: new Date() } }
);
```

Before creating a code, mark every unused one for this user and purpose as consumed.

Why? A user who clicks "forgot password" three times receives three emails. Without this, all three codes work — tripling an attacker's chances, and leaving valid codes lying in an inbox for ten minutes. After it, **only the newest email works**, which is also what users expect.

`consumedAt: { $exists: false }` finds documents where the field is absent — that is why the schema has `default: undefined` rather than `default: null`. A field set to `null` *exists*.

---

## 15.5 Verifying a code

```ts
export type OtpFailure = "not_found" | "expired" | "too_many_attempts" | "mismatch";

export type OtpVerifyResult =
  | { ok: true }
  | { ok: false; reason: OtpFailure };

/**
 * Checks a code and, when correct, marks it used so it cannot work twice.
 *
 * The caller deliberately collapses every failure into one generic message —
 * telling someone *why* their code failed helps an attacker more than a user.
 */
export async function verifyOtp(
  userId: Types.ObjectId,
  purpose: OtpPurpose,
  code: string
): Promise<OtpVerifyResult> {
  const token: IOtpToken | null = await OtpToken.findOne({
    user: userId,
    purpose,
    consumedAt: { $exists: false },
  }).sort({ createdAt: -1 });

  if (!token) return { ok: false, reason: "not_found" };

  if (token.expiresAt.getTime() < Date.now()) {
    return { ok: false, reason: "expired" };
  }

  if (token.attempts >= MAX_ATTEMPTS) {
    return { ok: false, reason: "too_many_attempts" };
  }

  // timingSafeEqual compares every byte even after a mismatch, so the time
  // taken cannot leak how much of the code was right.
  const expected = Buffer.from(token.tokenHash, "hex");
  const actual = Buffer.from(hashCode(code), "hex");
  const matches =
    expected.length === actual.length && crypto.timingSafeEqual(expected, actual);

  if (!matches) {
    token.attempts += 1;
    await token.save();
    return { ok: false, reason: "mismatch" };
  }

  token.consumedAt = new Date();
  await token.save();
  return { ok: true };
}
```

### Four gates, in order

| Gate | Stops |
| --- | --- |
| `!token` | No code was ever issued, or it has already been used |
| `expiresAt < now` | An old code from a forwarded email |
| `attempts >= 5` | Brute-forcing six digits |
| `timingSafeEqual` | A wrong code — and a timing attack |

The expiry check in code, despite the TTL index, is the point made earlier: the sweep runs about once a minute, so a document can outlive its own expiry briefly. Check it yourself.

### Why five attempts is enough

A six-digit code has 1,000,000 possibilities. Five guesses gives a 1-in-200,000 chance — and the code expires in ten minutes regardless.

Without the limit, an attacker scripting requests could try tens of thousands of codes in those ten minutes and have a realistic chance. `MAX_ATTEMPTS` is what turns "six digits" from weak into sufficient.

> **Note the lockout is per code, not per user.** Five wrong guesses kill *that* code — even the correct value stops working, as you will see when you test it. The user simply requests a new one. That is the right trade-off: an attacker gains nothing by burning a code, and a real user is one click from a fresh start.

### `timingSafeEqual`

```ts
const matches = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
```

A normal `===` on strings stops at the first differing character. So comparing against `"abc123..."` returns faster for a value starting `"x"` than one starting `"a"` — a difference of nanoseconds, but measurable over thousands of requests. An attacker could use it to discover the hash one character at a time. This is a **timing attack**.

`crypto.timingSafeEqual` always compares every byte, taking the same time regardless. The length check comes first because it throws if the lengths differ — and since both are SHA-256 hex, they always will match in length. Belt and braces.

> **Honestly:** with a five-attempt limit and a ten-minute expiry, a timing attack here is not practical. We use it anyway because it costs one line, and because *comparing secrets with `===`* is a habit that will eventually bite you somewhere it does matter. Learn the safe habit on the low-stakes case.

### Why return a reason at all?

`verifyOtp` reports *why* it failed, and then the controller throws that away and sends one generic message. Why bother?

Because the service's job is to report facts, and the controller's job is to decide what the client learns. Keeping them separate means you can log the real reason for yourself — invaluable when a user says "it says my code is wrong" — while telling the client nothing useful.

---

## 15.6 Forgot password

```ts
// ---------------------------------------------------------------------------
// POST /api/auth/forgot-password                                    (Class 15)
// ---------------------------------------------------------------------------
const FORGOT_PASSWORD_REPLY =
  "If an account exists for that email, we have sent a reset code.";

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    const user: IUser | null = await User.findOne({ email });

    // Same 200 and same sentence whether or not the account exists. Otherwise
    // this endpoint becomes a free tool for discovering who is registered.
    if (!user) {
      res.status(200).json({ data: { message: FORGOT_PASSWORD_REPLY } });
      return;
    }

    const { code, expiresInMinutes } = await issueOtp(user._id, "password_reset");

    const { subject, html } = passwordResetEmail({
      name: user.name,
      code,
      expiresInMinutes,
    });

    await sendMail({ to: user.email, subject, html });

    res.status(200).json({ data: { message: FORGOT_PASSWORD_REPLY } });
  } catch (error: unknown) {
    console.error("forgotPassword error:", error);
    res.status(500).json({ message: "Failed to send reset code" });
  }
};
```

### The message is a constant for a reason

```ts
const FORGOT_PASSWORD_REPLY = "If an account exists for that email, we have sent a reset code.";
```

Both branches return this same constant. If they were two separate string literals, somebody would eventually "improve" one of them, and the two replies would drift apart — which is the entire vulnerability. One constant makes divergence impossible.

Read the wording: *"If an account exists..."*. It is deliberately conditional, so it is **true in both cases** and honest to both a real user and an attacker.

> **This is the Class 11 lesson applied where it matters more.** Login at least requires a password guess. This endpoint needs nothing but an email address — so a chatty reply here hands over your entire user list to anyone with a script.

Note too that the code is **emailed, never returned in the response**. An API that returned the code would let anyone reset anyone's password. Obvious when stated; genuinely seen in student projects, usually added "for testing" and never removed.

---

## 15.7 Reset password

```ts
// ---------------------------------------------------------------------------
// POST /api/auth/reset-password                                     (Class 15)
// ---------------------------------------------------------------------------
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, code, newPassword } = req.body;

    const user: IUser | null = await User.findOne({ email }).select("+password");

    // One message for every possible failure — wrong email, wrong code,
    // expired code, already-used code. An attacker learns nothing.
    const genericFailure = { message: "That code is invalid or has expired" };

    if (!user) {
      res.status(400).json(genericFailure);
      return;
    }

    const result = await verifyOtp(user._id, "password_reset", code);

    if (!result.ok) {
      res.status(400).json(genericFailure);
      return;
    }

    user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await user.save();

    res.status(200).json({
      data: { message: "Password reset successfully. You can now log in." },
    });
  } catch (error: unknown) {
    console.error("resetPassword error:", error);
    res.status(500).json({ message: "Failed to reset password" });
  }
};
```

Same discipline: one `genericFailure` object, used for every failure path, so no branch can accidentally become more informative than another.

Note there is **no current password** here, unlike Class 13 — that is the whole point. The proof of ownership is the code, which only someone with access to that inbox could have read.

> **One thing we deliberately do not do:** invalidate existing tokens. Someone who resets their password because they think an attacker has their session will not actually be logged out everywhere — the attacker's token is still signed and unexpired. Fixing this needs server-side state (a token blacklist, or a `tokenVersion` on the user that gets checked on every request). It is a real limitation, it belongs on your future-enhancements slide, and being able to name it is worth marks.

---

## 15.8 Validators and routes

```ts
export const forgotPasswordValidator = [emailRule()];

export const resetPasswordValidator = [
  emailRule(),
  body("code")
    .exists({ checkFalsy: true })
    .withMessage("Code is required")
    .bail()
    .isLength({ min: 6, max: 6 })
    .withMessage("Code must be 6 digits")
    .bail()
    .isNumeric()
    .withMessage("Code must contain digits only"),
  passwordRule("newPassword", "New password"),
];
```

`emailRule()` and `passwordRule()` are Class 9's helpers, reused a fourth and fifth time without a line of new code.

Checking the code's **shape** here — six characters, all digits — is not a security control; the real check is in `verifyOtp`. It is a kindness: a user who types five digits gets "Code must be 6 digits" instead of the unhelpful "invalid or expired".

The routes are **public**. A person who has forgotten their password cannot send a token:

```ts
// Public — no token needed
router.post("/forgot-password", forgotPasswordValidator, validateResult, forgotPassword);
router.post("/reset-password", resetPasswordValidator, validateResult, resetPassword);
```

---

## 15.9 Try it

Add both to your Postman Auth folder.

### The happy path

**1.** `POST {{baseUrl}}/auth/forgot-password` with `{"email":"asha@example.com"}`

**Behaviour:** 200, `If an account exists for that email, we have sent a reset code.`

**2.** Open Mailtrap. An email with a six-digit code. Copy it.

**3.** `POST {{baseUrl}}/auth/reset-password`:

```json
{ "email": "asha@example.com", "code": "319078", "newPassword": "resetpass999" }
```

**Behaviour:** 200, `Password reset successfully. You can now log in.`

**4.** Log in with `resetpass999` → **200**. Log in with the old password → **401**.

Do step 4. A reset endpoint that returns 200 without changing anything looks identical from the response alone.

### Now attack it

| Attempt | Expected | What it proves |
| --- | --- | --- |
| `forgot-password` with `ghost@example.com` | 200, **same message**, and **no email in Mailtrap** | No enumeration |
| `reset-password` reusing the code from step 3 | 400 generic | Single use |
| `reset-password` with code `000000` | 400 generic | Wrong codes fail |
| `reset-password` with `ghost@example.com` | 400 generic | No enumeration here either |
| `reset-password` with a 5-digit code | 400 `Code must be 6 digits` | Validator helping |

The first row is the one to really check. Send it, then switch to Mailtrap and confirm **nothing new arrived**. Identical response, no email. That is the defence working.

### The attempt limit

1. Request a fresh code (do not read it).
2. Send `reset-password` with `111111` **six times**.
3. In Atlas, look at the `otptokens` document.

**Behaviour:** `attempts` reads **5**, not 6. The fifth guess hit the ceiling, and the sixth was refused before any comparison was made.

4. Now fetch the **correct** code from Mailtrap and try it.

**Behaviour:** 400 generic — refused, even though it is right. The code is locked out. Request a new one and it works.

### The expiry

1. Set `OTP_EXPIRY_MINUTES=1` in `.env` and restart.
2. Request a code, wait 70 seconds, then use it.

**Behaviour:** 400 generic. Set it back to `10`.

### See what is stored

In Atlas, open `otptokens`:

```
tokenHash:  "dc68e273d1cd08f4c5233b04863e2d7629fd14f37e4d7981c90e052ddbff7642"
expiresAt:  2026-11-22T14:30:26.854Z
attempts:   0
```

**The code itself is nowhere.** Someone who steals this database gets a 64-character hash and no way back to `319078`. Leave the tab open for a few minutes after a code expires and watch the document disappear by itself — that is the TTL index.

Commit:

```bash
git add .
git commit -m "Add forgot and reset password with one-time codes"
```

---

## 15.10 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| `forgot-password` returns 500 | Mailtrap settings wrong | Class 14's table. Check the terminal |
| No email, but 200 returned | The email does not exist in your database | Correct behaviour. Check you registered it |
| Every code is rejected | Comparing plain code to hash, or hashing twice | `hashCode` on input, compare to `tokenHash` |
| Codes sometimes 4 or 5 digits | Missing `padStart` | Add it |
| Old codes still work | `issueOtp` not cancelling previous ones | Check the `updateMany` |
| Code works twice | `consumedAt` not saved | Check `token.save()` after setting it |
| `consumedAt: { $exists: false }` finds nothing | Schema uses `default: null` | Use `default: undefined` |
| Expired codes still accepted | Relying on the TTL index alone | The code must check `expiresAt` too |
| TTL documents not disappearing | Sweep runs about once a minute | Wait, then refresh Atlas |
| `attempts` never increases | `token.save()` missing in the mismatch branch | Add it |

---

## Practice Exercises

1. **Run the full flow and screenshot it (15 minutes)** — Request a code, read it in Mailtrap, reset the password, and log in with the new one. Capture: the forgot-password response, the Mailtrap email, the reset response, the successful login, and the 401 with the old password. Those five screenshots are exactly what belongs in your project report.

2. **Prove single use and lockout** — Reuse a consumed code and record the response. Then burn five guesses on a fresh code, check `attempts` in Atlas, and confirm the correct code is now refused. Write one sentence explaining why locking out the correct code is acceptable.

3. **Watch the TTL index** — Set `OTP_EXPIRY_MINUTES=1`, request a code, and refresh the `otptokens` collection in Atlas every 30 seconds until the document vanishes. Note roughly how long after expiry it disappeared, and explain in one sentence why `verifyOtp` cannot rely on this alone.

4. **The viva answer** — Write a paragraph explaining three decisions: why the code is stored hashed rather than in plain text; why SHA-256 is acceptable here when passwords need bcrypt; and why `forgot-password` returns the identical 200 for an unknown email. Then add one sentence naming a limitation of this design and how you would fix it.

---

## Key Takeaways

- Proof of identity in a reset flow is **access to the inbox**. Everything else follows from that.
- Codes live in their **own collection** so MongoDB can expire them, several can be in flight, and `User` stays clean.
- A **TTL index** (`expireAfterSeconds: 0`) deletes expired documents with no cleanup code — but it sweeps about once a minute, so **check expiry in code as well**.
- Store a **hash** of the code. A leaked database must not contain working reset codes.
- **SHA-256 is right here, bcrypt is right for passwords.** The protection for a six-digit code comes from the expiry and the attempt limit, not from hash slowness — and a salt would buy nothing.
- Use **`crypto.randomInt`**, never `Math.random`, for anything an attacker benefits from guessing. And `padStart` the result.
- Three limits together make six digits sufficient: **single use**, **ten minutes**, **five attempts**.
- **Cancel previous unused codes** when issuing a new one, so only the newest email works.
- Compare secrets with **`timingSafeEqual`**, not `===`. Learn the habit on the low-stakes case.
- Keep the generic failure message in **one constant**, used by every branch, so no path can become more informative.
- **Never return the code in the response**, and never reveal whether an account exists.
- Next class: **Class 16 — The Todo Model, Create & List**: authentication is finished, and todos finally get owners.
