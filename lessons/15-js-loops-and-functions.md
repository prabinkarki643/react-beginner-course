# Class 15: JavaScript — Loops & Functions

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 14 — JS basics (variables, types, operators, conditionals)

If conditionals let programs **make decisions**, loops let them **repeat work**, and functions let them **reuse work**. Together they are the beating heart of JavaScript — and the entire React phase of this course is built on functions.

## What You Will Learn
- The `for`, `while` and `do…while` loops, and when to use each
- `for…of` for arrays and `for…in` for object keys
- The `break` and `continue` keywords, plus common loop pitfalls
- Function declarations, expressions and arrow functions
- Parameters, default values, rest parameters (`...args`) and `return`
- A gentle introduction to scope and closures

---

## 15.1 The repetition problem

Suppose we want to greet five students:

```js
console.log("Hello, student 1");
console.log("Hello, student 2");
console.log("Hello, student 3");
console.log("Hello, student 4");
console.log("Hello, student 5");
```

Tedious — and what if there were 500 students? Loops solve this.

---

## 15.2 The `for` loop

The `for` loop is the workhorse of JS. It has three parts inside its parentheses, separated by semicolons:

```
for (initialise; condition; update) {
    // body
}
```

```js
for (let i = 1; i <= 5; i++) {
    console.log("Hello, student " + i);
}
```

**Expected output:**
```
Hello, student 1
Hello, student 2
Hello, student 3
Hello, student 4
Hello, student 5
```

Let us decode the three parts:

| Part | Code | Meaning |
|------|------|---------|
| Initialise | `let i = 1` | runs **once**, at the start |
| Condition | `i <= 5` | checked **before each iteration**; the loop runs while this is true |
| Update | `i++` | runs **after each iteration** |

The variable `i` (short for "index") is a convention. You can name it anything, but `i`, `j`, `k` are traditional.

### Counting down and stepping

```js
for (let i = 3; i > 0; i--) {
    console.log(i);
}
console.log("Lift-off!");

for (let i = 0; i <= 20; i += 5) {
    console.log(i);
}
```

**Expected output:**
```
3
2
1
Lift-off!
0
5
10
15
20
```

### Looping through an array (the old way)

```js
const fruits = ["apple", "banana", "cherry"];

for (let i = 0; i < fruits.length; i++) {
    console.log(i, fruits[i]);
}
```

**Expected output:**
```
0 apple
1 banana
2 cherry
```

Notice we use `<` (not `<=`) because array indices start at 0 and go up to `length - 1`. More on that in 15.7.

---

## 15.3 `while` and `do…while`

A `while` loop runs **as long as a condition is true**. Use it when you do not know in advance how many times you will loop.

```js
let battery = 100;

while (battery > 0) {
    console.log("Battery at " + battery + "%");
    battery -= 25;
}
console.log("Battery dead!");
```

**Expected output:**
```
Battery at 100%
Battery at 75%
Battery at 50%
Battery at 25%
Battery dead!
```

The condition is checked **before** each pass, so if it is false from the start, the body never runs.

A `do…while` loop is the same, except it checks the condition **after** the body runs — guaranteeing at least one iteration.

```js
let attempts = 0;

do {
    attempts++;
    console.log("Attempt " + attempts);
} while (attempts < 3);

console.log("Stopped after " + attempts + " attempts");
```

**Expected output:**
```
Attempt 1
Attempt 2
Attempt 3
Stopped after 3 attempts
```

Reach for `do…while` when the body must run **at least once** before any check (e.g. "ask the user, then check if their answer is valid").

---

## 15.4 `for…of` and `for…in`

The classic `for` loop works but is wordy. `for…of` gives you each **array value** directly:

```js
const fruits = ["apple", "banana", "cherry"];

for (const fruit of fruits) {
    console.log(fruit);
}
```

**Expected output:**
```
apple
banana
cherry
```

No index, no `length`, no `[i]` — much nicer. If you need the index too, use `.entries()`:

```js
const fruits = ["apple", "banana", "cherry"];

for (const [index, fruit] of fruits.entries()) {
    console.log(index, fruit);
}
```

**Expected output:**
```
0 apple
1 banana
2 cherry
```

(That `[index, fruit]` syntax is destructuring — we will cover it properly in Class 16.)

`for…in` is the equivalent for **objects**: it gives you each key.

```js
const student = { name: "Aarya", age: 20, course: "BCA" };

for (const key in student) {
    console.log(key + ": " + student[key]);
}
```

**Expected output:**
```
name: Aarya
age: 20
course: BCA
```

> Important: **`for…of` is for arrays. `for…in` is for object keys.** Mixing them up is a very common beginner bug — using `for…in` on an array can give surprising results, so do not do it.

---

## 15.5 `break` and `continue`

These two keywords give you fine control inside loops.

`break` gets you out of the loop immediately:

```js
const numbers = [3, 8, 12, 21, 50, 77];

for (const n of numbers) {
    if (n > 20) {
        console.log("Found one bigger than 20: " + n);
        break; // stop the loop
    }
    console.log("checking " + n);
}
```

**Expected output:**
```
checking 3
checking 8
checking 12
Found one bigger than 20: 21
```

`continue` skips the rest of this iteration and moves to the next:

```js
for (let i = 1; i <= 6; i++) {
    if (i % 2 === 0) continue; // skip even numbers
    console.log(i);
}
```

**Expected output:**
```
1
3
5
```

---

## 15.6 Common loop pitfalls

**Infinite loops** — if your condition never becomes false, the loop runs forever and freezes the tab.

```js
// ⚠️ DO NOT RUN — infinite loop
let i = 0;
while (i < 5) {
    console.log(i);
    // forgot to update i — it stays at 0 forever
}
```

Always make sure each iteration moves you closer to the exit condition. If your browser freezes, close the tab.

**Off-by-one errors** — use `<` with `.length`, not `<=`:

```js
const items = ["a", "b", "c"]; // indices 0, 1, 2  (length is 3)

// ❌ Wrong — accesses items[3], which is undefined
for (let i = 0; i <= items.length; i++) console.log(items[i]);
// Output: a b c undefined

// ✅ Correct
for (let i = 0; i < items.length; i++) console.log(items[i]);
```

The simplest fix of all: use `for…of` and stop worrying about indices.

---

## 15.7 Why functions?

Without functions, repetition lives in your code:

```js
console.log("Area: " + (10 * 5));
console.log("Area: " + (4 * 6));
console.log("Area: " + (7 * 8));
```

With a function, the logic lives in **one place**:

```js
function area(width, height) {
    return width * height;
}

console.log("Area: " + area(10, 5));
console.log("Area: " + area(4, 6));
console.log("Area: " + area(7, 8));
```

**Expected output:**
```
Area: 50
Area: 24
Area: 56
```

If we ever need to change how `area` is calculated, we change it once and every caller is fixed.

---

## 15.8 Declarations vs expressions

A **function declaration** uses the `function` keyword and a name:

```js
function greet(name) {
    return "Hello, " + name + "!";
}

console.log(greet("Aarya")); // Hello, Aarya!
```

Here `name` is the **parameter** (the input) and whatever follows `return` is the **output**.

Declarations are **hoisted** — available throughout their scope, even **before** the line they appear on:

```js
console.log(greet("Aarya")); // works!

function greet(name) {
    return "Hello, " + name + "!";
}
```

A **function expression** stores a function in a variable (almost always `const`):

```js
const greet = function (name) {
    return "Hello, " + name + "!";
};

console.log(greet("Aarya")); // Hello, Aarya!
```

Function expressions are **not** hoisted — you must define them before you call them. They lead naturally to the most common modern form: arrow functions.

---

## 15.9 Arrow functions

Arrow functions are a shorter syntax for function expressions, introduced in ES6. They are the dominant style in modern JavaScript and the entire React world.

```js
// Step 1: a function expression
const greet = function (name) {
    return "Hello, " + name + "!";
};

// Step 2: drop "function", add => after the parameters
const greetArrow = (name) => {
    return "Hello, " + name + "!";
};

// Step 3: one expression, no braces — implicit return
const greetShort = (name) => "Hello, " + name + "!";

// Step 4: single parameter? parentheses are optional
const greetTiny = name => "Hello, " + name + "!";

console.log(greetTiny("Aarya")); // Hello, Aarya!
```

Key rules:

- **No parameters?** You still need empty parentheses: `() => 42`.
- **More than one parameter?** Parentheses required: `(a, b) => a + b`.
- **One-line return?** Drop the braces and `return` — the expression's value is returned.
- **Multi-line body?** You need braces, and you must write `return` yourself.

```js
const square = n => n * n;
const sum = (a, b) => a + b;

const describe = (name, age) => {
    const label = age >= 18 ? "adult" : "minor";
    return name + " is an " + label;
};

console.log(square(5));              // 25
console.log(sum(3, 4));              // 7
console.log(describe("Aarya", 20));  // "Aarya is an adult"
```

### When to use which

| Form | When |
|------|------|
| Arrow function | **Default choice** — short, common in React |
| Function declaration | When you want **hoisting** (helpful for top-level helpers) |
| Function expression with `function` | Almost never — arrow is the modern replacement |

There is one subtle difference around the `this` keyword — arrow functions do not have their own `this` — but it almost never bites you in React, so we will leave it for later.

---

## 15.10 Parameters, defaults and rest

A **parameter** is what the function declares (the placeholder). An **argument** is what you actually pass when you call it.

You can give parameters a **default** so callers may skip them:

```js
const greet = (name = "friend") => "Hello, " + name + "!";

console.log(greet());        // "Hello, friend!"
console.log(greet("Aarya")); // "Hello, Aarya!"
```

If you want a function to take an **unknown number** of arguments, use a **rest parameter** `...`:

```js
const sum = (...numbers) => {
    let total = 0;
    for (const n of numbers) {
        total += n;
    }
    return total;
};

console.log(sum(1, 2));       // 3
console.log(sum(1, 2, 3, 4)); // 10
console.log(sum());           // 0
```

`numbers` is a real array — you can use any array method on it. You may mix fixed and rest parameters, but the rest **must come last**:

```js
const greetMany = (greeting, ...names) => {
    for (const name of names) {
        console.log(greeting + ", " + name + "!");
    }
};

greetMany("Hi", "Aarya", "Prabin", "Sita");
```

**Expected output:**
```
Hi, Aarya!
Hi, Prabin!
Hi, Sita!
```

---

## 15.11 `return` — sending a value back

`return` does two things: it sends a value back to the caller, **and** it exits the function immediately (anything after it is ignored).

```js
const checkAge = (age) => {
    if (age < 0) return "Invalid age";
    if (age < 18) return "Minor";
    return "Adult";
};

console.log(checkAge(-5)); // Invalid age
console.log(checkAge(15)); // Minor
console.log(checkAge(25)); // Adult
```

Each `return` is a possible exit. These early returns ("guard clauses") often lead to cleaner code than nested `if/else`.

If you do not write `return`, the function implicitly returns `undefined` — fine for functions that exist only to **do something** (like logging), but not for functions that should produce a value.

```js
const shout = (msg) => { console.log(msg.toUpperCase()); };

const result = shout("hello"); // prints HELLO
console.log(result);           // undefined
```

---

## 15.12 Scope — where variables live

**Scope** decides where a variable is visible. `let` and `const` are scoped to the **block** (`{ }`) they appear in — this includes functions, `if` blocks and loops.

```js
function play() {
    const score = 10;
    console.log(score); // 10
}

play();
console.log(score); // ReferenceError: score is not defined
```

Inner scopes can see outer variables, but not the other way around (the "scope chain"):

```js
const courseName = "BCA";

function showCourse() {
    const semester = 2;
    console.log(courseName + " - Semester " + semester); // sees both
}

showCourse();          // "BCA - Semester 2"
console.log(semester); // ReferenceError
```

This block scoping is exactly why we avoid `var` — `var` leaks out of `if`/`for` blocks, which is confusing.

---

## 15.13 Closures — a gentle introduction

A **closure** is what happens when a function "remembers" the variables that were in scope when it was created, even after that outer code has finished running.

The classic example is a counter:

```js
function makeCounter() {
    let count = 0;

    return () => {
        count = count + 1;
        return count;
    };
}

const counter = makeCounter();

console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3
```

Normally `count` would disappear when `makeCounter` finishes — but the returned arrow function still references it, so JavaScript keeps it alive as the closure's private state. Each new call to `makeCounter` creates a **fresh** `count`:

```js
const a = makeCounter();
const b = makeCounter();

console.log(a()); // 1
console.log(a()); // 2
console.log(b()); // 1 (a separate count!)
```

We will rely on this idea heavily when we meet **React hooks** like `useState` — they use closures behind the scenes.

---

## 15.14 Putting it together

```js
const isEven = n => n % 2 === 0;
const isOdd = n => !isEven(n);

const formatCurrency = (amount, currency = "GBP") => {
    return currency + " " + amount.toFixed(2);
};

const greet = (name, ...titles) => {
    const titleString = titles.length > 0 ? titles.join(" ") + " " : "";
    return "Hello, " + titleString + name;
};

console.log(isEven(4));                   // true
console.log(isOdd(7));                     // true
console.log(formatCurrency(19.5));         // "GBP 19.50"
console.log(formatCurrency(19.5, "NPR"));  // "NPR 19.50"
console.log(greet("Aarya"));               // "Hello, Aarya"
console.log(greet("Aarya", "Er.", "Dr.")); // "Hello, Er. Dr. Aarya"
```

Try changing the default currency, or add a title, and see what happens.

---

## Practice Exercises

1. **FizzBuzz** — For numbers 1 to 30: if divisible by 3 **and** 5 print `"FizzBuzz"`; else if divisible by 3 print `"Fizz"`; else if divisible by 5 print `"Buzz"`; otherwise print the number. Use a `for` loop.

2. **`average(...numbers)`** — Using a rest parameter, write a function that accepts any number of arguments and returns their average. Return `0` if none are passed. Test it with `average(4, 8, 12)` (expected `8`).

3. **Early returns** — Rewrite this nested `if/else` using guard clauses:

   ```js
   function describe(person) {
       let result;
       if (person) {
           if (person.age) {
               if (person.age >= 18) result = "adult";
               else result = "minor";
           } else result = "no age given";
       } else result = "no person given";
       return result;
   }
   ```

4. **Closure counter** — Modify `makeCounter` so it accepts a starting value and a step size:

   ```js
   const c = makeCounter(10, 2);
   c(); // 12
   c(); // 14
   c(); // 16
   ```

---

## Key Takeaways
- Use `for` when you know how many times to loop, `while` when you do not; `do…while` always runs at least once.
- `for…of` iterates array values; `for…in` iterates object keys — do not mix them up. `break` exits a loop; `continue` skips to the next iteration.
- Watch for infinite loops (forgot to update the counter) and off-by-one errors (used `<=` instead of `<`).
- Use **arrow functions** by default; use function declarations when you want hoisting. Parameters can have **defaults**, and `...rest` collects the rest into an array.
- `return` sends a value back **and** ends the function; `let`/`const` are **block-scoped**; a **closure** remembers variables from where it was defined (we will see this again with React hooks).
- Next class: **Arrays & Objects** — storing collections of data and the methods (`map`, `filter`, `reduce`) that make wrangling them beautiful.
</content>
</invoke>
