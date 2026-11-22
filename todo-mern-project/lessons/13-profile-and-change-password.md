# Class 13: Profile & Change Password

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 12 (`requireAuth` works, and `GET /api/auth/me` returns your user)

## What You Will Learn

- **`PATCH` versus `PUT`**, and which one a profile edit should be.
- How to build an update object yourself, instead of handing `req.body` to Mongoose.
- `findByIdAndUpdate` with **`new`** and **`runValidators`** — and what goes wrong without them.
- Why changing a password must require the **current** one, even though you are already logged in.
- Why a "new" password identical to the old one should be refused.

---

## Where we are

People can register, log in and see their own details. They cannot change any of them.

Today:

```
src/
├── controllers/authController.ts   # + updateProfile, + changePassword
├── validators/auth.validator.ts    # + updateProfileValidator, + changePasswordValidator
└── routes/authRoutes.ts            # + PATCH /profile, + POST /change-password
```

Two endpoints that look similar and are not: one is an ordinary edit, the other is a security operation.

---

## 13.1 `PATCH` or `PUT`?

Both update. The difference is how much you send.

| | `PUT` | `PATCH` |
| --- | --- | --- |
| Means | "Here is the whole thing, replace it" | "Here is one bit, change only that" |
| Body | Every field | Only what changed |
| Missing field means | Clear it | Leave it alone |

Consider changing only your phone number.

With `PUT`, you must send everything — name, email, phone — because anything absent is being removed. Forget the name and you have wiped it.

With `PATCH`, you send `{"phone": "9811111111"}` and nothing else is touched.

For a profile edit where a user might change one field, `PATCH` is the honest choice:

```
PATCH /api/auth/profile
```

> **For contrast, Class 17 uses `PUT /api/todos/:id`.** A todo has four small fields and the React form holds all of them anyway, so sending the whole thing is simpler. Neither is wrong — but be able to justify your choice, because that is the question you will be asked.

### And why is change-password a `POST`?

`POST /api/auth/change-password` looks odd — it is updating something, after all.

But it is not editing a field. It is performing an **action** with its own rules: prove the old password, then replace the hash. The request body (`currentPassword`, `newPassword`) does not resemble the stored record at all. REST convention uses `POST` for operations like this, and the same applies to `/login`, `/forgot-password` and `/reset-password`.

> **A useful test:** if the body looks like the resource, use `PUT`/`PATCH`. If the body looks like a form for *doing something*, use `POST`.

---

## 13.2 Updating a profile

```ts
// ---------------------------------------------------------------------------
// PATCH /api/auth/profile                                           (Class 13)
// ---------------------------------------------------------------------------
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, phone } = req.body;

    // Build the update from scratch. We never pass req.body straight to
    // Mongoose — that would let a client try to send role or password.
    const updates: { name?: string; phone?: string } = {};
    if (typeof name === "string") updates.name = name;
    if (typeof phone === "string") updates.phone = phone;

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ message: "Send a name or a phone number to update" });
      return;
    }

    const user: IUser | null = await User.findByIdAndUpdate(
      req.user!.userId,
      updates,
      // new: return the document AFTER the change
      // runValidators: apply the schema rules to this update too
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({ data: { user: toPublicUser(user) } });
  } catch (error: unknown) {
    console.error("updateProfile error:", error);
    res.status(500).json({ message: "Failed to update profile" });
  }
};
```

### The allow-list

This is the important part of the whole endpoint:

```ts
const updates: { name?: string; phone?: string } = {};
if (typeof name === "string") updates.name = name;
if (typeof phone === "string") updates.phone = phone;
```

Two fields may be changed. The object is built from nothing, so **only** those two can ever reach the database.

Here is the tempting version, and why it is dangerous:

```ts
// ❌ NEVER
await User.findByIdAndUpdate(req.user!.userId, req.body, { new: true });
```

A user sends:

```json
{ "name": "Asha Rai", "role": "admin" }
```

...and promotes themselves. Or sends `{"email": "someone.else@example.com"}` and takes over another person's login identity. Or sends `{"password": "hello"}` — which writes `hello` into the password field **unhashed**, so logging in becomes impossible and the account is bricked.

This attack has a name — **mass assignment** — and it is one of the most common serious flaws in student projects, precisely because the dangerous version is shorter and works perfectly until someone tries it.

> **The rule, for the third time in this course:** name the fields you accept. Class 10 did it by destructuring; here we do it by building an allow-list. Same principle, and `role`, `email` and `password` are all unreachable from this endpoint by construction, not by a check you could forget.

Note it checks `typeof name === "string"` rather than just truthiness. That lets a user clear their bio-style field with `""` if we ever add one, while still rejecting `null`, numbers and objects.

### Why `email` is not editable here

Changing an email is a login change. Done properly it needs the new address verified before it takes effect — otherwise a typo locks you out of your own account for good, and an attacker with a brief session could quietly redirect your password resets.

We leave it out. **Saying "not supported" is a better answer than a half-built version** that loses people their accounts. Put it on your future-enhancements slide.

### `new: true` and `runValidators: true`

Both options matter, and both are off by default — which surprises everyone once.

**Without `new: true`**, Mongoose returns the document as it was *before* the update. Your API reports the old name, the React form re-renders with the old value, and the change looks like it failed even though the database is correct.

**Without `runValidators: true`**, the schema rules from Class 7 are **skipped entirely**. This is the one people do not believe, so test it:

```json
{ "name": "A" }
```

With validators on, you get a 400. Turn the option off, and a one-character name is written straight into a database whose schema says minimum two. Mongoose only validates automatically on `.save()`; the `findByIdAndUpdate` family needs asking.

> **So why validate twice?** `updateProfileValidator` already rejected it at the door. `runValidators` is the safety net for any code path that reaches the database without passing a route — a seed script, an admin tool, a future endpoint. Exactly the belt-and-braces argument from Class 9.

---

## 13.3 Changing a password

```ts
// ---------------------------------------------------------------------------
// POST /api/auth/change-password                                    (Class 13)
// ---------------------------------------------------------------------------
export const changePassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user: IUser | null = await User.findById(req.user!.userId).select("+password");
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    // Proving you know the current password is what stops a stolen, still-valid
    // token from being used to lock the real owner out.
    const isCurrentValid: boolean = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentValid) {
      res.status(400).json({ message: "Current password is incorrect" });
      return;
    }

    const isSame: boolean = await bcrypt.compare(newPassword, user.password);
    if (isSame) {
      res.status(400).json({ message: "New password must be different from the current one" });
      return;
    }

    user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await user.save();

    res.status(200).json({ data: { message: "Password changed successfully" } });
  } catch (error: unknown) {
    console.error("changePassword error:", error);
    res.status(500).json({ message: "Failed to change password" });
  }
};
```

### Why ask for the current password?

The user is already logged in. `requireAuth` has verified their token. Surely that is enough proof?

No — and the reason is the whole point of this endpoint.

Think about what a stolen token allows. Someone leaves a laptop unlocked, or a token leaks through a cross-site scripting bug. The attacker holds a valid token for up to seven days (Class 11: tokens cannot be revoked).

**Without the current-password check**, that attacker changes the password immediately. The real owner is now locked out of their own account, and the attacker has permanent access — long after the stolen token would have expired.

**With the check**, the attacker is stuck. They have a token, but they do not know the password, so they cannot take ownership. When the token expires, their access ends.

> **This is called re-authentication**, and every serious site does it. Try changing your password on Google, your bank or GitHub — all of them ask for the current one, even though you are plainly logged in. A token proves *you were here recently*. A password proves *you are the owner*. Changing ownership needs the stronger proof.

### Note the status code

```ts
res.status(400).json({ message: "Current password is incorrect" });
```

**400, not 401.** Think about why, because it is a neat test of Class 12.

A 401 means "I do not know who you are" — and in Class 20 your React app will respond to a 401 by logging the user out. If a mistyped current password returned 401, the user would be thrown out of the app for a typo.

We know exactly who they are; their token is fine. The *data they sent* is wrong. That is a 400, and the app shows a red message under the field while they stay logged in.

Nor is it a user-enumeration risk, unlike login: the attacker already has a valid token for this specific account, so "this password is wrong" reveals nothing they did not know.

### Refusing an unchanged password

```ts
const isSame: boolean = await bcrypt.compare(newPassword, user.password);
if (isSame) {
  res.status(400).json({ message: "New password must be different from the current one" });
  return;
}
```

Why bother? Because a "password change" that changes nothing is a false sense of security. Someone told to change their password after a leak, who types the same one back, has done nothing — and believes they have.

Note that you cannot simply compare `currentPassword === newPassword`: a user might type the same password with different capitals or a trailing space. Comparing the *new* one against the *stored hash* is the only reliable test.

### `user.save()` rather than `findByIdAndUpdate`

```ts
user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
await user.save();
```

We already fetched the document in order to check the current password, so we modify and save it. A second `findByIdAndUpdate` would be a pointless extra round trip.

`.save()` also runs schema validation automatically — no `runValidators` needed. That difference between `.save()` and `findByIdAndUpdate` is worth remembering.

> **The token stays valid.** Changing the password does not invalidate existing tokens — they are signed with `JWT_SECRET`, which has not changed. A properly paranoid system would force a re-login everywhere. Ours does not, and you should say so if asked: the honest answer is that revocation requires server-side state, which is the trade-off we accepted in Class 11.

---

## 13.4 The validators

Add to `auth.validator.ts`:

```ts
export const updateProfileValidator = [
  // Both fields optional — but if one is sent, it must be valid.
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("phone")
    .optional()
    .trim()
    .isLength({ min: 7, max: 20 })
    .withMessage("Phone number must be between 7 and 20 characters"),
];

export const changePasswordValidator = [
  body("currentPassword")
    .exists({ checkFalsy: true })
    .withMessage("Current password is required"),
  passwordRule("newPassword", "New password"),
];
```

Three points.

**`.optional()` is what makes `PATCH` work.** It means "if this field is absent, skip every check after it". So `{"phone": "..."}` alone passes, while `{"name": "A"}` is still rejected for being too short. Mark everything optional in a `PATCH` validator — but note that "all fields optional" also means an **empty body passes validation**, which is exactly why the controller has its own `Object.keys(updates).length === 0` check.

**`currentPassword` has no length rule.** Same reasoning as `loginValidator` in Class 9: we are checking an existing password, not setting a new one. A user whose password predates a rule change should be told it is wrong, not told it is malformed.

**`passwordRule("newPassword", "New password")` reuses Class 9's helper.** It produces "New password is required" and "New password must be between 6 and 72 characters" with no new code. That is why it took a label.

---

## 13.5 The routes

```ts
// Protected — requireAuth must pass first
router.get("/me", requireAuth, getMe);
router.patch("/profile", requireAuth, updateProfileValidator, validateResult, updateProfile);
router.post(
  "/change-password",
  requireAuth,
  changePasswordValidator,
  validateResult,
  changePassword
);
```

The order on every protected route, left to right:

```
requireAuth  →  validator  →  validateResult  →  controller
   who?          is it ok?      report            do it
```

> **`requireAuth` comes before the validator, deliberately.** An anonymous request should be told "log in" (401), not given a critique of its data (400). Telling an unauthenticated stranger that their `newPassword` is too short is leaking a little of how your system works, for no benefit.

---

## 13.6 Try it

### Profile

| Request | Expected |
| --- | --- |
| `{"name":"Asha Rai Shrestha"}` | 200, name changed, **phone unchanged** |
| `{"phone":"9811111111"}` | 200, phone changed, **name unchanged** |
| `{}` | 400 `Send a name or a phone number to update` |
| `{"name":"A"}` | 400, from the validator |
| `{"role":"admin"}` | 400 — no valid field was sent. **Check Atlas: role is still `user`** |
| No token | 401 |

That fifth row is the one to dwell on. Sending `{"role":"admin"}` gets a 400 for an amusing reason: `role` is not in the allow-list, so `updates` ends up empty, so the "send something to update" guard fires. The attack does not get refused by a special rule — it simply has nowhere to go.

Try `{"name":"Asha Rai Shrestha","role":"admin"}` too.

**Behaviour:** 200. The name changes; the role does not. Confirm in Atlas. A partially malicious request succeeds at the legitimate part and silently drops the rest, which is exactly what an allow-list should do.

### Change password

Run these in order:

| Request | Expected |
| --- | --- |
| `{"currentPassword":"wrong","newPassword":"newsecret456"}` | 400 `Current password is incorrect` |
| `{"currentPassword":"secret123","newPassword":"secret123"}` | 400 `New password must be different...` |
| `{"currentPassword":"secret123","newPassword":"newsecret456"}` | 200 `Password changed successfully` |
| Log in with `newsecret456` | 200 |
| Log in with `secret123` | **401** |

Those last two are the proof. Run them both — a change-password endpoint that returns 200 without actually changing anything is a bug you would never notice from the response alone.

Then update your Postman environment's `password` variable to `newsecret456`, or your login request stops working and you will spend ten minutes confused. Better, add it to the script:

```js
// On POST /auth/change-password
if (pm.response.code === 200) {
  pm.environment.set("password", "newsecret456");
}
```

Commit:

```bash
git add .
git commit -m "Add profile update and change password endpoints"
```

---

## 13.7 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| Response shows the **old** values | Missing `new: true` | Add it to the options |
| Invalid data saved via PATCH | Missing `runValidators: true` | Add it. It is off by default |
| `data and hash arguments required` | Forgot `.select("+password")` | Add it to the `findById` |
| Role changed after a profile update | You passed `req.body` to Mongoose | Build the allow-list |
| Account bricked, cannot log in | A plain password was written via mass assignment | Re-hash it, or delete and re-register |
| Empty body returns 200 and does nothing | No empty-update guard | Check `Object.keys(updates).length` |
| `{"name":"A"}` accepted | Validator not wired, or `validateResult` missing | Check the route chain |
| 401 instead of 400 on a wrong current password | Wrong status chosen | 400 — we know who they are |
| Logged out of Postman after changing password | The `password` variable is stale | Update it, or script it |

---

## Practice Exercises

1. **Add a bio (15 minutes)** — If you added `bio` to the User in Class 7, let it be edited here: add it to `updateProfileValidator` (optional, max 200 characters), to the `updates` allow-list, and to `toPublicUser`. Test that sending only a bio leaves the name and phone untouched.

2. **Prove `runValidators` matters** — Temporarily remove `updateProfileValidator` and `validateResult` from the PATCH route, leaving `runValidators: true`. Send `{"name":"A"}` and record the status and message. Then also remove `runValidators`. Send it again, check Atlas, and write down what is now stored. Restore both.

3. **Attempt mass assignment** — With the correct code, send `{"name":"Test","email":"hacker@example.com","role":"admin","password":"plaintext"}`. Confirm in Atlas that only the name changed. Then temporarily switch the controller to pass `req.body` directly, send it again, and record all four effects — including whether you can still log in. Restore the correct code and fix your user.

4. **Write the viva answer** — In a short paragraph: why does change-password require the current password when the user is already authenticated? Include what a stolen token allows with and without the check, and why the response is 400 rather than 401. This is one of the most likely questions you will be asked.

---

## Key Takeaways

- **`PATCH`** sends only what changed; **`PUT`** replaces the whole thing. A profile edit is a `PATCH`.
- Operations that are not simple edits — login, change password, reset — are **`POST`**. If the body looks like a form rather than the record, use `POST`.
- **Build an allow-list.** Passing `req.body` to `findByIdAndUpdate` is **mass assignment**, and it lets users set their own `role`, hijack an `email`, or write an unhashed `password` and brick the account.
- **`new: true`** returns the updated document; without it you report stale data. **`runValidators: true`** applies schema rules; without it `findByIdAndUpdate` skips them entirely.
- `.save()` validates automatically; the `findByIdAndUpdate` family does not.
- **Changing a password requires the current password**, because a token only proves recent presence while a password proves ownership. This is what stops a stolen token becoming permanent access.
- A wrong current password is **400, not 401** — we know who the user is, so do not log them out for a typo.
- Refuse a new password identical to the old one, and test it against the stored hash rather than comparing the two strings.
- On protected routes: **`requireAuth` first**, then the validator, then `validateResult`, then the controller.
- Next class: **Class 14 — Sending Email with Nodemailer & Mailtrap**: your server learns to send a message to the outside world.
