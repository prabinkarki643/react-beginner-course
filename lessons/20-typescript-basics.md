# Class 20: TypeScript Basics

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Classes 14–19 (JavaScript & tooling — variables, functions, arrays, objects, modules, npm)

## What You Will Learn
- What TypeScript is and the problem it solves
- The difference between **compile-time** and **runtime** errors
- Annotating primitives, arrays and tuples
- Object types with `interface` vs `type`, plus union, intersection, `?` optional and `readonly`
- Narrowing a union with `typeof`
- Typing function parameters and return values
- A gentle first look at **generics** and the four utility types you will use daily: `Partial`, `Pick`, `Omit`, `Record`

> **This is the last class before React.** From **Class 21** onwards every file we write is a `.tsx` TypeScript file, so getting comfortable here sets you up for the whole React phase.

---

## 20.1 Why TypeScript exists

In JavaScript, this code runs perfectly happily:

```js
function add(a, b) {
  return a + b;
}

add(5, "3"); // "53" — string concatenation, not addition!
```

JavaScript never warned you. It just produced a wrong answer. In a small playground that is no big deal; in a real app it is the kind of bug that takes two hours to find.

**TypeScript is JavaScript with a type-checker bolted on.** Same language, same syntax — but you can annotate your variables, parameters and return values with the **type of value they should hold**. The type-checker then refuses to let your code build if those types do not line up.

```ts
function add(a: number, b: number): number {
  return a + b;
}

add(5, "3"); // ❌ Error: Argument of type 'string' is not assignable to parameter of type 'number'
```

The error appears as red squiggles in VS Code **before you even save the file**.

> **Analogy:** TypeScript is a spell-checker for code. It catches the typos before you publish, but it cannot tell you whether your essay is any good — that part is still up to you.

Every modern React project uses TypeScript, and so will we.

---

## 20.2 Compile-time vs runtime errors

This is the single most useful distinction in the whole class.

| When | Where it shows up | Example |
|------|-------------------|---------|
| **Compile-time** | While you are *writing* the code (red squiggles), and again when the build runs. | "You passed a string where a number was expected." |
| **Runtime** | When the JavaScript actually runs in the browser or Node. | "Cannot read properties of undefined (reading 'name')." |

TypeScript catches a whole category of bugs at compile time so they never reach the user. **It does not, and cannot, catch every bug.** If your code asks an API for data and the API is offline, that is still a runtime problem — no amount of typing will fix it.

The flow is:

```
You write:    greeter.ts     (TypeScript, with annotations)
Tool runs:    the compiler   (checks types, then strips them out)
Output:       greeter.js     (plain JavaScript — what actually runs)
```

The annotations **vanish** after compilation. The browser and Node never see them; they only ever execute JavaScript.

> **Good news:** in the React phase, Vite runs this compilation for you automatically. You will never call the compiler by hand — you just write TypeScript and the tooling does the rest.

For this class, type your snippets straight into the **TypeScript Playground** at [typescriptlang.org/play](https://www.typescriptlang.org/play). No install needed, instant feedback, and it shows you the JavaScript output side-by-side.

---

## 20.3 Annotating primitives

A type annotation goes after the variable name with a colon:

```ts
const name: string = "Prabin";
const age: number = 25;
const isStudent: boolean = true;
```

| Type | Examples |
|------|----------|
| `string` | `"hello"`, `` `template ${x}` `` |
| `number` | `42`, `3.14`, `-1` |
| `boolean` | `true`, `false` |
| `null` | `null` |
| `undefined` | `undefined` |
| `any` | Anything — **avoid**, it turns type-checking off |

### Type inference — TypeScript usually guesses for you

If you assign a value immediately, TypeScript already knows the type:

```ts
const title = "Learn TypeScript"; // TypeScript infers: string
title = 5;                        // ❌ Type 'number' is not assignable to type 'string'
```

**Rule of thumb:** annotate function parameters and empty initialisations; let inference handle the rest.

```ts
// ✅ Inference is fine
const score = 95;
const isActive = true;

// ✅ Annotate — no initial value, TypeScript can't guess
let currentFilter: string;
currentFilter = "all";

// ✅ Always annotate function parameters
function greet(name: string) {
  return `Hi, ${name}`;
}
```

Try changing `currentFilter = "all"` to `currentFilter = 42` and watch the squiggle appear.

---

## 20.4 Arrays and tuples

There are **two** equivalent ways of writing an array type:

```ts
const names: string[] = ["Alice", "Bob"];
const names2: Array<string> = ["Alice", "Bob"]; // exactly the same meaning
```

`string[]` is shorter and more common. `Array<string>` is our first sighting of **generics** (§ 20.8) — the `<string>` fills in a placeholder. Both are identical here.

```ts
const scores: number[] = [10, 20, 30];
scores.push(40);    // ✅
scores.push("50");  // ❌ Argument of type 'string' is not assignable to parameter of type 'number'
```

### Tuples — a fixed-length array with typed positions

A tuple is an array where the **position** of each element matters and the **length** is fixed:

```ts
// First element is always a string, second is always a number
const user: [string, number] = ["Prabin", 25];

user[0].toUpperCase(); // ✅ "PRABIN"
user[1].toFixed(2);    // ✅ "25.00"
// user[2];            // ❌ Tuple has no index 2
```

You will meet tuples constantly in React — every `useState` call returns one:

```ts
// useState returns a [value, function-to-set-it] tuple
const [count, setCount] = useState(0);
```

---

## 20.5 Object types: `interface` vs `type`

To describe an object you need to state its **shape** — what properties it has and their types. There are two tools: `interface` and `type`.

### Interfaces

```ts
interface User {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean;
}

const me: User = {
  id: 1,
  name: "Prabin",
  email: "prabin@example.com",
  isAdmin: true,
};

// ❌ Property 'email' is missing in type '{ id: number; name: string; isAdmin: boolean; }'
const broken: User = {
  id: 2,
  name: "Bob",
  isAdmin: false,
};
```

### Type aliases

`type` does the same job for objects, but can also name any *other* type:

```ts
type User = {
  id: number;
  name: string;
};

type Priority = "low" | "medium" | "high";   // a union — can't do this with interface
type ID = string | number;                   // alias for a union
```

### Which one should you use?

**Convention used throughout this course (and most React codebases):**

| Use | For |
|-----|-----|
| **`interface`** | Describing the shape of an **object** — component props, an API response, a data record. |
| **`type`** | Everything else — **unions, intersections, primitives, tuples, function signatures.** |

The technical differences between the two are subtle and rarely matter for beginners. Pick one rule and stay consistent.

### Optional and readonly

A `?` marks a property as **optional** — it may be missing.
`readonly` marks it as **fixed once set**.

```ts
interface User {
  readonly id: number;   // can never be reassigned
  name: string;
  email: string;
  phone?: string;        // optional — may be absent
}

const u: User = { id: 1, name: "Prabin", email: "p@x.com" };
u.name = "Prabin K.";   // ✅ allowed
// u.id = 99;           // ❌ Cannot assign to 'id' because it is a read-only property
```

Notice `phone` was left out and TypeScript was happy — that is what the `?` buys you.

---

## 20.6 Union and intersection types

### Union — `A | B` means "A or B"

```ts
type ID = string | number;

let postId: ID = 42;
postId = "abc-123"; // ✅ both allowed
// postId = true;   // ❌ booleans not allowed
```

The most useful union pattern in React is the **string literal union**, where you list the only allowed string values:

```ts
type Theme = "light" | "dark";
type Tab = "users" | "posts" | "settings";

let theme: Theme = "light";
theme = "dark";    // ✅
// theme = "blue"; // ❌ Type '"blue"' is not assignable to type 'Theme'
```

### Intersection — `A & B` means "A *and* B"

Intersection combines two object types into one that has **all** the properties of both:

```ts
interface HasName { name: string; }
interface HasAge { age: number; }

type Person = HasName & HasAge;

const p: Person = { name: "Prabin", age: 25 }; // must have BOTH
```

You will use unions constantly; intersections only occasionally. Focus on unions for now.

---

## 20.7 Narrowing with `typeof`

When a variable could be one of several types (a union), TypeScript will not let you use type-specific methods until you have **narrowed** it down. The classic tool is `typeof`:

```ts
function formatId(id: string | number): string {
  if (typeof id === "string") {
    // Inside this block, TypeScript knows id is a string
    return id.toUpperCase();
  }
  // Out here, TypeScript knows id must be a number
  return id.toFixed(0);
}

console.log(formatId("abc")); // "ABC"
console.log(formatId(42));    // "42"
```

This is called **type narrowing**. The way the type changes depending on which branch you are in is one of TypeScript's most genuinely helpful features. Delete the `if` and try calling `id.toUpperCase()` directly — TypeScript will complain, because a `number` has no `toUpperCase`.

---

## 20.8 Function parameter and return types

Types go on the parameters, and the return type goes after the closing parenthesis.

```ts
// Plain function
function multiply(a: number, b: number): number {
  return a * b;
}

// Arrow function
const greet = (name: string): string => `Hello, ${name}!`;

// No return value → use `void`
const log = (message: string): void => {
  console.log(message);
};

// Default parameters work the same as in JS
const power = (base: number, exponent: number = 2): number => base ** exponent;

// Rest parameters
const sum = (...nums: number[]): number => nums.reduce((a, b) => a + b, 0);
console.log(sum(1, 2, 3, 4)); // 10
```

You can often drop the return type and let inference figure it out — but writing it makes your **intent** clear and catches mistakes when the function accidentally returns the wrong shape. For anything more than a one-liner, leave the return type in.

---

## 20.9 A gentle intro to generics

You will not write many generics from scratch as a beginner, but you will **use** them all the time — every call to `useState` is a generic, and you already met one in `Array<string>`.

### The problem

Imagine a function that returns its argument unchanged. Writing one copy per type is silly:

```ts
const identityString = (x: string): string => x; // only strings
const identityNumber = (x: number): number => x; // only numbers
```

We want **"whatever type comes in, the same type comes out."**

### The generic solution

```ts
function identity<T>(x: T): T {
  return x;
}

const a = identity("hello"); // T inferred as string → a: string
const b = identity(42);      // T inferred as number → b: number
```

`<T>` is a **type parameter** — a placeholder that gets filled in when the function is called. By convention single letters are used: `T` for "Type", `K` for "Key", `V` for "Value".

### Where you will meet generics in React

```ts
const [count, setCount] = useState<number>(0);
const [user, setUser] = useState<User | null>(null);
const [items, setItems] = useState<Post[]>([]);
```

The `<number>` tells `useState`: "this state holds a number." That is enough for now — we only need you to be able to *read* generics comfortably.

---

## 20.10 Utility types you will actually use

TypeScript ships with built-in **utility types** that transform one type into a useful new one. These four come up daily in React.

```ts
interface User {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean;
}
```

### `Partial<T>` — every property becomes optional

Perfect for "update" functions where only some fields change.

```ts
function updateUser(id: number, changes: Partial<User>) {
  // changes may contain any subset of User's properties
}

updateUser(1, { name: "New Name" });                 // ✅
updateUser(1, { email: "a@b.com", isAdmin: true });  // ✅
updateUser(1, {});                                   // ✅ (no changes)
```

### `Pick<T, K>` — keep only the listed keys

Great for "summary" shapes.

```ts
type UserListItem = Pick<User, "id" | "name">;

const item: UserListItem = { id: 1, name: "Prabin" };
// item.email; // ❌ Property 'email' does not exist on type 'UserListItem'
```

### `Omit<T, K>` — drop the listed keys

The opposite of `Pick`. Good for "creating a new record" where the server will generate the id.

```ts
type NewUser = Omit<User, "id">;

const draft: NewUser = {
  name: "Carol",
  email: "carol@example.com",
  isAdmin: false,
};
```

### `Record<K, V>` — a typed dictionary

Good for "lookup tables" where every key maps to the same shape of value.

```ts
type UsersById = Record<number, User>;

const lookup: UsersById = {
  1: { id: 1, name: "Prabin", email: "p@x.com", isAdmin: true },
  2: { id: 2, name: "Bob",    email: "b@x.com", isAdmin: false },
};

console.log(lookup[1].name); // "Prabin"
```

Memorise these four names — you will use them every week in React.

---

## 20.11 Putting it together

A short, realistic example tying the whole lesson together:

```ts
// User shape (interface for an object)
interface User {
  readonly id: number;
  name: string;
  email: string;
  role: "admin" | "editor" | "viewer"; // string literal union
  bio?: string;                         // optional
}

// Only the fields you can edit (Omit drops the id)
type EditableUser = Omit<User, "id">;

// A typed array
const users: User[] = [
  { id: 1, name: "Prabin", email: "p@x.com", role: "admin" },
  { id: 2, name: "Bob",    email: "b@x.com", role: "viewer" },
];

// A generic helper: first item of any array, or undefined if empty
function firstOf<T>(items: T[]): T | undefined {
  return items[0];
}

// Narrowing with typeof
function formatId(id: string | number): string {
  return typeof id === "string" ? id.toUpperCase() : id.toString();
}

// Partial<EditableUser> — perfect for an update payload
function updateUser(users: User[], id: number, patch: Partial<EditableUser>): User[] {
  return users.map((u) => (u.id === id ? { ...u, ...patch } : u));
}

const updated = updateUser(users, 1, { role: "editor", bio: "Senior dev" });
console.log(firstOf(updated)?.name); // "Prabin"
console.log(formatId("abc-123"));    // "ABC-123"
```

If you can read every line and predict what TypeScript will allow, you are ready for React.

---

## Practice Exercises

1. **Convert JavaScript to TypeScript** — Take the code below and add types: an `interface Book`, typed parameters, and a typed return value.

   ```js
   function isLongTitle(book) {
     return book.title.length > 20;
   }

   function summarise(books) {
     return books.map(b => `${b.title} by ${b.author}`);
   }

   const books = [
     { id: 1, title: "Clean Code", author: "Robert Martin", pages: 464 },
     { id: 2, title: "You Don't Know JS", author: "Kyle Simpson", pages: 278 },
   ];
   ```

2. **Design a Todo type** — Define `interface Todo` with: `id` (readonly number), `title` (string), `completed` (boolean), `priority` (`"low" | "medium" | "high"`), `description` (optional string). Then write these **typed** functions:

   ```ts
   const addTodo = (title: string, priority: "low" | "medium" | "high"): Todo => { /* ... */ };
   const toggleTodo = (todos: Todo[], id: number): Todo[] => { /* ... */ };
   const updateTodo = (todos: Todo[], id: number, patch: Partial<Todo>): Todo[] => { /* ... */ };
   ```

3. **Break it on purpose** — Paste the example from § 20.11 into the [TypeScript Playground](https://www.typescriptlang.org/play), try each change below and read the error TypeScript gives you. Understanding error messages is half the battle.
   1. Add a third user with `role: "guest"`.
   2. Try `users[0].id = 99`.
   3. Call `updateUser(users, 1, { id: 999 })`.
   4. Change `formatId("abc-123")` to `formatId(true)`.

---

## Key Takeaways
- TypeScript catches a whole class of bugs at **compile time**, before the code ever runs — but not every bug (network failures are still runtime).
- Annotate **function parameters** and **empty initialisations**; let **inference** handle the rest.
- Use **`interface`** for object shapes and **`type`** for unions, aliases and primitives.
- **Union (`|`)** = "either"; **intersection (`&`)** = "both"; **`?`** = optional; **`readonly`** = fixed.
- **Narrow** a union with `typeof` before using type-specific methods.
- **Generics** (`<T>`) are placeholders you will mostly *consume* — as in `useState<T>` and `Array<T>`.
- The four utility types to memorise: **`Partial`**, **`Pick`**, **`Omit`**, **`Record`**.
- **The React phase begins now.** Every lesson from here writes `.tsx` TypeScript files.
- Next class: **Class 21 — React + shadcn Project Setup.** We scaffold a real Vite + React + TypeScript app, add Tailwind and shadcn/ui, and get our first component on screen.
