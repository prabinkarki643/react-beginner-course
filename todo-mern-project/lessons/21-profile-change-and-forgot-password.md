# Class 21: Profile, Change & Forgot Password

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 20 (you can register, log in, refresh and stay logged in)

## What You Will Learn

- A **profile page** that edits name and phone, and keeps the rest of the app in step.
- A **change-password** form, and why it asks for the current password.
- The **forgot-password** journey as a three-step flow in one component.
- **Sonner toasts** for the outcomes that do not belong next to a field.
- Why a public page must never be behind `<ProtectedRoute>`.

---

## Where we are

Four backend endpoints have no user interface yet:

```
PATCH /auth/profile          →  Profile page
POST  /auth/change-password  →  Profile page
POST  /auth/forgot-password  →  Forgot password page
POST  /auth/reset-password   →  Forgot password page
```

```
webapp/src/
├── pages/
│   ├── ProfilePage.tsx            # NEW
│   └── ForgotPasswordPage.tsx     # NEW
├── schemas/auth.ts                # + three schemas
└── context/AuthContext.tsx        # + setUser, so the UI updates
```

The form patterns are Class 20's, repeated. The genuinely new ideas are **keeping context in step after an update** and **a multi-step flow**.

---

## 21.1 Let the context be updated

After a profile edit the server returns the updated user. Your nav bar is still showing the old name, because `AuthContext` does not know anything happened.

Expose a setter:

```tsx
// webapp/src/context/AuthContext.tsx  — add to the interface
interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => void;
  /** Replace the cached user after a profile update. */
  setUser: (user: User) => void;
}
```

`setUser` already exists — it is the `useState` setter — so just include it in the provider's value:

```tsx
<AuthContext.Provider value={{ user, isLoading, login, register, logout, setUser }}>
```

Now a successful profile save updates every component reading `useAuth()` at once, with no refetch.

> **Why not just call `/auth/me` again?** You could, and it would work. But the `PATCH` response already contains the updated user (Class 13 returned `toPublicUser(user)` for exactly this reason), so a second request would ask for data you are already holding. Use what the server gave you.
>
> This is the same judgement as Class 16's `populate()` decision: do not fetch what you already have.

---

## 21.2 The profile page

Two independent forms on one page: details, and password. Keeping them separate matters — they submit to different endpoints with different rules, and mixing them would mean asking for a password to change a phone number.

```tsx
// webapp/src/pages/ProfilePage.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  changePasswordSchema,
  profileSchema,
  type ChangePasswordValues,
  type ProfileValues,
} from "@/schemas/auth";
import type { ApiError, ApiResponse, User } from "@/types";

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  return (
    <div className="mx-auto max-w-xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-muted-foreground text-sm">{user?.email}</p>
      </div>

      <DetailsCard />
      <PasswordCard />
    </div>
  );
}

function DetailsCard() {
  const { user, setUser } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    // Pre-fill with what we already know, so the form is not empty.
    defaultValues: { name: user?.name ?? "", phone: user?.phone ?? "" },
  });

  async function onSubmit(values: ProfileValues) {
    try {
      const res = await api.patch<ApiResponse<{ user: User }>>("/auth/profile", values);

      // Keep the rest of the app in step — the nav bar updates immediately.
      setUser(res.data.data.user);
      toast.success("Profile updated");
    } catch (error: unknown) {
      const message = axios.isAxiosError<ApiError>(error)
        ? error.response?.data?.message ?? "Could not update your profile"
        : "Could not update your profile";
      toast.error(message);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your details</CardTitle>
        <CardDescription>Your email address cannot be changed.</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input id="name" {...register("name")} />
            {errors.name && <FieldError>{errors.name.message}</FieldError>}
          </Field>

          <Field>
            <FieldLabel htmlFor="phone">Phone</FieldLabel>
            <Input id="phone" {...register("phone")} />
            {errors.phone && <FieldError>{errors.phone.message}</FieldError>}
          </Field>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

### `defaultValues` from the context

```tsx
defaultValues: { name: user?.name ?? "", phone: user?.phone ?? "" },
```

The data is already in context from Class 20's `/auth/me` call, so the form opens pre-filled with no loading state and no request.

> **One catch worth knowing:** `defaultValues` is read **once**, when the form first mounts. If the user object arrived after that, the form stays empty. Here `<ProtectedRoute>` guarantees a user exists before this page renders, so it is safe. In a page that could mount before the data arrives, you would use `reset(values)` in a `useEffect`.

### Say what cannot be changed

> Your email address cannot be changed.

Class 13 deliberately left email out, because a proper change needs the new address verified first. **Telling the user is part of building the feature.** A form that silently ignores a field is worse than one that explains itself.

---

## 21.3 The password card

```tsx
function PasswordCard() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema) });

  async function onSubmit(values: ChangePasswordValues) {
    try {
      await api.post("/auth/change-password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      reset();
      toast.success("Password changed");
    } catch (error: unknown) {
      if (!axios.isAxiosError<ApiError>(error)) {
        toast.error("Could not change your password");
        return;
      }

      const message = error.response?.data?.message ?? "Could not change your password";

      // "Current password is incorrect" belongs under that field, not in a toast.
      if (message.toLowerCase().includes("current password")) {
        setError("currentPassword", { message });
        return;
      }

      toast.error(message);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>You will stay logged in on this device.</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field>
            <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
            <Input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              {...register("currentPassword")}
            />
            {errors.currentPassword && <FieldError>{errors.currentPassword.message}</FieldError>}
          </Field>

          <Field>
            <FieldLabel htmlFor="newPassword">New password</FieldLabel>
            <Input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              {...register("newPassword")}
            />
            {errors.newPassword && <FieldError>{errors.newPassword.message}</FieldError>}
          </Field>

          <Field>
            <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && <FieldError>{errors.confirmPassword.message}</FieldError>}
          </Field>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Changing..." : "Change password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

### `reset()` after success

Clearing the three password boxes is not cosmetic. Leaving a password sitting in a visible form on a shared college machine is exactly the sort of small carelessness that matters.

### Matching the error to the right place

```ts
if (message.toLowerCase().includes("current password")) {
  setError("currentPassword", { message });
}
```

"Current password is incorrect" is about one specific field, so it belongs under that field. Other failures go to a toast.

Matching on the message text is admittedly crude. The robust alternative is a machine-readable code — `{ message, code: "WRONG_CURRENT_PASSWORD" }` — which the backend does not currently send.

> **Worth noting as a genuine design improvement.** Human-readable messages are for humans; codes are for code. Matching on English text breaks the moment somebody rewords the message, or adds another language. Add it to your future-enhancements slide, and remember it next time you design an API.

### Confirm-password, and why it is browser-only

```ts
// webapp/src/schemas/auth.ts
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(72, "Password must be under 72 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
```

`.refine()` checks across two fields, and `path` puts the message under the right one.

Notice that `confirmPassword` is **never sent to the server** — the submit handler picks out `currentPassword` and `newPassword` only. It exists purely to catch a typo before the user locks themselves out, which is a user-experience job and therefore belongs in the browser. Validating it server-side would be meaningless: the server cannot tell whether you typed the same mistake twice.

> **This is the clearest example in the course of the Class 9 split.** Length rules are duplicated because the server must enforce them. Confirm-password lives only in the browser because there is nothing to enforce.

Also add:

```ts
export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name must be under 50 characters"),
  phone: z.string().min(7, "Phone number must be at least 7 characters").max(20, "Phone number must be under 20 characters"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    code: z.string().length(6, "The code is 6 digits").regex(/^\d+$/, "Digits only"),
    newPassword: z.string().min(6, "Password must be at least 6 characters").max(72, "Password must be under 72 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ProfileValues = z.infer<typeof profileSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
```

---

## 21.4 Toasts, and when to use them

You have three ways to tell the user something. Choosing well is most of what makes an app feel finished.

| Use | When | Example |
| --- | --- | --- |
| **Field error** | One specific input is wrong | "Current password is incorrect" |
| **Form-level message** | The whole submission failed, no single field to blame | "Invalid email or password" |
| **Toast** | It succeeded, or it failed for a reason unrelated to the form | "Profile updated", "Network error" |

A toast for a field error is actively bad — the message floats away from the input it describes, and a user scrolling a long form may never connect the two. Conversely, a success message does not belong next to a field: there is nothing wrong there.

`<Toaster />` is already mounted in `App.tsx` from Class 20, so `toast.success(...)` works anywhere.

> **Sonner is React Class 30.** `toast.success`, `toast.error`, and `toast.promise` for something with a pending state.

---

## 21.5 The forgot-password flow

The only genuinely multi-step journey in the app:

```
 Step 1               Step 2
┌──────────────┐     ┌────────────────────────┐
│ Enter email  │ ──▶ │ Enter the 6-digit code │ ──▶ Logged-out success → /login
│              │     │ + a new password       │
└──────────────┘     └────────────────────────┘
   POST /forgot-password   POST /reset-password
```

Two screens, one component, one piece of state.

```tsx
// webapp/src/pages/ForgotPasswordPage.tsx  (the essential parts)
export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");

  return step === "request" ? (
    <RequestStep
      onSent={(value) => {
        setEmail(value);
        setStep("reset");
      }}
    />
  ) : (
    <ResetStep email={email} onBack={() => setStep("request")} />
  );
}
```

### Step 1 — request a code

```tsx
async function onSubmit(values: ForgotPasswordValues) {
  try {
    await api.post("/auth/forgot-password", values);
  } catch {
    // Deliberately ignored — see the note below.
  }

  // Always move on, whatever happened.
  toast.success("If that email is registered, we have sent a code.");
  onSent(values.email);
}
```

Read that `catch` twice, because it looks like a mistake and is not.

Class 15 made `/forgot-password` answer an identical 200 whether or not the account exists, so that nobody can use it to discover who is registered. **A front end that broke that guarantee would undo the backend's work.** If this screen said "no account found", the protection would be worthless — the information would simply have moved from the response body to the UI.

So we advance to step 2 regardless, and show a message with the same careful conditional wording as the API.

> **The only thing swallowed here is a genuine server failure** (a 500 if Mailtrap is misconfigured). That is a real downside of the pattern: the user is sent to step 2 to wait for an email that is never coming. A better version would show a generic "something went wrong, try again" only for a 5xx, while still saying nothing about 200 versus "no such user". Worth attempting in exercise 3.

### Step 2 — use the code

```tsx
async function onSubmit(values: ResetPasswordValues) {
  try {
    await api.post("/auth/reset-password", {
      email,
      code: values.code,
      newPassword: values.newPassword,
    });

    toast.success("Password reset. Please log in.");
    navigate("/login");
  } catch (error: unknown) {
    const message = axios.isAxiosError<ApiError>(error)
      ? error.response?.data?.message ?? "Could not reset your password"
      : "Could not reset your password";

    // The server says only "That code is invalid or has expired" — one
    // message for every failure, by design (Class 15).
    setError("code", { message });
  }
}
```

The `email` comes from component state, carried over from step 1, so the user does not type it twice.

And the field for the code deserves attention:

```tsx
<Input
  id="code"
  inputMode="numeric"
  autoComplete="one-time-code"
  maxLength={6}
  placeholder="123456"
  {...register("code")}
/>
```

| Attribute | Why |
| --- | --- |
| `inputMode="numeric"` | A numeric keypad on a phone, not a full keyboard |
| `autoComplete="one-time-code"` | iOS and Android offer to fill it from the notification |
| `maxLength={6}` | Cannot type a seventh digit |

That is three attributes and a noticeably better experience on the device most people will use.

> **Note it is `type="text"`, not `type="number"`.** A number input strips leading zeros, so the code `019384` becomes `19384` and fails — and Class 15's `padStart` means roughly one code in ten starts with a zero. A classic bug that only appears sometimes.

### Keep it public

```tsx
<Route path="/forgot-password" element={<ForgotPasswordPage />} />
```

**No `<ProtectedRoute>`.** Someone who has forgotten their password cannot log in, so they cannot send a token. Wrapping this page would redirect the exact people it exists for straight to the login page — a genuinely circular trap, and a mistake that is easy to make when you are adding guards in a hurry.

Add the link on the login page:

```tsx
<Link to="/forgot-password" className="text-muted-foreground text-sm underline">
  Forgot your password?
</Link>
```

---

## 21.6 Try it

Both servers running. Add `/profile` and `/forgot-password` to your routes — `/profile` protected, `/forgot-password` not.

### Profile

| Step | Expected |
| --- | --- |
| Open `/profile` | Pre-filled with your name and phone |
| Change the name, save | Toast "Profile updated"; the nav bar name changes **immediately** |
| Refresh | The new name persists |
| Clear the name, save | Zod error under the field, no request sent |
| Open `/profile` logged out | Redirected to `/login` |

### Change password

| Step | Expected |
| --- | --- |
| Wrong current password | Error **under that field** |
| Mismatched confirmation | "Passwords do not match" under confirm, **no request sent** |
| All correct | Toast "Password changed", the three boxes clear |
| Log out, log in with the new password | Works |
| Log in with the old one | `Invalid email or password` |

### Forgot password — the full loop

1. Log out. Click **Forgot your password?**
2. Enter your email. **Behaviour:** toast and move to step 2.
3. Open **Mailtrap**, read the six-digit code.
4. Enter it with a new password. **Behaviour:** toast, redirected to `/login`.
5. Log in with the new password. **Behaviour:** it works.

Then the cases that prove the design:

| Attempt | Expected |
| --- | --- |
| An email that is **not** registered | **Same** toast, **same** step 2 — and **nothing in Mailtrap** |
| The same code a second time | "That code is invalid or has expired" under the code field |
| `000000` | The same generic message |
| A 5-digit code | Zod: "The code is 6 digits", no request sent |

That first row is the one to actually do. Register nothing, request a reset for `ghost@example.com`, and watch the UI behave identically while Mailtrap stays empty. **Your front end reveals exactly as little as your backend does** — and that only stayed true because you wrote the `catch` deliberately.

Commit:

```bash
git add .
git commit -m "Add profile, change password and forgot password pages"
```

---

## 21.7 When things go wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| Nav bar shows the old name after saving | Context not updated | Call `setUser(res.data.data.user)` |
| Profile form opens empty | `defaultValues` read before the user arrived | Ensure `<ProtectedRoute>` wraps it, or `reset()` in an effect |
| Code `019384` rejected | `type="number"` stripped the leading zero | Use `type="text"` with `inputMode="numeric"` |
| Forgot-password page redirects to login | Wrapped in `<ProtectedRoute>` | Remove it — this page must be public |
| Reset says invalid for a correct code | Code already used, expired, or five guesses spent | Request a new one (Class 15) |
| Email never arrives | Mailtrap settings, or the address is not registered | Check the backend terminal and Class 14's table |
| Password boxes keep their values | `reset()` not called | Call it after success |
| "Current password is incorrect" appears as a toast | Message match failed | Check the string, or add an error code to the API |
| Logged out after changing the password | Treating 400 as 401 | The server sends 400 here, on purpose (Class 13) |
| Step 2 loses the email | Not stored in state | Lift it to the parent, as shown |

---

## Practice Exercises

1. **Resend the code (15 minutes)** — Add a "Resend code" button to step 2 that calls `/auth/forgot-password` again with the stored email. Give it a 30-second cooldown using `useState` and `setTimeout`, showing a countdown on the button. Then explain in one sentence, using Class 15, why the previously emailed code stops working after a resend.

2. **Show the password** — Add an eye icon to each password field toggling between `type="password"` and `type="text"`. Use a `useState` per field, and give the button an `aria-label` that changes with the state. Confirm it works with a screen reader or by inspecting the accessibility tree.

3. **Handle real failures properly** — Rewrite step 1's `catch` so a **5xx** shows an error toast and stays on step 1, while a 200 or any 4xx still advances silently. Test it by stopping your backend, then by breaking `SMTP_PASSWORD`. Write two sentences on why this is better without weakening the enumeration defence.

4. **Danger-zone delete** — Design (do not build) an account-deletion feature. Write down: the endpoint and method, what the request body must contain and why, what the UI should require before enabling the button, what happens to that user's todos, and what the response should be. Then say which part you would need to add to the backend.

---

## Key Takeaways

- Expose **`setUser`** from the auth context so a profile update refreshes the whole UI from the response you already have — no extra request.
- **`defaultValues` is read once.** Guarantee the data is there first, or `reset()` it in an effect.
- **Say what cannot be changed.** A form that silently ignores a field is worse than one that explains.
- **Field error / form error / toast** are three different tools. A toast for a field error floats away from the thing it describes.
- `.refine()` with `path` validates across fields. **`confirmPassword` is browser-only** — there is nothing for a server to enforce.
- The forgot-password UI must be **as uninformative as the API**. Advancing regardless of the result is what preserves Class 15's enumeration defence.
- The code input is **`type="text"` with `inputMode="numeric"`** — `type="number"` eats leading zeros, and one code in ten has one.
- `autoComplete="one-time-code"` lets phones autofill from the notification.
- **Never put a public page behind a route guard.** A user who cannot log in cannot reach their own password reset.
- Matching errors on message text is fragile; an error **code** from the API would be better. Know the improvement you did not make.
- Next class: **Class 22 — Todo CRUD with React Query**: the feature the whole app exists for.
