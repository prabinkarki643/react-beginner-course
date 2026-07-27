# Class 16: JavaScript — Arrays & Objects

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: Class 15 — loops & functions (especially arrow functions)

Arrays store **lists of things**; objects store **labelled groups of things**. Together they are how we hold data in JavaScript — and this is some of the most important material in the whole course. Almost every React component you ever write will use `.map()`, `.filter()`, destructuring and spread (`...`). We will call these out as we go — take your time.

## What You Will Learn
- Creating, indexing and measuring arrays
- Mutating methods (`push`, `pop`, `shift`, `unshift`, `splice`) vs non-mutating (`map`, `filter`, `find`, `some`, `every`, `reduce`, `includes`, `slice`)
- Method chaining
- Objects: literals, dot vs bracket access, methods and shorthand
- Destructuring objects and arrays; the spread (`...`) and rest (`...`) operators
- The crucial difference between value and reference (shallow copies)

---

## 16.1 Creating and indexing an array

An array is an ordered list, written with square brackets:

```js
const fruits = ["apple", "banana", "cherry"];
const numbers = [10, 20, 30, 40];
const mixed = ["Aarya", 20, true, null]; // any types allowed
```

Each item has a numeric **index**, starting at **0**. `.length` counts the items.

```js
const fruits = ["apple", "banana", "cherry"];

console.log(fruits[0]);      // "apple"
console.log(fruits[2]);      // "cherry"
console.log(fruits[3]);      // undefined  (no such index)
console.log(fruits.length);  // 3

console.log(fruits[fruits.length - 1]); // "cherry" (last item)
console.log(fruits.at(-1));             // "cherry" (tidy way to get the last item)
```

`.at(-1)` is a neat modern way to reach the last item without writing `length - 1`.

---

## 16.2 Mutating methods — they **change the original**

These methods modify the array in place. After they run, the original array is different.

```js
const fruits = ["apple", "banana"];

fruits.push("cherry");     // add to the END
console.log(fruits);       // ["apple", "banana", "cherry"]

const last = fruits.pop(); // remove from the END
console.log(last);         // "cherry"
console.log(fruits);       // ["apple", "banana"]

fruits.unshift("mango");   // add to the START
console.log(fruits);       // ["mango", "apple", "banana"]

const first = fruits.shift(); // remove from the START
console.log(first);        // "mango"
console.log(fruits);       // ["apple", "banana"]
```

### `splice` — surgical insert/remove anywhere

`splice(start, deleteCount, ...itemsToInsert)` is the swiss-army knife — it can remove, insert, or both.

```js
const colours = ["red", "green", "blue", "yellow"];

colours.splice(1, 2);              // remove 2 items from index 1
console.log(colours);              // ["red", "yellow"]

colours.splice(1, 0, "green");     // insert (deleteCount = 0)
console.log(colours);              // ["red", "green", "yellow"]

colours.splice(1, 1, "purple");    // replace: remove 1, insert 1
console.log(colours);              // ["red", "purple", "yellow"]
```

> A memorable trap: `splice` (mutating) and `slice` (non-mutating) look almost identical. One letter, opposite behaviour.

---

## 16.3 Non-mutating methods — they **return a new array**

These leave the original alone and return a brand-new array. **This is the React-friendly style** — React expects you to never modify state directly.

### `slice` and `includes`

```js
const fruits = ["apple", "banana", "cherry", "date"];

console.log(fruits.slice(1, 3));         // ["banana", "cherry"]  (up to but not including 3)
console.log(fruits.slice(-2));           // ["cherry", "date"]     (last two)
console.log(fruits.includes("banana"));  // true
console.log(fruits.includes("mango"));   // false
console.log(fruits);                     // unchanged
```

### `map` — transform every item

`map` is **the** array method. It creates a new array by running a function over every item.

```js
const numbers = [1, 2, 3, 4];
const doubled = numbers.map(n => n * 2);

console.log(doubled); // [2, 4, 6, 8]
console.log(numbers); // [1, 2, 3, 4] — unchanged
```

A realistic example — pulling one field out of a list of objects:

```js
const students = [
    { name: "Aarya",  marks: 78 },
    { name: "Prabin", marks: 92 },
    { name: "Sita",   marks: 65 }
];

const names = students.map(student => student.name);
console.log(names); // ["Aarya", "Prabin", "Sita"]
```

You will write `.map()` thousands of times — it is how React renders lists.

### `filter` — keep items that match

`filter` returns a new array with only the items for which your function returns `true`.

```js
const students = [
    { name: "Aarya",  marks: 78 },
    { name: "Prabin", marks: 92 },
    { name: "Sita",   marks: 35 }
];

const passing = students.filter(s => s.marks >= 40);
console.log(passing);
// [ { name: "Aarya", marks: 78 }, { name: "Prabin", marks: 92 } ]
```

### `find`, `some`, `every`

```js
const students = [
    { name: "Aarya",  marks: 78 },
    { name: "Prabin", marks: 92 },
    { name: "Sita",   marks: 35 }
];

// find — the FIRST match, or undefined
console.log(students.find(s => s.name === "Aarya")); // { name: "Aarya", marks: 78 }
console.log(students.find(s => s.name === "Ram"));   // undefined

const numbers = [1, 2, 3, 4];
console.log(numbers.some(n => n > 3));  // true  — does ANY item match?
console.log(numbers.every(n => n > 0)); // true  — do ALL items match?
console.log(numbers.every(n => n > 2)); // false
```

Use `find` when you want one item; use `filter` when you want all matches.

### `reduce` — combine everything into one value

`reduce` is the most powerful of these. It takes a function `(accumulator, currentItem)` and a **starting value**.

```js
const numbers = [10, 20, 30, 40];

const total = numbers.reduce((acc, n) => acc + n, 0);
console.log(total); // 100
```

Step by step:

| Step | acc (before) | n  | result |
|------|--------------|----|--------|
| 1    | 0            | 10 | 10     |
| 2    | 10           | 20 | 30     |
| 3    | 30           | 30 | 60     |
| 4    | 60           | 40 | 100    |

`reduce` can do far more than sums — it can build objects, group data, find max/min. Sum is the perfect starting example.

---

## 16.4 Mutating vs non-mutating — pin this table on the wall

| Mutating (changes original) | Non-mutating (returns new) | Use when          |
|-----------------------------|----------------------------|-------------------|
| `arr.push(x)`               | `[...arr, x]` (see 16.8)   | Adding to end     |
| `arr.pop()`                 | `arr.slice(0, -1)`         | Removing last     |
| `arr.unshift(x)`            | `[x, ...arr]`              | Adding to start   |
| `arr.shift()`               | `arr.slice(1)`             | Removing first    |
| `arr.splice(...)`           | `arr.filter(...)` / `arr.map(...)` | Anywhere  |
| `arr.sort()`                | `arr.toSorted()`           | Sorting           |
| `arr.reverse()`             | `arr.toReversed()`         | Reversing         |

```js
const original = [3, 1, 2];
original.sort();              // MUTATING
console.log(original);        // [1, 2, 3]

const original2 = [3, 1, 2];
const sorted2 = original2.toSorted(); // NON-MUTATING
console.log(sorted2);         // [1, 2, 3]
console.log(original2);       // [3, 1, 2] — unchanged
```

> Rule for React: **prefer non-mutating methods**. State must be updated by replacing arrays, not poking at them.

---

## 16.5 Method chaining

Because non-mutating methods **return a new array**, you can call another method on the result. Chaining reads top-to-bottom like a recipe.

```js
const students = [
    { name: "Aarya",  marks: 78 },
    { name: "Prabin", marks: 92 },
    { name: "Sita",   marks: 35 },
    { name: "Ram",    marks: 88 },
    { name: "Geeta",  marks: 41 }
];

const passingNamesUpper = students
    .filter(s => s.marks >= 40)        // keep those who passed
    .map(s => s.name)                  // pull out just the names
    .map(name => name.toUpperCase());  // shout them

console.log(passingNamesUpper);
// ["AARYA", "PRABIN", "RAM", "GEETA"]

const top3 = students
    .toSorted((a, b) => b.marks - a.marks) // sort by marks, highest first
    .slice(0, 3);                          // take the first three

console.log(top3.map(s => s.name)); // ["Prabin", "Ram", "Aarya"]
```

Each step is a simple transformation, and the whole pipeline reads clearly. Try changing `>= 40` to `>= 80` and see what happens.

---

## 16.6 Creating an object

If arrays are **ordered lists**, objects are **labelled boxes**. They group related data: a student, a product, a blog post. An object is a collection of **key/value pairs** in curly braces:

```js
const student = {
    name: "Aarya",
    age: 20,
    course: "BCA",
    isEnrolled: true
};

console.log(student);
// { name: 'Aarya', age: 20, course: 'BCA', isEnrolled: true }
```

The "keys" are the labels (`name`, `age`); the "values" are what you store beside them.

### Dot access vs bracket access

```js
console.log(student.name);       // "Aarya"  — dot notation, used 95% of the time
console.log(student["course"]);  // "BCA"    — bracket notation

const field = "age";
console.log(student[field]);     // 20  — the variable's VALUE is used as the key
```

Use **bracket notation** when the key comes from a variable or has unusual characters.

### Adding, changing and deleting properties

```js
const s = { name: "Aarya", age: 20 };

s.course = "BCA";   // add
s.age = 21;         // change
delete s.course;    // remove

console.log(s);     // { name: 'Aarya', age: 21 }
```

Note: even declared with `const`, we can still change an object's **contents**. `const` locks the variable to one object — it does not freeze the object's properties.

---

## 16.7 Methods and shorthand

A **method** is just a function stored inside an object. Modern syntax lets us drop `: function`.

```js
const counter = {
    count: 0,
    increment() {          // method shorthand
        this.count = this.count + 1;
    },
    reset() {
        this.count = 0;
    }
};

counter.increment();
counter.increment();
console.log(counter.count); // 2
counter.reset();
console.log(counter.count); // 0
```

Inside a method, `this` refers to the object that owns it.

### Property shorthand

If a key and the variable holding its value share the same name, write the key just once:

```js
const name = "Aarya";
const age = 20;

const person = { name, age };  // same as { name: name, age: age }
console.log(person); // { name: 'Aarya', age: 20 }
```

This shorthand is everywhere in modern JS.

---

## 16.8 Destructuring

**Destructuring** pulls values out of an object or array into separate variables in one line.

### Destructuring objects

```js
const student = { name: "Aarya", age: 20, course: "BCA" };

const { name, age, course } = student;
console.log(name, age, course); // "Aarya" 20 "BCA"
```

The variable names **must match the keys** (order does not matter). You can rename and provide defaults:

```js
const settings = { theme: "dark" };

// rename: "take name, call it studentName here"
const { theme, fontSize = 16, language = "en" } = settings;
console.log(theme, fontSize, language); // "dark" 16 "en"
```

Destructuring function parameters is hugely common in React — props are destructured this way every day:

```js
const greet = ({ name, age }) => `Hi ${name}, you are ${age}.`;
console.log(greet({ name: "Aarya", age: 20 })); // "Hi Aarya, you are 20."
```

### Destructuring arrays

Same idea, but with `[ ]`, and the **order matters**.

```js
const colours = ["red", "green", "blue"];

const [first, second] = colours;
console.log(first, second); // "red" "green"

const [, , third] = colours; // skip items with empty commas
console.log(third);          // "blue"
```

You will see this exact pattern constantly in React hooks:

```js
// const [count, setCount] = useState(0);  ← array destructuring!
```

---

## 16.9 Spread (`...`) — unpack things

The spread operator "unpacks" the contents of an array or object.

```js
const a = [1, 2, 3];
const b = [4, 5, 6];

console.log([...a, ...b]); // [1, 2, 3, 4, 5, 6]  — combine
console.log([0, ...a]);    // [0, 1, 2, 3]        — add to start
console.log([...a, 10]);   // [1, 2, 3, 10]       — add to end (non-mutating "push"!)
```

Spread with objects is **the** way to "update" state in React:

```js
const base = { name: "Aarya", age: 20 };

console.log({ ...base });                 // { name: "Aarya", age: 20 } — copy
console.log({ ...base, course: "BCA" });  // add a key
console.log({ ...base, age: 21 });        // override a key (later keys win)

const defaults = { theme: "light", fontSize: 14 };
const userPrefs = { theme: "dark" };
console.log({ ...defaults, ...userPrefs }); // { theme: "dark", fontSize: 14 } — merge
```

---

## 16.10 Rest (`...`) — gather things up

Rest looks identical to spread but does the opposite: it collects what is left into a new array or object.

```js
const [firstNum, ...others] = [10, 20, 30, 40];
console.log(firstNum); // 10
console.log(others);   // [20, 30, 40]

const student = { name: "Aarya", age: 20, city: "Kathmandu" };
const { name, ...details } = student;
console.log(name);    // "Aarya"
console.log(details); // { age: 20, city: "Kathmandu" }
```

> The rule: if `...` is **on the left** of an `=`, it is **rest** (collecting). If it is **on the right**, it is **spread** (unpacking).

---

## 16.11 Value vs reference — the most important slide today

This is the bit that catches every beginner. Read it twice.

Primitives (numbers, strings, booleans) are copied **by value**:

```js
let x = 5;
let y = x;
y = 10;
console.log(x, y); // 5 10  — y got its own copy
```

Objects and arrays are copied **by reference** — the two names point at the **same** thing in memory:

```js
const personA = { name: "Aarya", age: 20 };
const personB = personA;   // NOT a copy — same object
personB.age = 99;

console.log(personA.age); // 99  ← changed too!
console.log(personA === personB); // true
```

### How to actually copy — spread

```js
const personA = { name: "Aarya", age: 20 };
const personB = { ...personA }; // shallow copy
personB.age = 99;

console.log(personA.age); // 20  ✅ safe
console.log(personB.age); // 99

const listA = [1, 2, 3];
const listB = [...listA];
listB.push(4);
console.log(listA); // [1, 2, 3]  ✅
```

### "Shallow" — the catch

Spread copies the **top level** only. Nested objects are still shared.

```js
const userA = {
    name: "Aarya",
    address: { city: "Kathmandu" }
};

const userB = { ...userA };
userB.address.city = "Pokhara"; // nested — both change!

console.log(userA.address.city); // "Pokhara"  ⚠️

// Fix: spread at every level
const userC = {
    ...userA,
    address: { ...userA.address, city: "Pokhara" }
};
console.log(userA.address.city); // "Kathmandu" — safe
console.log(userC.address.city); // "Pokhara"
```

This exact pattern is everywhere in React state updates.

---

## 16.12 A bigger worked example

Combining arrays, objects, `reduce`, `map` and spread:

```js
const users = [
    { id: 1, name: "Aarya",  role: "student" },
    { id: 2, name: "Prabin", role: "tutor" },
    { id: 3, name: "Sita",   role: "student" }
];

// 1. Build a "by id" lookup object with reduce
const byId = users.reduce((acc, user) => {
    acc[user.id] = user;
    return acc;
}, {});
console.log(byId[2]); // { id: 2, name: "Prabin", role: "tutor" }

// 2. Update user 1's role — WITHOUT mutating the original
const updated = users.map(u =>
    u.id === 1 ? { ...u, role: "tutor" } : u
);
console.log(users[0].role);   // "student" — safe
console.log(updated[0].role); // "tutor"

// 3. Add a new user (non-mutating)
const withNew = [...users, { id: 4, name: "Ram", role: "student" }];
console.log(withNew.length); // 4
console.log(users.length);   // 3 — unchanged
```

Every technique above appears again, unchanged, when we manage React state.

---

## Practice Exercises

1. **Marks pipeline** — given the array below, write code that (a) returns just the names, (b) keeps only students scoring 60 or above, (c) calculates the average marks, and (d) returns the top 3 by marks **without mutating** the original.

   ```js
   const students = [
       { name: "Aarya",  marks: 78 },
       { name: "Prabin", marks: 92 },
       { name: "Sita",   marks: 35 },
       { name: "Ram",    marks: 88 },
       { name: "Geeta",  marks: 41 },
       { name: "Hari",   marks: 67 }
   ];
   ```

2. **Mutating or not?** — for each of these, predict whether the original changes, then verify: `arr.push(99)`, `arr.slice(0, 2)`, `arr.splice(1, 1)`, `arr.map(n => n * 2)`, `arr.sort()`, `arr.toSorted()`.

3. **Update without mutating** — write `updateUser(users, id, updates)` (using the `users` array from 16.12) that returns a **new** array where the matching user is updated with the given `updates` object. The original array must be unchanged. (Hint: `map` + spread.)

4. **Shallow copy gotcha** — build a two-level nested object, make a shallow copy with `...`, change a top-level field and a nested field, then print both to see the difference. Finally, fix it with a deep (level-by-level) update.

---

## Key Takeaways
- Arrays are zero-indexed; `arr.at(-1)` is the last item.
- **Mutating** methods change the original (`push`, `pop`, `shift`, `unshift`, `splice`, `sort`); **non-mutating** methods return a new array (`map`, `filter`, `find`, `some`, `every`, `reduce`, `slice`, `toSorted`). Prefer non-mutating — they chain beautifully and are React-friendly.
- Objects hold key/value pairs; read them with dot (`obj.key`) or bracket (`obj[var]`) notation.
- **Destructuring** unpacks into variables (with rename and defaults); **spread (`...`)** unpacks, **rest (`...`)** gathers.
- `{ ...obj, key: value }` and `[...arr, x]` are the React way to "update" — they return brand-new values.
- Objects and arrays are shared **by reference**; spread gives a **shallow** copy, so spread at every level for nested updates.
- `map`, `filter`, `reduce`, destructuring and spread are the skills you will use every single day in React.
- Next class: we leave pure JavaScript behind and start manipulating real web pages — the DOM and events (Class 17).
