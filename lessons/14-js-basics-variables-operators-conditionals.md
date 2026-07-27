# Class 14: JavaScript Basics — Variables, Types, Operators & Conditionals

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Classes 8–13 — HTML & CSS complete; you can build a styled portfolio page

Welcome to JavaScript! For the last several classes you have been building **what a page looks like**. From today, you will start telling the page **how to behave**. This is the moment our static portfolio starts coming alive.

## What You Will Learn
- What JavaScript is and where it runs (browser and Node.js)
- How to attach JS to a page with `<script defer>` and use `console.log`
- The difference between `let` and `const` (and why we avoid `var`)
- The primitive data types and how to inspect them with `typeof`
- Arithmetic, comparison, logical and ternary operators
- Why `===` always wins over `==`
- Making decisions with `if` / `else if` / `else`, `switch`, and truthy/falsy values

---

## 14.1 What is JavaScript?

Think of a web page as a person.

- **HTML** is the **skeleton** — the bones and structure.
- **CSS** is the **clothes and make-up** — how the person looks.
- **JavaScript** is the **brain and muscles** — how the person thinks and moves.

When you click a button and something happens, when a form checks your email before sending it, when a number updates without reloading — that is JavaScript at work.

### Where does JavaScript run?

JavaScript was built to run **inside the browser** (Chrome, Firefox, Safari, Edge). Every modern browser ships with a JavaScript engine (Chrome uses V8).

In 2009, **Node.js** took that same V8 engine out of the browser, so JavaScript could also run on your laptop or a server. For this course:

- **Now (Classes 14–18)**: JavaScript in the browser.
- **Later (Class 19 onwards)**: JavaScript in Node, so we can build React projects.

---

## 14.2 Linking JS to a page

JavaScript on its own does nothing — a page must load it. Create two files side by side.

**index.html**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>JS Day One</title>
    <script src="app.js" defer></script>
</head>
<body>
    <h1>Open your DevTools console</h1>
    <p>Press F12 (or Cmd + Option + I on Mac).</p>
</body>
</html>
```

**app.js**
```js
console.log("Hello from JavaScript!");
```

Open `index.html` with Live Server, press **F12**, click the **Console** tab. You should see:

```
Hello from JavaScript!
```

### Why `defer`?

By default, when the browser hits a `<script>` tag it **stops everything**, runs the JS, then carries on. If your JS touches elements that do not exist yet, it fails.

`defer` tells the browser: "download this in the background while parsing the HTML, then run it once the page is ready."

> Rule of thumb: **always** add `defer` to your `<script>` tags.

---

## 14.3 `console.log` and the DevTools console

`console.log` is your best friend. It prints values so you can see what your code is doing.

```js
console.log("A plain string");
console.log(42);
console.log(true);
console.log("Two values:", 5, 10);
```

**Expected output:**
```
A plain string
42
true
Two values: 5 10
```

Other handy methods: `console.warn(...)` (yellow), `console.error(...)` (red), and `console.table([...])` (a tidy table view). You can also type code straight into the console — try `1 + 1` and press **Enter**.

---

## 14.4 Variables: `let` and `const`

A **variable** is a labelled box that holds a value. You put something in, and take it out later by name.

### `const` — the locked box

`const` means "constant". Once you put a value in, you cannot replace it.

```js
const name = "Prabin";
const college = "Triton";
console.log(name, college); // Prabin Triton

const age = 20;
age = 21; // TypeError: Assignment to constant variable.
```

### `let` — the rewritable box

`let` lets you change the value later.

```js
let score = 0;
console.log(score); // 0

score = 10;
console.log(score); // 10

score = score + 5;
console.log(score); // 15
```

### The rule we follow all course long

> **Use `const` by default. Only switch to `let` when you genuinely need to reassign.**

If a value is never meant to change, locking it down stops a whole class of bugs before they happen.

### Why we avoid `var`

`var` is the original (1995) way of declaring variables. It ignores block scope and gets "hoisted" in surprising ways, both of which cause bugs. Modern JS (2015) gave us `let` and `const` to fix this. **You will never need `var` in this course** — if you see it in old code, mentally read it as `let`.

### Naming rules

```js
const userName = "ok";      // camelCase — preferred
const UserName = "ok";      // PascalCase — reserved for classes/components

// const 1user = "no";      // SyntaxError — cannot start with a digit
// const user-name = "no";  // SyntaxError — no hyphens
// const class = "no";      // SyntaxError — reserved word
```

---

## 14.5 The primitive data types

A **primitive** is the simplest kind of value JavaScript knows about.

```js
const text = "hello";        // string  — text (single, double or `backtick`)
const count = 42;            // number  — integers AND decimals (just one type)
const isStudent = true;      // boolean — true or false
const empty = null;          // null    — "intentionally nothing" (you set it)
let notSet;                  // undefined — "nothing yet" (JS left it empty)
```

> Mental model: **`null` is the programmer saying "empty". `undefined` is JavaScript saying "nothing yet".**

JavaScript has only **one** number type — there is no separate integer vs float. It also has two special number values:

```js
console.log(1 / 0);        // Infinity
console.log("hello" * 2);  // NaN  (Not a Number)
```

Two more primitives exist that you will rarely write as a beginner, but should recognise: `bigint` (huge whole numbers, written with a trailing `n` like `9007199254740993n`) and `symbol` (guaranteed-unique identifiers, used mostly by library authors).

---

## 14.6 `typeof` — asking what type something is

The `typeof` operator returns the type of a value as a string.

```js
console.log(typeof "hello");   // "string"
console.log(typeof 42);        // "number"
console.log(typeof true);      // "boolean"
console.log(typeof undefined); // "undefined"
console.log(typeof 10n);       // "bigint"

// One famous quirk:
console.log(typeof null);      // "object"  (a bug we have to live with)
```

`typeof null` returning `"object"` is a historical mistake from 1995 that can never be fixed without breaking the web. Remember: **`null` is a primitive, even though `typeof` lies about it.**

---

## 14.7 Arithmetic operators

JavaScript supports all the maths you would expect.

```js
console.log(10 + 3);  // 13
console.log(10 - 3);  // 7
console.log(10 * 3);  // 30
console.log(10 / 3);  // 3.3333333333333335
console.log(10 % 3);  // 1   (remainder — also called "modulo")
console.log(2 ** 8);  // 256 (exponent — 2 to the power 8)
```

The remainder operator `%` is the easiest way to check if a number is even:

```js
console.log(14 % 2); // 0  → even
console.log(7 % 2);  // 1  → odd
```

### `+` also joins strings

```js
console.log(2 + 3);           // 5    (number + number = addition)
console.log("Hi " + "there"); // "Hi there" (string + string = join)
console.log("Age: " + 21);    // "Age: 21"  (mixed = string wins)
```

> Watch out: `"5" + 5` gives `"55"`, not `10`. This is exactly why `===` matters (section 14.9).

### Shorthand updates

```js
let score = 10;
score += 5;  // score = score + 5  → 15
score -= 3;  // → 12
score *= 2;  // → 24

let count = 0;
count++;     // count is now 1 (shorthand for count = count + 1)
count--;     // back to 0
console.log(count); // 0
```

---

## 14.8 Comparison operators

Comparisons return `true` or `false`.

```js
console.log(5 > 3);    // true
console.log(5 < 3);    // false
console.log(5 >= 5);   // true
console.log(5 <= 4);   // false
console.log(5 === 5);  // true   (strict equal)
console.log(5 !== 3);  // true   (strict not equal)
```

---

## 14.9 `==` vs `===` — the most important rule in JS

JavaScript has **two** equality operators:

| Operator | Name | What it does |
|----------|------|--------------|
| `===` | **strict** equality | Must be the **same type** AND same value |
| `==`  | loose equality | Tries to **convert** the types, then compares |

```js
console.log(5 === 5);   // true
console.log(5 === "5"); // false  (number vs string)

console.log(5 == "5");     // true   ← "5" gets converted to number 5
console.log(0 == false);   // true   ← false gets converted to 0
console.log("" == false);  // true   ← empty string is "falsy 0"
```

The `==` rules are so confusing there are flowcharts for them. **Do not learn them.** Instead:

> **Always use `===` and `!==`. Never use `==` or `!=`.**

Strict equality means "what you wrote is what you compare." Your future self will thank you.

---

## 14.10 Logical operators

Logical operators combine `true`/`false` values.

```js
const isLoggedIn = true;
const isAdmin = false;

console.log(isLoggedIn && isAdmin); // false  — AND: BOTH must be true
console.log(isLoggedIn || isAdmin); // true   — OR:  at least ONE must be true
console.log(!isAdmin);              // true   — NOT: flips a boolean
```

Real-world style checks:

```js
const age = 22;
console.log(age >= 18 && age < 60);          // true (working-age range)

const day = "Sunday";
console.log(day === "Saturday" || day === "Sunday"); // true (weekend)
```

You can combine them; parentheses make intent clear:

```js
const isWeekend = true;
const isRaining = false;
const hasUmbrella = true;

const canGoOut = isWeekend && (!isRaining || hasUmbrella);
console.log(canGoOut); // true
```

---

## 14.11 The ternary operator `? :`

The ternary is a compact `if/else` that **returns a value**.

```
condition ? valueIfTrue : valueIfFalse
```

```js
const age = 17;
const status = age >= 18 ? "adult" : "minor";
console.log(status); // "minor"
```

The ternary is brilliant for short, one-decision values. Avoid nesting one ternary inside another — that gets unreadable fast.

```js
const fee = isMember ? 0 : 50;               // fine
// const fee = a ? 0 : b ? 25 : c ? 10 : 50; // avoid — too hard to read
```

---

## 14.12 `if` / `else if` / `else`

The classic decision structure.

```js
const marks = 72;

if (marks >= 80) {
    console.log("Distinction");
} else if (marks >= 60) {
    console.log("First Division");
} else if (marks >= 40) {
    console.log("Pass");
} else {
    console.log("Fail");
}
```

**Expected output:**
```
First Division
```

A few rules:

1. The condition lives inside `( )`.
2. The body lives inside `{ }` — always use braces, even for one line.
3. JavaScript checks branches **top-down** and stops at the first match.
4. `else` and `else if` are optional.

Flatter code is usually easier to read. Prefer `&&` and early branches over deeply nested `if`s where you can.

---

## 14.13 The `switch` statement

When one variable is checked against many specific values, `switch` is cleaner than a long `else if` chain.

```js
const day = "Wed";

switch (day) {
    case "Mon":
        console.log("Start of the week");
        break;
    case "Tue":
    case "Wed":
    case "Thu":
        console.log("Midweek grind");
        break;
    case "Fri":
        console.log("Almost the weekend!");
        break;
    case "Sat":
    case "Sun":
        console.log("Weekend!");
        break;
    default:
        console.log("Unknown day");
}
```

**Expected output:**
```
Midweek grind
```

Important points:

- `switch` uses **strict equality** (`===`) to match cases.
- Cases without a `break` "fall through" to the next case — occasionally useful (see `Tue`/`Wed`/`Thu`), but often a bug.
- `default` is the `else` of `switch`.

> Rule: **always end each `case` with `break`** unless you mean to fall through.

---

## 14.14 Truthy and falsy values

Any value can be used in a boolean context (like an `if`). Values that act like `true` are **truthy**; values that act like `false` are **falsy**.

There are only **seven falsy values**. Memorise them.

| Falsy value | Notes |
|---|---|
| `false` | the literal `false` |
| `0` | the number zero (and `-0`) |
| `0n` | bigint zero |
| `""` | empty string |
| `null` | |
| `undefined` | |
| `NaN` | "Not a Number" |

**Everything else is truthy**, including `"0"`, `"false"`, `[]` (empty array) and `{}` (empty object).

```js
if ("hello") console.log("yes");   // yes
if (0)       console.log("never"); // (skipped)
if ([])      console.log("yes");   // yes!  empty array is truthy
if ("")      console.log("never"); // (skipped)
```

This trips up everyone at first. To check whether an array is empty, do **not** rely on truthiness:

```js
const tasks = [];

if (tasks) console.log("truthy, but the list is empty!"); // truthy
if (tasks.length > 0) console.log("the list has items");  // safer
```

---

## 14.15 Putting it all together: a grade calculator

```js
const studentName = "Aarya";
const percentage = 76;

let grade;
if (percentage >= 80) {
    grade = "A";
} else if (percentage >= 70) {
    grade = "B";
} else if (percentage >= 60) {
    grade = "C";
} else if (percentage >= 40) {
    grade = "D";
} else {
    grade = "F";
}

const passed = percentage >= 40;
const message = passed
    ? studentName + " passed with grade " + grade + "."
    : studentName + " failed. Better luck next time.";

console.log(message);
```

**Expected output:**
```
Aarya passed with grade B.
```

Try changing `percentage` to 95, 41 and 12 and see how the grade and message change.

---

## Practice Exercises

1. **Five types** — Declare five `const` variables, one each of `string`, `number`, `boolean`, `null` and `undefined`. Log each value together with its `typeof`.

2. **Grade calculator** — Using the scale in section 14.15, write a program that reads a `percentage` variable and logs the letter grade. Test it with 95, 82, 65, 41 and 12.

3. **Voting age with `switch`** — Given a `country` (`"NP"`, `"UK"` or `"US"`) and an `age`, log whether the person can vote (voting age is 18 in all three). Use a `switch` so more countries are easy to add later.

4. **Truthy/falsy quiz** — Without running the code, predict what each line logs, then run it to check:
   ```js
   if ("0") console.log("a");
   if (0)   console.log("b");
   if ([])  console.log("c");
   if (null) console.log("d");
   if (" ") console.log("e");
   ```

---

## Key Takeaways
- JavaScript runs in the browser today, and (from Class 19) on Node.js too. Link scripts with `<script src="..." defer></script>`.
- Use `const` by default, `let` when you must reassign, and never `var`.
- The primitives are `string`, `number`, `boolean`, `null`, `undefined` (plus `bigint` and `symbol`); `typeof` reports the type — with the famous `null` quirk.
- `&&` = AND, `||` = OR, `!` = NOT; the ternary `cond ? a : b` returns a value.
- **Always** use `===` and `!==`. Never `==` or `!=`.
- `if` / `else if` / `else` checks top-down; `switch` matches one variable against many literals (don't forget `break`).
- The falsy values are `false`, `0`, `0n`, `""`, `null`, `undefined`, `NaN`. Everything else — including `[]` and `{}` — is truthy.
- Next class: loops and functions — how to repeat work and package reusable logic without writing it many times.
