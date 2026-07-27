# Class 28: Controlled Forms in React

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 27 (Custom Hooks, Context & Dark Mode) — and everything from Class 26 (`useState`, events).

## What You Will Learn
- The difference between **controlled** and **uncontrolled** inputs.
- Why React likes a **single source of truth** (`value` + `onChange`).
- How to manage **several form fields** with `useState`.
- Simple **inline validation** with your own error messages.
- Why we call `event.preventDefault()` when a form submits.
- How to **type** a form event with `React.FormEvent`.
- Build the **first version** of the portfolio Contact section — with **no backend**.

---

## Where We Are

Here is the `src/` tree so far. This class adds **`lib/mailto.ts`** and the first **`sections/Contact.tsx`**.

```
src/
├── main.tsx
├── App.tsx                     ← we wire <Contact/> in here today
├── index.css
├── lib/
│   ├── utils.ts
│   └── mailto.ts               ← NEW today
├── types/index.ts
├── data/
│   ├── site.ts                 ← we read siteConfig.email today
│   ├── navigation.ts
│   ├── profile.ts
│   ├── skills.ts
│   └── projects.ts
├── hooks/
│   └── use-local-storage.ts
├── context/
│   └── theme-context.tsx
└── components/
    ├── ui/                     ← input, textarea, label added today
    ├── layout/
    │   ├── Navbar.tsx
    │   └── Footer.tsx
    ├── theme-toggle.tsx
    └── sections/
        ├── Hero.tsx
        ├── About.tsx
        ├── Skills.tsx
        ├── Projects.tsx
        └── Contact.tsx         ← NEW today (v1: plain useState)
```

---

## 28.1 Controlled vs uncontrolled inputs

An **input box** on a web page has its own memory. When you type into a plain HTML `<input>`, the browser quietly remembers what you typed. React can't see that memory unless we ask for it.

Think of it like a **whiteboard in another room**. Someone is writing on it (the browser), but you (React) can't see what's written unless you either walk in to peek, or you make a rule that says *"every letter written must also be copied onto my notepad."*

There are two ways to work with inputs in React:

| Style | Who remembers the value? | React knows the value? | We use it because… |
| --- | --- | --- | --- |
| **Uncontrolled** | The browser (the DOM) | No — you have to go and ask | Quick and simple, but hard to validate live |
| **Controlled** | **React state** (`useState`) | **Yes, always** | Easy to read, validate, reset and disable |

In this course we use **controlled inputs**. React state is the boss: the input always shows whatever is in state, and whenever the user types, we update state.

---

## 28.2 Single source of truth: `value` + `onChange`

A controlled input needs exactly two things:

1. **`value={...}`** — tells the input what to display (comes **from** state).
2. **`onChange={...}`** — runs every time the user types, and copies the new text **into** state.

Together these create a loop: **state → input → user types → state → input…** There is only ONE place the truth lives (React state). We call that the **single source of truth**.

Here is a tiny complete example. Create a scratch file, drop it into any React app, and try it.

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

**What you should see:** as you type, the greeting updates on every keystroke. That is the loop in action.

- `event.target.value` is the current text inside the input.
- `setName(...)` saves it to state, React re-renders, and `value={name}` shows it back.

**Try this:** change `onChange` to `onChange={(event) => setName(event.target.value.toUpperCase())}`. Now everything you type appears in CAPITALS — because React, not the browser, decides what the input shows.

---

## 28.3 Managing several fields

A contact form has more than one box: **name**, **email**, and **message**. The simplest beginner approach is **one `useState` per field**.

```tsx
const [name, setName] = useState("")
const [email, setEmail] = useState("")
const [message, setMessage] = useState("")
```

Each input gets its own `value` and `onChange`:

```tsx
<input value={name} onChange={(e) => setName(e.target.value)} />
<input value={email} onChange={(e) => setEmail(e.target.value)} />
<textarea value={message} onChange={(e) => setMessage(e.target.value)} />
```

> There are neater ways (one state object for all fields, or **React Hook Form** — that's next class). For now, three separate states are the clearest to read.

---

## 28.4 Simple inline validation

**Validation** just means: *check the user typed something sensible before we act on it.* For our form:

- **Name** must not be empty.
- **Email** must not be empty and must look like an email (contain an `@`).
- **Message** must not be empty.

We store any problems in an **errors** object and show a small red message under each box.

```tsx
type Errors = { name?: string; email?: string; message?: string }

function validate(name: string, email: string, message: string): Errors {
  const errors: Errors = {}
  if (!name.trim()) errors.name = "Please enter your name."
  if (!email.trim()) errors.email = "Please enter your email."
  else if (!email.includes("@")) errors.email = "That doesn't look like an email."
  if (!message.trim()) errors.message = "Please write a short message."
  return errors
}
```

- `.trim()` removes spaces at the ends, so a box with only spaces still counts as empty.
- If everything is fine, `errors` is an **empty object** `{}` — and `Object.keys(errors).length === 0` tells us there were no problems.

This is **basic on-purpose**. Next class, Zod does all of this for us with far less code.

---

## 28.5 Handling submit: `event.preventDefault()` and `React.FormEvent`

When a `<form>` is submitted, browsers do something old-fashioned by default: they **reload the whole page** (and often add data to the URL). In a React app that would wipe out all our state. We stop that with:

```tsx
event.preventDefault()
```

This says *"don't do the default browser thing — I'll handle it myself."*

We also need to **type** the event so TypeScript is happy. A form submit event is a `React.FormEvent<HTMLFormElement>`:

```tsx
function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault()
  // ...our own logic here
}
```

| Piece | Meaning |
| --- | --- |
| `React.FormEvent` | The type of a form event in React |
| `<HTMLFormElement>` | It came from a `<form>` (not an input or button) |
| `event.preventDefault()` | Stop the page reloading so React keeps control |

---

## 28.6 The helper: `src/lib/mailto.ts`

Our portfolio has **no backend** — there is no server to receive the message. So when the visitor submits, we simply **open their email program** with the message pre-filled. They press *Send*, and it arrives in your inbox. Simple, free, and no server needed.

Two ways to open an email:

- **Gmail compose URL** — opens Gmail in a new tab (nice if they use Gmail in the browser).
- **`mailto:` URL** — opens whatever default email app they have (a reliable fallback).

Both need the text to be **URL-encoded** (spaces and symbols turned into safe codes), which `encodeURIComponent` does for us.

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

## 28.7 Add the shadcn form components

We'll use shadcn's styled **Input**, **Textarea** and **Label** so the form matches the rest of the site. Add them from the terminal (inside `my-portfolio`):

```bash
npx shadcn@latest add input textarea label
```

This creates `src/components/ui/input.tsx`, `textarea.tsx` and `label.tsx`. You don't need to edit them — just import and use.

---

## 28.8 Build `Contact.tsx` (v1 — controlled, plain `useState`)

Now we put it all together. Create **`src/components/sections/Contact.tsx`**:

```tsx
import { useState } from "react"
import { siteConfig } from "@/data/site"
import { buildGmailComposeUrl, buildMailtoUrl } from "@/lib/mailto"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

type Errors = { name?: string; email?: string; message?: string }

export function Contact() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [errors, setErrors] = useState<Errors>({})

  function validate(): Errors {
    const next: Errors = {}
    if (!name.trim()) next.name = "Please enter your name."
    if (!email.trim()) next.email = "Please enter your email."
    else if (!email.includes("@")) next.email = "That doesn't look like an email."
    if (!message.trim()) next.message = "Please write a short message."
    return next
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return // stop if any errors

    // No backend: open the visitor's email client with the message pre-filled.
    const subject = `Portfolio message from ${name}`
    const body = `${message}\n\n— ${name} (${email})`

    const gmailUrl = buildGmailComposeUrl({ to: siteConfig.email, subject, body })
    const opened = window.open(gmailUrl, "_blank", "noopener,noreferrer")
    if (!opened) {
      // Pop-up blocked? Fall back to the default mail app.
      window.location.assign(buildMailtoUrl({ to: siteConfig.email, subject, body }))
    }

    // Clear the form.
    setName("")
    setEmail("")
    setMessage("")
    setErrors({})
  }

  return (
    <section id="contact" className="mx-auto max-w-2xl px-4 py-20">
      <h2 className="mb-2 text-2xl font-semibold">Get in touch</h2>
      <p className="mb-6 text-muted-foreground">
        Send me a message — this opens your email app with the details ready to go.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
          />
          {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Say hello…"
            aria-invalid={!!errors.message}
          />
          {errors.message && <p className="text-sm text-red-500">{errors.message}</p>}
        </div>

        <Button type="submit" className="w-fit">Send message</Button>
      </form>
    </section>
  )
}
```

**What happens when you use it:**

1. Leave a box empty and press **Send message** → a red message appears under that box, and nothing else happens (`return` stops us early).
2. Fill in all three correctly → a Gmail compose tab opens with your subject and message pre-filled, then the form clears.
3. The page **never reloads** — thanks to `event.preventDefault()`.

A few things to notice:

- `noValidate` on the `<form>` turns off the browser's *own* pop-up validation so **our** messages are the ones shown.
- `aria-invalid={!!errors.name}` tells screen readers a box has a problem — a small accessibility win. `!!` turns a possibly-`undefined` value into a plain `true`/`false`.
- `window.open(...)` returns `null` if the browser blocked the pop-up, so we fall back to `mailto:`.

---

## 28.9 Wire `<Contact/>` into the page

Open **`src/App.tsx`** and make sure `Contact` is imported and placed last inside `<main>`:

```tsx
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
    </div>
  )
}
```

Run `npm run dev`, scroll to the bottom, and try the form. The **Contact** link in the navbar (`#contact`) now jumps straight to it.

---

## Practice Exercises

1. **Live email hint** — Show a small grey hint under the email box (e.g. "We'll never share your email") that stays visible, separate from the red error. Style it with `text-sm text-muted-foreground`.

2. **Disable while empty** — Add `disabled={!name.trim() || !email.trim() || !message.trim()}` to the **Send** button so it only becomes clickable once all three boxes have something in them. Watch it enable as you type.

3. **Character counter** — Under the message box, show `{message.length}/500` and turn the number red when it goes above 500 characters. (Bonus: block typing past 500 by trimming in `onChange`.)

4. **Optional subject field** — Add a fourth controlled input called **subject**. If the user leaves it empty, keep the current default subject; otherwise use what they typed when building the email URL.

---

## Key Takeaways
- A **controlled input** is driven by React state: `value` comes from state, `onChange` writes back to it — one **single source of truth**.
- Manage several fields with one `useState` each (simple and clear for now).
- **Validate** by checking the values yourself and storing messages in an `errors` object.
- Always call **`event.preventDefault()`** in a submit handler so the page doesn't reload, and type it as `React.FormEvent<HTMLFormElement>`.
- Our Contact form has **no backend** — submitting builds a Gmail/`mailto:` URL and opens the visitor's email client.
- Next class: **React Hook Form + Zod** — the same form with far less code, cleaner state, and much better validation built in.
