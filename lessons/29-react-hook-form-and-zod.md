# Class 29: React Hook Form + Zod

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 28 (Controlled Forms in React — the `Contact.tsx` you built with `useState` and manual validation)

## What You Will Learn
- Why a forms library beats hand-rolling `useState` for every field
- The core React Hook Form tools: `useForm`, `handleSubmit`, `reset`, `defaultValues`, and `formState.isSubmitting`
- What **Zod** is, and how to describe a form's rules with `z.object`, `.min`, `.email` and `.optional`
- How to derive your TypeScript type straight from the schema with `z.infer`
- How to glue Zod to React Hook Form with `zodResolver`
- How to wire inputs using shadcn's **Field** component + `<Controller>`, and show a success toast with **Sonner**

---

## Where We Are

By the end of Class 28 your project looked like this. Today we only touch the highlighted files (`+ new`).

```
my-portfolio/
└── src/
    ├── main.tsx
    ├── App.tsx                     ← we mount <Toaster/> here today
    ├── index.css
    ├── lib/
    │   ├── utils.ts
    │   └── mailto.ts               (from Class 28)
    ├── schemas/
    │   └── contactSchema.ts        + new today
    ├── data/ ...
    ├── hooks/ ...
    ├── context/ ...
    └── components/
        ├── ui/
        │   ├── button.tsx
        │   ├── input.tsx
        │   ├── textarea.tsx
        │   ├── label.tsx
        │   └── field.tsx           + new today (npx shadcn add field)
        ├── layout/ ...
        └── sections/
            ├── Hero.tsx
            ├── About.tsx
            ├── Skills.tsx
            ├── Projects.tsx
            └── Contact.tsx         ← we rewrite this today
```

---

## 29.1 Why a forms library?

In Class 28 your Contact form worked, but look at what it cost you. Every single field needed:

- its own `useState` line,
- an `onChange` handler to keep state in sync,
- a slice of an `errors` object,
- and a block of `if` checks inside `onSubmit`.

Three fields already felt repetitive. Imagine a checkout form with fifteen.

Think of it like doing your laundry. Right now you are washing each sock **by hand** in a separate bowl. A forms library is the **washing machine**: you tell it the rules once, load everything in, and press start.

**React Hook Form** (RHF for short) is that machine. It gives us three big wins:

| Problem in Class 28 | How React Hook Form fixes it |
| --- | --- |
| One `useState` per field | RHF tracks all fields internally — **no `useState` for inputs** |
| The whole form re-renders on every keystroke | RHF keeps typing **fast** by re-rendering as little as possible |
| Validation scattered through `onSubmit` | Validation lives in **one place** (a schema), checked automatically |
| No easy "form is submitting…" flag | RHF gives you `formState.isSubmitting` for free |

We will pair it with **Zod**, a tiny library for describing "what valid data looks like". Together they replace almost all of your hand-written validation.

---

## 29.2 Installing the tools

Run these in the project root (`my-portfolio/`).

```bash
npm i react-hook-form @hookform/resolvers zod sonner
npx shadcn@latest add field
```

What each piece does:

| Package | Job |
| --- | --- |
| `react-hook-form` | Manages the form state and submission |
| `zod` | Describes and checks the validation rules |
| `@hookform/resolvers` | The adapter that lets RHF use a Zod schema |
| `sonner` | Nice pop-up "toast" notifications |
| shadcn `field` | Styled label + input + error wrapper (`<Field>`, `<FieldLabel>`, `<FieldError>`) |

> **Important — no `form` component.** Older shadcn tutorials tell you to run `npx shadcn add form` and import `@/components/ui/form`. The **current** shadcn CLI (built on the Base UI registry) does **not** ship that. It ships **`field`** instead. We will wire React Hook Form to it ourselves using `<Controller>`. If you ever see `import ... from "@/components/ui/form"`, that file does not exist here — ignore it.

The `add field` command creates `src/components/ui/field.tsx` for you. Have a quick look inside; you'll see it exports `Field`, `FieldLabel`, `FieldError` and a few friends.

---

## 29.3 Meet Zod — describing valid data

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

## 29.4 The heart of React Hook Form: `useForm`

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

## 29.5 Connecting an input with `<Controller>` and `<Field>`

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
  - **`{...field}`** spreads `value`, `onChange`, `onBlur` and `name` onto the `<Input>`. That single spread replaces all the manual `value={...}` / `onChange={...}` wiring from Class 28.
  - **`fieldState.invalid`** is `true` when this field has an error, so we can style it.
  - **`fieldState.error`** holds the Zod message; we pass it to `<FieldError>`.

> **Try it:** change `.min(2, ...)` in the schema to `.min(5, ...)`, type a short name, and submit. The exact message you wrote appears under the field. You never touched the component — the rule lives only in the schema.

---

## 29.6 The final Contact component

Now we assemble the whole thing. Replace your Class 28 `Contact.tsx` with this. Notice there is **not one `useState`** for the inputs anymore, and **no manual `if` checks** — RHF and Zod handle it all.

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

> **No backend, remember.** This course is front-end only. There is no server receiving the message — we simply open Gmail (or your default mail app via `mailto:`) with everything filled in. That's a perfectly real, useful pattern for a portfolio.

---

## 29.7 Mounting the Toaster (once)

`toast.success(...)` only works if a `<Toaster />` is rendered somewhere on the page. You mount it **once** for the whole app. The tidiest home is your `App` root div.

**`src/App.tsx`**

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

Run `npm run dev`, scroll to Contact, and try submitting a valid message. A green toast should appear at the top of the screen.

---

## 29.8 Before and after — a quick recap

| Aspect | Class 28 (manual) | Class 29 (RHF + Zod) |
| --- | --- | --- |
| Field state | one `useState` per field | none — RHF handles it |
| Validation | `if` checks in `onSubmit` | one Zod schema |
| Error messages | manual `errors` object | automatic from Zod |
| Type of form data | typed by hand | `z.infer<typeof schema>` |
| "Submitting" flag | you'd build it yourself | `formState.isSubmitting` |
| Resetting the form | clear each `useState` | `form.reset()` |

Same feature, far less code, and much easier to extend.

---

## Practice Exercises

1. **Add a phone field (optional).** Add `phone: z.string().optional()` to the schema, then add a matching `<Controller name="phone">` block with a `<FieldLabel>Phone (optional)</FieldLabel>`. Confirm you can submit whether it's filled in or blank.

2. **Tighten a rule.** Change the message rule to `.min(20, "Please write a bit more (20+ characters).")`. Type a short message, submit, and check your new message appears. Then type a longer one and confirm it clears.

3. **Trim whitespace.** Some users type only spaces. Update the name rule to `z.string().trim().min(2, "Please enter your name.")` and test that "   " (spaces only) is rejected. (Hint: `.trim()` comes **before** `.min()`.)

4. **Custom submit toast.** Change the toast to include the person's name, e.g. `toast.success(\`Thanks, ${values.name}! Opening your email…\`)`. Submit and read the toast.

---

## Key Takeaways
- A forms library like **React Hook Form** removes the per-field `useState`/`onChange` boilerplate and keeps typing fast.
- **`useForm`** returns your toolkit: `control`, `handleSubmit`, `reset`, and `formState` (including `isSubmitting`). Always set `defaultValues`.
- **Zod** describes valid data in plain, readable rules (`z.object`, `.min`, `.email`, `.optional`), and **`z.infer<typeof schema>`** derives the TypeScript type so you never write it twice.
- **`zodResolver`** is the bridge that lets RHF validate with your Zod schema automatically.
- The current shadcn CLI ships a **`field`** component (add with `npx shadcn@latest add field`), **not** a `form` component — wire each input with `<Controller>` + `<Field>/<FieldLabel>/<FieldError>`.
- Mount `<Toaster richColors />` from **`sonner`** once, then call `toast.success(...)` anywhere.
- Next class: **React Router v6** — we split the single page into real routes (`/` and `/dashboard`) so your portfolio becomes a proper multi-page app.
