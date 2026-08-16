# Class 27: Forms with shadcn Field, React Hook Form & Zod

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 26 (`useState`, events & lifting state)

## What You Will Learn
- The idea of a **controlled input** — `value` + `onChange`, one **single source of truth** — in about five minutes.
- Why `event.preventDefault()` stops a form from reloading the page.
- Why we reach for a **forms library** instead of hand-wiring every field.
- The go-to professional stack you will use for **every form from now on**: **shadcn Field + React Hook Form + Zod**.
- The core React Hook Form tools: `useForm`, `handleSubmit`, `reset`, `defaultValues` and `formState.isSubmitting`.
- How to describe form rules with a **Zod** schema, derive the type with `z.infer`, and connect it with `zodResolver`.
- How to build the real portfolio **Contact** section, with a Sonner toast on success.

---

## Where We Are

Here is the `src/` tree so far. This class adds **`schemas/contactSchema.ts`**, **`lib/mailto.ts`**, and the real **`sections/Contact.tsx`**. The theme files already exist from Class 22, and `main.tsx` already wraps the app in `ThemeProvider` — we do **not** touch that today. The only change to `App.tsx` is mounting the `<Toaster />` once and wiring in `<Contact/>`.

```
src/
├── main.tsx                    (already wraps <ThemeProvider> — no change today)
├── App.tsx                     ← mount <Toaster/> and <Contact/> today
├── index.css
├── lib/
│   ├── utils.ts
│   └── mailto.ts               ← NEW today
├── schemas/
│   └── contactSchema.ts        ← NEW today
├── types/index.ts
├── data/
│   ├── site.ts                 ← we read siteConfig.email today
│   ├── navigation.ts
│   ├── profile.ts
│   ├── skills.ts
│   └── projects.ts
├── lib/
│   ├── utils.ts
│   └── mailto.ts               ← NEW today
└── components/
    ├── ui/                     ← input, textarea, label, field added today
    ├── theme-provider.tsx      ← from Class 22
    ├── mode-toggle.tsx         ← from Class 22
    ├── layout/
    │   ├── Navbar.tsx
    │   └── Footer.tsx
    └── sections/
        ├── Hero.tsx
        ├── About.tsx
        ├── Skills.tsx
        ├── Projects.tsx
        └── Contact.tsx         ← NEW today (Field + RHF + Zod)
```

---

## 27.1 A quick word on controlled inputs (≈ 5 min)

Before we bring in the professional tools, you need one small idea under your belt: the **controlled input**.

A plain HTML `<input>` has its own private memory. When you type into it, the **browser** quietly remembers the text. React can't see that memory unless we ask for it.

Think of it like a **whiteboard in another room**. Someone (the browser) is writing on it, but you (React) can't see what's written — unless you make a rule: *"every letter written on the whiteboard must also be copied onto my notepad."*

That rule is a **controlled input**, and it needs exactly two things:

1. **`value={...}`** — tells the input what to display (it comes **from** React state).
2. **`onChange={...}`** — runs on every keystroke and copies the new text **into** state.

Together they form a loop: **state → input → user types → state → input…** There is only ONE place the truth lives (React state). We call that the **single source of truth**.

Here is the whole idea in one tiny example:

```tsx
import { useState } from "react"

export default function NameBox() {
  const [name, setName] = useState("")

  return (
    <div className="p-6">
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Type your name"
        className="rounded border px-3 py-2"
      />
      <p className="mt-3">Hello, {name || "stranger"}!</p>
    </div>
  )
}
```

**What you should see:** as you type, the greeting updates on every keystroke. That is the loop in action — `event.target.value` is the current text, `setName(...)` saves it to state, and `value={name}` shows it back.

One more piece. When a `<form>` is submitted, browsers do something old-fashioned by default: they **reload the whole page**. In a React app that would wipe out all our state, so we stop it:

```tsx
function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault() // "don't reload — I'll handle it myself"
  // ...our own logic here
}
```

That's the whole concept. `value` + `onChange` + `preventDefault`. **You now understand what every React form is doing under the bonnet.** The trouble is that wiring this up by hand for every field gets repetitive very quickly — which is exactly why we don't.

---

## 27.2 The professional approach — and a promise

Imagine a contact form with **name, email, subject and message**. Doing it by hand means, for **every single field**:

- its own `useState` line,
- an `onChange` handler to keep state in sync,
- a slice of an `errors` object,
- and a block of `if` checks inside your submit function.

Four fields already feel repetitive. Imagine a checkout form with fifteen.

Think of it like doing your laundry. Hand-wiring each field is washing every sock **by hand** in a separate bowl. A forms library is the **washing machine**: you tell it the rules once, load everything in, and press start.

> **The rule for this course:** from now on, for **every form**, use **shadcn Field + React Hook Form + Zod**. This is the same stack professional teams reach for. You have seen the manual way once (above) so you understand it — but you won't hand-wire fields again.

Here's what the stack does for us:

| Problem with hand-wiring | How the stack fixes it |
| --- | --- |
| One `useState` per field | **React Hook Form** tracks all fields internally — no `useState` for inputs |
| The whole form re-renders on every keystroke | RHF keeps typing **fast** by re-rendering as little as possible |
| Validation scattered through your submit function | Validation lives in **one place** — a **Zod** schema, checked automatically |
| No easy "form is submitting…" flag | RHF gives you `formState.isSubmitting` for free |
| Styling labels, inputs and errors consistently | shadcn's **Field** component gives a tidy, accessible wrapper |

---

## 27.3 Installing the tools

Run these in the project root (`my-portfolio/`):

```bash
npm i react-hook-form @hookform/resolvers zod sonner
npx shadcn@latest add input textarea label field
```

What each piece does:

| Package / component | Job |
| --- | --- |
| `react-hook-form` | Manages the form state and submission |
| `zod` | Describes and checks the validation rules |
| `@hookform/resolvers` | The adapter that lets RHF use a Zod schema |
| `sonner` | Nice pop-up "toast" notifications |
| shadcn `input`, `textarea`, `label` | Styled form controls that match the rest of the site |
| shadcn `field` | Styled label + input + error wrapper (`<Field>`, `<FieldLabel>`, `<FieldError>`) |

> **Important — there is no `form` component.** Older shadcn tutorials tell you to run `npx shadcn add form` and import `@/components/ui/form`. The **current** shadcn CLI (built on the Base UI registry) does **not** ship that file. It ships **`field`** instead, and we wire React Hook Form to it ourselves with `<Controller>`. If you ever see `import ... from "@/components/ui/form"`, that file does not exist in this project — **never import it**.

The `add field` command creates `src/components/ui/field.tsx`. Have a quick look inside; you'll see it exports `Field`, `FieldLabel`, `FieldError` and a few friends. You don't need to edit it — just import and use.

---

## 27.4 Meet Zod — describing valid data

Zod lets us write down the shape and rules of our data in plain, readable code. Create a new folder `src/schemas/` and a file inside it.

**`src/schemas/contactSchema.ts`**

```ts
import { z } from "zod"

export const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name."),
  email: z.string().email("Please enter a valid email address."),
  subject: z.string().optional(),
  message: z.string().min(10, "Your message should be at least 10 characters."),
})

// Derive the TypeScript type from the schema — no duplicate typing!
export type ContactFormValues = z.infer<typeof contactSchema>
```

Read it out loud and it almost speaks English:

- `z.object({ ... })` — this is an **object** with these fields.
- `z.string()` — this field must be **text**.
- `.min(2, "…")` — at least 2 characters, and show **this message** if not.
- `.email("…")` — must look like an email address.
- `.optional()` — `subject` may be left blank; that's fine.

### The magic line: `z.infer`

Look at the last line:

```ts
export type ContactFormValues = z.infer<typeof contactSchema>
```

`z.infer` reads the schema and **works out the TypeScript type for you**. Without it you'd write the rules once in Zod *and* write a matching `type` by hand — two copies to keep in sync. With `z.infer` there is a **single source of truth**. `ContactFormValues` becomes exactly:

```ts
{ name: string; email: string; subject?: string; message: string }
```

Change the schema, and the type updates automatically. Lovely.

---

## 27.5 The email helper: `src/lib/mailto.ts`

Our portfolio has **no backend** — there is no server to receive the message. So when the visitor submits, we simply **open their email program** with the message pre-filled. They press *Send*, and it arrives in your inbox. Simple, free, and no server needed.

Two ways to open an email:

- **Gmail compose URL** — opens Gmail in a new tab (nice if they use Gmail in the browser).
- **`mailto:` URL** — opens whatever default email app they have (a reliable fallback).

Both need the text to be **URL-encoded** (spaces and symbols turned into safe codes), which `URLSearchParams` does for us.

Create **`src/lib/mailto.ts`**:

```ts
interface MailParts {
  to: string
  subject: string
  body: string
}

// Opens Gmail's web compose window with the fields pre-filled.
export function buildGmailComposeUrl({ to, subject, body }: MailParts): string {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to,
    su: subject,
    body,
  })
  return `https://mail.google.com/mail/?${params.toString()}`
}

// Standard mailto: link — opens the user's default email app.
export function buildMailtoUrl({ to, subject, body }: MailParts): string {
  const query = new URLSearchParams({ subject, body }).toString()
  return `mailto:${to}?${query}`
}
```

- `URLSearchParams` builds the `?key=value&key=value` part safely — it encodes everything for us.
- `view=cm&fs=1` is Gmail's code for *"open a new compose window, full screen."*

**Try this:** in the browser console, run
`console.log(buildMailtoUrl({ to: "me@x.com", subject: "Hi there", body: "Hello!" }))`
and see the encoded string it produces.

---

## 27.6 The heart of React Hook Form: `useForm`

Everything starts with the `useForm` hook. You call it once at the top of your component and it hands back a `form` object full of helpers.

```tsx
const form = useForm<ContactFormValues>({
  resolver: zodResolver(contactSchema),
  defaultValues: { name: "", email: "", subject: "", message: "" },
})
```

Two options do the heavy lifting:

- **`resolver: zodResolver(contactSchema)`** — "validate using my Zod schema." This is the bridge from `@hookform/resolvers`. When the form is submitted, RHF runs the schema and collects any error messages automatically.
- **`defaultValues`** — the starting value of each field. Always provide these so inputs begin as controlled (empty strings here). They're also what `reset()` returns to.

The pieces of `form` we'll use today:

| From `form` | What it does |
| --- | --- |
| `form.control` | The "wire" that connects an input to RHF (used by `<Controller>`) |
| `form.handleSubmit(onSubmit)` | Validates first, then calls **your** `onSubmit` only if the data is valid |
| `form.reset()` | Clears the form back to `defaultValues` |
| `form.formState.isSubmitting` | `true` while a submit is in progress — perfect for disabling the button |

---

## 27.7 Connecting an input with `<Controller>` and `<Field>`

RHF doesn't know about shadcn's `<Input>`, so we introduce them using **`<Controller>`**. Think of `<Controller>` as a translator sitting between one input and the form machine.

Here is a single field on its own so you can see the pattern clearly:

```tsx
<Controller
  name="name"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="name">Name</FieldLabel>
      <Input {...field} id="name" placeholder="Your name" aria-invalid={fieldState.invalid} />
      {fieldState.error && <FieldError errors={[fieldState.error]} />}
    </Field>
  )}
/>
```

Breaking it down:

- **`name="name"`** — which schema field this input belongs to.
- **`control={form.control}`** — plugs into the form machine.
- **`render={({ field, fieldState }) => ...}`** — RHF calls this to draw the input.
  - **`{...field}`** spreads `value`, `onChange`, `onBlur` and `name` onto the `<Input>`. That single spread replaces all the manual `value={...}` / `onChange={...}` wiring you saw in 27.1.
  - **`fieldState.invalid`** is `true` when this field has an error, so we can style it.
  - **`fieldState.error`** holds the Zod message; we pass it to `<FieldError>`.

> **Try it:** change `.min(2, ...)` in the schema to `.min(5, ...)`, type a short name, and submit. The exact message you wrote appears under the field. You never touched the component — the rule lives only in the schema.

---

## 27.8 The final Contact component

Now we assemble the whole thing. Create **`src/components/sections/Contact.tsx`**. Notice there is **not one `useState`** for the inputs, and **no manual `if` checks** — RHF and Zod handle it all.

**`src/components/sections/Contact.tsx`**

```tsx
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { contactSchema, type ContactFormValues } from "@/schemas/contactSchema"
import { siteConfig } from "@/data/site"
import { buildGmailComposeUrl, buildMailtoUrl } from "@/lib/mailto"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"

export function Contact() {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  })

  function onSubmit(values: ContactFormValues) {
    // No backend here: we open the user's email client with the message pre-filled.
    const subject = values.subject?.trim() || `Portfolio message from ${values.name}`
    const body = `${values.message}\n\n— ${values.name} (${values.email})`

    const url = buildGmailComposeUrl({ to: siteConfig.email, subject, body })
    const opened = window.open(url, "_blank", "noopener,noreferrer")
    if (!opened) {
      // Pop-up blocked? Fall back to the plain mailto: link.
      window.location.assign(buildMailtoUrl({ to: siteConfig.email, subject, body }))
    }

    toast.success("Opening your email client…")
    form.reset()
  }

  return (
    <section id="contact" className="mx-auto max-w-2xl px-4 py-20">
      <h2 className="mb-6 text-2xl font-semibold">Get in touch</h2>

      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input {...field} id="name" placeholder="Your name" aria-invalid={fieldState.invalid} />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input {...field} id="email" type="email" placeholder="you@example.com" aria-invalid={fieldState.invalid} />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="subject"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="subject">Subject (optional)</FieldLabel>
              <Input {...field} id="subject" placeholder="Let's work together" aria-invalid={fieldState.invalid} />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="message"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="message">Message</FieldLabel>
              <Textarea {...field} id="message" rows={5} placeholder="Say hello…" aria-invalid={fieldState.invalid} />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Sending…" : "Send message"}
        </Button>
      </form>
    </section>
  )
}
```

**How it behaves:**

- Submit with empty or bad fields → validation runs, red messages appear under the offending inputs, and `onSubmit` is **never** reached.
- Submit with valid data → your email client opens with the message pre-filled, a green toast slides in, and `form.reset()` clears the fields.
- While submitting, the button is disabled and reads "Sending…" thanks to `formState.isSubmitting`.

A couple of things to notice:

- `noValidate` on the `<form>` turns off the browser's *own* pop-up validation so **our** Zod messages are the ones shown.
- `aria-invalid={fieldState.invalid}` tells screen readers a box has a problem — a small accessibility win, and shadcn's `Field` uses `data-invalid` to style the error state.

> **No backend, remember.** This course is front-end only. There is no server receiving the message — we simply open Gmail (or the default mail app via `mailto:`) with everything filled in. That's a perfectly real, useful pattern for a portfolio.

---

## 27.9 Mount the Toaster and wire in `<Contact/>`

`toast.success(...)` only works if a `<Toaster />` is rendered somewhere on the page. You mount it **once** for the whole app. The tidiest home is your `App` root div. In the same file we place `<Contact/>` last inside `<main>`.

Open **`src/App.tsx`**:

```tsx
import { Toaster } from "sonner"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { Hero } from "@/components/sections/Hero"
import { About } from "@/components/sections/About"
import { Skills } from "@/components/sections/Skills"
import { Projects } from "@/components/sections/Projects"
import { Contact } from "@/components/sections/Contact"

export default function App() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />
      <Toaster richColors position="top-center" />
    </div>
  )
}
```

- **`richColors`** gives success/error toasts their green/red tint.
- **`position="top-center"`** places them at the top middle — change it and see what you prefer (`"bottom-right"` is popular).

> **`main.tsx` needs no change today.** It already wraps everything in `<ThemeProvider>` from Class 22, so dark mode keeps working. We only touched `App.tsx`.

Run `npm run dev`, scroll to the bottom, and try the form. The **Contact** link in the navbar (`#contact`) jumps straight to it. Submit a valid message and a green toast should slide in at the top of the screen.

---

## Practice Exercises

1. **Add a phone field (optional).** Add `phone: z.string().optional()` to the schema, then add a matching `<Controller name="phone">` block with a `<FieldLabel>Phone (optional)</FieldLabel>`. Confirm you can submit whether it's filled in or blank.

2. **Tighten a rule.** Change the message rule to `.min(20, "Please write a bit more (20+ characters).")`. Type a short message, submit, and check your new message appears under the box. Then type a longer one and confirm it clears.

3. **Trim whitespace.** Some visitors type only spaces. Update the name rule to `z.string().trim().min(2, "Please enter your name.")` and test that `"   "` (spaces only) is rejected. (Hint: `.trim()` comes **before** `.min()`.)

4. **Personalise the toast.** Change the success toast to include the visitor's name, e.g. ``toast.success(`Thanks, ${values.name}! Opening your email…`)``. Submit and read the toast.

---

## Key Takeaways
- A **controlled input** is driven by React state: `value` comes from state, `onChange` writes back — one **single source of truth** — and `event.preventDefault()` stops the page reloading. That's the concept every form is built on.
- Hand-wiring each field gets repetitive fast, so from now on use the professional stack for **every form**: **shadcn Field + React Hook Form + Zod**.
- **`useForm`** returns your toolkit: `control`, `handleSubmit`, `reset` and `formState` (including `isSubmitting`). Always set `defaultValues`.
- **Zod** describes valid data in plain, readable rules (`z.object`, `.min`, `.email`, `.optional`), and **`z.infer<typeof schema>`** derives the TypeScript type so you never write it twice. **`zodResolver`** bridges Zod to RHF.
- The current shadcn CLI ships a **`field`** component (`npx shadcn@latest add field`), **not** a `form` component — wire each input with `<Controller>` + `<Field>/<FieldLabel>/<FieldError>`, and **never** import `@/components/ui/form`.
- Mount `<Toaster richColors />` from the **`sonner`** package once in `App.tsx`, then call `toast.success(...)` anywhere.
- Next class: **React Router v6** — we split the single page into real routes so your portfolio becomes a proper multi-page app.
