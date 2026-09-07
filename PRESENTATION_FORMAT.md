# Project Presentation Guide — Your Own Website

> A friendly, step-by-step guide to help you build and deliver your **project defence presentation**.
> Follow the official format below, keep it simple, and practise once out loud before the day.

This guide is for the presentation of the website you built in this course (your **developer portfolio**, or your own project). It expands the official format into "what do I actually put on each slide?" with examples you can copy and adapt.

---

## The rules (read these first)

| Rule | Value |
|------|-------|
| **Maximum slides** | **10** |
| **Presentation time** | **10 minutes** |
| **Viva / live demo** | **5 minutes** |
| **Date** | **28th Bhadra 2083 (Sunday)** |
| **Time** | **10 AM sharp** — arrive 15 minutes early |

**Two things to notice:**
1. The format lists **11 sections** but you may use **only 10 slides**. That is fine — we combine two sections onto one slide (see the mapping below). ✅
2. **10 minutes ≈ 1 minute per slide.** Do not write paragraphs on slides — write **short bullet points** and *say* the details out loud.

---

## The official format (11 sections)

1. Cover page
2. Introduction
3. Objectives of the Study
4. Features of Project
5. Block Diagram / Flow Chart
6. System Requirement (Packages Used)
7. Testing Plan
8. Future Enhancement
9. Conclusion
10. Screenshots of the project
11. Thank You

---

## Fitting 11 sections into 10 slides

Combine the last two into one closing slide. Here is the recommended 10-slide deck:

| Slide | Section(s) | ~Time |
|------:|------------|------|
| 1 | Cover page | 30 sec |
| 2 | Introduction | 1 min |
| 3 | Objectives of the Study | 1 min |
| 4 | Features of Project | 1.5 min |
| 5 | Block Diagram / Flow Chart | 1.5 min |
| 6 | System Requirement (Packages Used) | 1 min |
| 7 | Testing Plan | 1 min |
| 8 | Future Enhancement | 1 min |
| 9 | Screenshots of the project | 1 min |
| 10 | Conclusion **+** Thank You | 30 sec |

> Keep **Screenshots** to **one** slide (a neat grid of images). If you would rather split screenshots across two slides, instead combine **Introduction + Objectives** on one slide to stay within 10.

---

## Slide-by-slide guide

For each slide: **what it is → what to put on it → an example** you can adapt. Keep each slide to **3–6 short bullets**.

### Slide 1 — Cover page
The first impression. Keep it clean and centred.
- Project title (e.g. **"My Developer Portfolio — A Personal Website"**)
- Your **full name**, roll number, programme (BCA / BSc CSIT), semester
- College name and **supervisor/teacher's name**
- Date
- *Optional:* a small logo or a screenshot of your site as the background

### Slide 2 — Introduction
Explain **what** your project is, in plain words.
- One line on what the project is: *"A responsive personal portfolio website that showcases my skills, projects and contact details."*
- What problem it solves / why it is useful: *"It gives me a professional online presence I can share with employers."*
- The technology in one line: *"Built with React, TypeScript and Tailwind CSS."*
- *Tip:* imagine explaining it to a family member — that is the right level.

### Slide 3 — Objectives of the Study
Why you built it — as a short **bullet list** (start each with a verb).
- To design a **modern, responsive** website that works on mobile and desktop.
- To apply **React components, props and state** learned in the course.
- To build a **working contact form** with validation.
- To **deploy** the site live on the internet (Firebase Hosting).
- *3–5 objectives is perfect. Keep them measurable and honest.*

### Slide 4 — Features of Project
What your website can actually **do**. Use short "feature — one line" bullets.
- **Responsive design** — adapts to phone, tablet and laptop.
- **Dark / light theme** — a toggle that remembers the user's choice.
- **Projects section** — cards generated from a data file.
- **Contact form** — validated with React Hook Form + Zod; opens the user's email.
- **Dashboard page** *(if you built it)* — live data from a public API.
- **Multiple pages** — navigation with React Router.
- *Pick your 4–6 best features. Icons or small screenshots make this slide pop.*

### Slide 5 — Block Diagram / Flow Chart
A **picture** of how your project is structured. Examiners love this slide — draw it, do not describe it in words. Two good options:

**Option A — Component / architecture diagram** (recommended for a React site):

```mermaid
flowchart TD
    A[User's Browser] --> B[React App - Vite]
    B --> C[Navbar]
    B --> D[Pages via React Router]
    D --> D1[Home]
    D --> D2[Projects]
    D --> D3[Contact]
    D --> D4[Dashboard]
    D2 --> E[(data/ folder)]
    D4 --> F[Public API - DummyJSON]
    D3 --> G[Email - Gmail / mailto]
    B --> H[Footer]
```

**Option B — Flow chart of one feature** (e.g. the contact form):

```mermaid
flowchart LR
    A[User fills form] --> B{Valid?}
    B -- No --> C[Show error messages]
    C --> A
    B -- Yes --> D[Open Gmail with message]
    D --> E[Show success toast]
```

- Draw yours in a **free tool**: [draw.io](https://draw.io) (a.k.a. diagrams.net) or [Excalidraw](https://excalidraw.com), then paste the image onto the slide.
- Keep it simple — boxes and arrows. One clear diagram beats a busy one.

### Slide 6 — System Requirement (Packages Used)
The tools and libraries your project needs. Split into two short columns.

**To run the project (software):**
- Node.js (LTS), a web browser, VS Code, Git

**Packages / libraries used** (list the ones *you actually used*):
- **React** + **Vite** + **TypeScript** — the app foundation
- **Tailwind CSS** + **shadcn/ui** — styling and components
- **React Router** — multiple pages
- **React Hook Form** + **Zod** — the contact form and validation
- **Axios** + **React Query** — data fetching *(if you built the dashboard)*
- **Sonner** — toast notifications
- **Firebase Hosting** — deployment
- *Tip:* your `package.json` "dependencies" is the exact list — copy from there so it is accurate.

### Slide 7 — Testing Plan
How you checked that your project works. You did not need automated tests — **manual testing counts**, so describe what you did.
- **Responsive testing** — checked on phone, tablet and desktop widths (browser DevTools).
- **Cross-browser** — opened in Chrome and one other browser (Edge/Firefox).
- **Form testing** — submitted the contact form empty, with a wrong email, and with valid data to confirm the validation messages appear.
- **Navigation testing** — clicked every link; checked the 404 page for a wrong URL.
- **Dark/light mode** — toggled the theme and refreshed to confirm it persists.
- *A small table of "Test case → Expected → Result (Pass/Fail)" looks very professional here.*

Example table you can put on the slide:

| Test case | Expected result | Status |
|-----------|-----------------|:------:|
| Submit empty contact form | Error messages shown | ✅ Pass |
| Enter invalid email | "valid email" message | ✅ Pass |
| Open on mobile width | Layout stays readable | ✅ Pass |
| Visit an unknown URL | 404 page appears | ✅ Pass |

### Slide 8 — Future Enhancement
Honest ideas for what you would add next. Shows you can think ahead.
- Add a **real backend** and database so the contact form stores messages.
- Add **user login / an admin panel** to edit content without touching code.
- Add a **blog** section.
- Improve **SEO** and page-load performance.
- Add **animations** (e.g. Framer Motion) for a more polished feel.
- *4–5 realistic ideas. Avoid "make it an AI app" unless you mean it.*

### Slide 9 — Screenshots of the project
Show your **actual, running website**. Pictures speak louder than words.
- Capture **4–6 clear screenshots** and arrange them in a neat grid.
- Best shots to include:
  - Home / hero section
  - Projects (or main content) section
  - **Dark mode** version (shows off the theme)
  - Contact form — ideally showing a validation message
  - Dashboard / data page *(if you have one)*
  - A **mobile view** (narrow width)
- *Take screenshots on your own machine before the day — do not rely on live internet during this slide.*

### Slide 10 — Conclusion + Thank You
Wrap up and close warmly.
- **Conclusion (2–3 bullets):** what you achieved, and what you learned.
  - *"I built and deployed a complete, responsive website using modern tools."*
  - *"I learned React, TypeScript, Git and how to publish a site online."*
- End with a large **"Thank You"** and your name.
- *Optional:* your live site URL and GitHub link so examiners can visit.

---

## The live demo & viva (5 minutes) — prepare this too

The slides are only half of it. After presenting, you will **show the website live** and answer questions.

**Demo checklist:**
- [ ] Open your **live URL** (`.web.app`) in a browser tab **before** you start.
- [ ] Also have it running **locally** (`npm run dev`) as a backup in case the internet is slow.
- [ ] Rehearse a 2-minute click-through: home → navigate pages → toggle dark mode → fill and submit the contact form → show it on a narrow window.
- [ ] Have your **GitHub repo** open in another tab.

**Common viva questions — be ready:**
- What is a **component** in React? What are **props** and **state**?
- Why did you use **TypeScript** instead of plain JavaScript?
- What does **React Router** do?
- How does your **contact form validation** work? (Answer: React Hook Form + Zod.)
- Where does your **data** come from? (Answer: the `src/data` folder / a public API.)
- How did you **deploy** it? (Answer: `npm run build`, then Firebase Hosting.)
- Which part was the **most challenging**, and how did you solve it?
- *Answer honestly. "I don't know, but I would find out by…" is a good answer.*

---

## Making the slides — tools & tips

**Tools (any one is fine):**
- **Google Slides** (free, easy, works anywhere) — recommended
- **Microsoft PowerPoint**
- **Canva** — beautiful ready-made templates ([canva.com](https://www.canva.com))
- **Gamma** — generates slides from an outline ([gamma.app](https://gamma.app))

**Design tips for clean slides:**
- **One idea per slide.** Big text, few words. Aim for max ~6 lines per slide.
- Use a **consistent theme**: 2–3 colours, one font, same title style on every slide.
- Prefer **pictures, icons and diagrams** over walls of text.
- Use a readable font size: **titles ~28–36pt**, **body ~18–24pt**.
- Keep contrast high (dark text on light background, or vice-versa).
- Number your slides.
- Free assets: images from [Unsplash](https://unsplash.com), icons from [Flaticon](https://www.flaticon.com) — remember to credit where required.

---

## Final checklist (the night before)

- [ ] Exactly **10 slides**, following the format order.
- [ ] Cover slide has your **name, roll no., programme, college, supervisor, date**.
- [ ] Block diagram / flow chart is a **clear picture**, not text.
- [ ] Packages list matches your real **`package.json`**.
- [ ] **Screenshots saved offline** on your laptop.
- [ ] Live site opens; project also runs locally as a backup.
- [ ] You have **rehearsed once out loud** and it fits in **~10 minutes**.
- [ ] Laptop charged; charger, and an **HDMI/USB-C adapter** if you have one.
- [ ] Arrive by **9:45 AM** for a 10 AM start.

---

**You built a real, working website — be proud and speak with confidence. Good luck! 🎓**

— *React Beginner Course, Triton College · Instructor: Er. Prabin Karki*
