# Class 1: How the Web Really Works

> **Time budget**: 1 hour (≈ 45 min teach + 15 min practice)
> **Prerequisites**: The React course (Classes 1–32). You have fetched data from DummyJSON, so you have already used somebody else's backend — today you find out what was on the other end.

## What You Will Learn

- What a **backend** is, and the jobs a front end simply cannot do.
- How a **request** and a **response** are built, and what is inside each.
- The HTTP **methods** — GET, POST, PUT, PATCH, DELETE — and when to use each.
- What **status codes** mean, and why 401 and 403 are not the same thing.
- What makes an API **RESTful**, and how we will design ours.
- Why **JSON** is the language both sides agree to speak.

---

## 1.1 You have been using a backend all along

In Class 29 of the React course you wrote this:

```ts
const res = await api.get("/products?limit=12");
```

Twelve products appeared. You never asked where they came from.

They came from a **backend**: a program running on a computer somewhere in the world, which keeps the products in a database, waits for requests, and sends back JSON. DummyJSON wrote that program. From today, you write your own.

> **The restaurant analogy.** The **front end** is the dining room — the menu, the tables, the lighting. It is everything the customer sees and touches. The **backend** is the kitchen — where the ingredients are stored, where the cooking happens, and where nobody is allowed to wander in. The **waiter** carries orders one way and plates the other. Customers never see the kitchen, and that is the point: if they could walk in and help themselves, there would be no restaurant left by Tuesday.

### Why the front end cannot do this alone

| Job | Why the browser cannot be trusted with it |
| --- | --- |
| Store data permanently | Close the tab and React state is gone. `localStorage` only exists on that one laptop. |
| Keep data safe | Anything in the browser can be read and edited by the user. Press F12 and look. |
| Share data between people | Your browser cannot see my browser. Something in the middle must hold it. |
| Check passwords | If the browser decided whether a password was right, you could edit the code and say "yes". |
| Hide secrets | Every API key you put in front-end code is public. There is no "hidden" in a browser. |

That last row is worth sitting with. **There is nothing private in a browser.** A user can read every line of your JavaScript, change any value, and send any request they like. The server is the only place where you can enforce a rule and be sure it is enforced.

This is the single most important idea in the whole course, and we will come back to it again and again.

---

## 1.2 Client and server

Two programs, talking.

```
┌──────────────┐                              ┌──────────────┐
│              │  ──── request ───────────▶   │              │
│    CLIENT    │  "GET me the todos please"   │    SERVER    │
│  (React app) │                              │ (your Express│
│              │  ◀─── response ───────────   │     API)     │
└──────────────┘  "200 OK, here they are"     └──────┬───────┘
                                                     │
                                                     ▼
                                              ┌──────────────┐
                                              │   DATABASE   │
                                              │   (MongoDB)  │
                                              └──────────────┘
```

Three rules that never change:

1. **The client always speaks first.** A server never telephones you out of the blue; it waits.
2. **One request gets exactly one response.** Not two, not none.
3. **The server forgets you immediately.** The next request arrives as if you had never been there.

Rule 3 is called being **stateless**, and it creates the main puzzle of Class 11: if the server forgets me the instant it answers, how does it know I am still logged in on my next request?

---

## 1.3 Inside a request

A request is just text, in a shape both sides agreed on. Here is a real one:

```http
POST /api/todos HTTP/1.1
Host: localhost:4000
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

{
  "title": "Buy milk",
  "priority": "high"
}
```

Four parts:

| Part | In the example | What it is for |
| --- | --- | --- |
| **Method** | `POST` | The verb. What do you want to *do*? |
| **Path** | `/api/todos` | The noun. Which thing? |
| **Headers** | `Content-Type`, `Authorization` | Information *about* the request: what format the body is in, who is asking. |
| **Body** | the JSON | The data you are sending. GET and DELETE normally have none. |

And the response that comes back:

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "data": {
    "_id": "6b02f9d0f74b6293c76b94c3",
    "title": "Buy milk",
    "priority": "high",
    "completed": false
  }
}
```

| Part | In the example | What it is for |
| --- | --- | --- |
| **Status code** | `201 Created` | Did it work? A number, so a program can check it instantly. |
| **Headers** | `Content-Type` | Information about the response. |
| **Body** | the JSON | What you asked for. |

> **Note the `_id`.** You did not send one. MongoDB generated it. Note also that you did not send `completed: false` — the server filled that in. The server decides what a todo looks like, not the client.

---

## 1.4 The methods

Five verbs do almost everything. The convention is so strong that an experienced developer reading `DELETE /api/todos/123` knows exactly what it does without being told.

| Method | Means | Our use | Changes data? | Safe to repeat? |
| --- | --- | --- | --- | --- |
| `GET` | Fetch something | List todos, read one todo | No | Yes |
| `POST` | Create something new | Register, log in, create a todo | Yes | **No** |
| `PUT` | Replace something | Update a todo | Yes | Yes |
| `PATCH` | Change part of something | Update your name only | Yes | Yes |
| `DELETE` | Remove something | Delete a todo | Yes | Yes |

"Safe to repeat" matters more than it looks. Send the same `DELETE /api/todos/123` five times and the result is identical: that todo is gone. Send the same `POST /api/todos` five times and you now have five identical todos. That is exactly why a shopping site warns you not to press Pay twice.

### PUT or PATCH?

- **PUT** — "here is the whole thing, replace what you have."
- **PATCH** — "here is one bit, change only that."

We use `PATCH /api/auth/profile` because you might only want to change your phone number, and `PUT /api/todos/:id` because a todo is small enough to send whole.

> **Honest note:** plenty of real APIs use `PUT` where `PATCH` would be more correct, and nobody dies. Be consistent within your own API and you will be fine.

---

## 1.5 Status codes

Every response carries a three-digit number. The first digit tells you the family.

| Family | Meaning | You will see |
| --- | --- | --- |
| **2xx** | It worked | 200, 201, 204 |
| **3xx** | Look somewhere else | 301, 304 |
| **4xx** | **You** got it wrong | 400, 401, 403, 404 |
| **5xx** | **The server** got it wrong | 500 |

The 4xx/5xx split is the one to remember: **4xx is the client's fault, 5xx is your fault.** When you see a 500 in your own API, you have a bug.

The eight codes this course uses:

| Code | Name | When our API sends it |
| --- | --- | --- |
| `200` | OK | Normal success |
| `201` | Created | A register or create worked |
| `204` | No Content | A delete worked. Deliberately empty body. |
| `400` | Bad Request | Your data was wrong — missing title, invalid email, bad id |
| `401` | Unauthorised | **I do not know who you are.** No token, or a bad one. |
| `403` | Forbidden | **I know exactly who you are, and this is not yours.** |
| `404` | Not Found | No such route, or no such todo |
| `500` | Internal Server Error | The server broke. Go and read the terminal. |

> **401 versus 403 is a favourite viva question.** The answer in one line: *401 means you have not identified yourself; 403 means you have, and you still cannot have it.* A locked front door is 401. Being shown in and then stopped at the office marked "Staff Only" is 403.

We will use 403 heavily from Class 17, when todos start belonging to people.

---

## 1.6 REST — an agreement, not a technology

**REST** is not software you install. It is a set of conventions for naming things, so that any developer can guess how your API works.

The core idea: **the path names a thing (a noun), the method says what to do to it (a verb).**

| Instead of | Write |
| --- | --- |
| `/getAllTodos` | `GET /todos` |
| `/createNewTodo` | `POST /todos` |
| `/updateTodoById/123` | `PUT /todos/123` |
| `/deleteTodo?id=123` | `DELETE /todos/123` |

The verb is already in the method, so repeating it in the path is noise.

Three more conventions worth following:

- **Plural nouns.** `/todos`, not `/todo`.
- **The id goes in the path.** `/todos/123`, because it identifies *which* thing.
- **Options go in the query string.** `/todos?completed=true&page=2`, because they shape the result rather than identify it.

---

## 1.7 JSON, the shared language

Your server is TypeScript. A mobile app talking to it might be Swift. A script might be Python. They cannot pass each other JavaScript objects — they need a format everybody can read and write. That is **JSON**: plain text, in a strict shape.

```json
{
  "title": "Buy milk",
  "priority": "high",
  "completed": false,
  "tags": ["shopping", "urgent"],
  "due": null
}
```

The rules that catch people out:

- **Keys must be in double quotes.** `{"title": "x"}`, never `{title: "x"}`.
- **Strings use double quotes only.** `'high'` is invalid JSON.
- **No trailing comma** after the last item.
- **No comments.** None. Not even one.
- Allowed value types: string, number, boolean, `null`, array, object. No dates, no functions.

That last point explains something you will see from Class 16: dates travel as strings, like `"2026-11-22T14:18:27.992Z"`, and whoever receives them turns them back into dates.

Converting, in both directions:

```ts
// Object  →  JSON text  (for sending)
const text: string = JSON.stringify({ title: "Buy milk" });
// '{"title":"Buy milk"}'

// JSON text  →  Object  (for reading)
const obj = JSON.parse('{"title":"Buy milk"}');
// { title: 'Buy milk' }
```

Express does both for you — but only once you tell it to, which is a line of code in Class 5 that beginners forget roughly once each.

---

## 1.8 The API we are going to build

Here is the whole thing, decided now so that every class has a destination. Thirteen endpoints.

| Method | Path | Needs login? | What it does |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | Is the server alive? |
| `POST` | `/api/auth/register` | No | Create an account |
| `POST` | `/api/auth/login` | No | Get a token |
| `GET` | `/api/auth/me` | Yes | Who am I? |
| `PATCH` | `/api/auth/profile` | Yes | Change name or phone |
| `POST` | `/api/auth/change-password` | Yes | Change password |
| `POST` | `/api/auth/forgot-password` | No | Email a reset code |
| `POST` | `/api/auth/reset-password` | No | Use the code |
| `GET` | `/api/todos` | Yes | My todos |
| `POST` | `/api/todos` | Yes | Create a todo |
| `GET` | `/api/todos/:id` | Yes | One of my todos |
| `PUT` | `/api/todos/:id` | Yes | Update my todo |
| `DELETE` | `/api/todos/:id` | Yes | Delete my todo |

Read the "my" in those last five rows carefully. Not *the* todos — *my* todos. Making that true, and proving it, is Class 17.

Two shapes, used everywhere, so a client never has to guess:

```json
// Anything that worked
{ "data": { } }

// Anything that failed
{ "message": "Validation failed", "errors": [{ "field": "title", "message": "Title is required" }] }
```

> **Consistency is a feature.** An API where one endpoint returns `{error: "..."}` and another returns `{message: "..."}` forces the front-end developer to write a special case for each. That developer is you, in Class 20.

---

## 1.9 See it for yourself

Enough theory. Open your browser, press **F12**, and click the **Network** tab. Then visit:

```
https://dummyjson.com/products?limit=3
```

Click the row that appears. You are looking at a real request and a real response.

**Behaviour:** the **Headers** panel shows `Request Method: GET`, `Status Code: 200 OK`, and a `content-type: application/json` header. The **Response** (or **Preview**) panel shows the JSON body — an object with a `products` array of three items, plus `total`, `skip` and `limit`.

Now change the URL to `https://dummyjson.com/prooducts` and reload.

**Behaviour:** the status is now `404`, and the body is a small JSON object with a message rather than the products. The server understood the request perfectly — there is simply nothing at that path. That is a 4xx: your fault, not theirs.

Try a few others and watch the status change. You are now reading an API the way its developer does.

---

## Practice Exercises

1. **Name that request (10 minutes)** — Open the Network tab on any site you use and find five requests. For each, write down the method, the path, the status code, and whether it had a request body. Which ones were `GET`? Were any of them not 200?

2. **Design an API** — On paper, design the endpoints for a simple **library** system with books and members. Members can borrow and return books. Use REST conventions: plural nouns, ids in the path, options in the query string. You should end up with roughly eight endpoints. Beside each, write the status code you would send when it succeeds.

3. **Fix the JSON** — This is invalid in four separate ways. Write out the corrected version and list the four faults.
   ```
   {
     title: 'Finish homework',
     priority: "high",      // most important
     completed: false,
     tags: ["school", "maths",]
   }
   ```

4. **Status code drill** — Which code would you send for each? Explain the ones you find hard in a single sentence.
   - Somebody asks for `/api/todos/999`, and no such todo exists.
   - Somebody creates a todo successfully.
   - Somebody sends a todo with no title.
   - Somebody asks for their todos with no token at all.
   - Somebody with a perfectly valid token tries to delete **your** todo.
   - Your database connection drops halfway through a request.

---

## Key Takeaways

- The **backend** stores data, enforces rules and keeps secrets. The front end cannot do any of those jobs, because the user controls the browser completely.
- A **request** is a method, a path, headers and sometimes a body. A **response** is a status code, headers and a body.
- `GET` reads, `POST` creates, `PUT`/`PATCH` update, `DELETE` removes. Only `POST` is unsafe to repeat.
- **4xx means the client got it wrong; 5xx means the server did.** A 500 in your own API is a bug you must fix.
- **401 = I do not know you. 403 = I know you, and no.** Learn this sentence now; you will be asked.
- **REST**: the path is a noun, the method is the verb. Plural names, id in the path, options in the query string.
- **JSON** is text with strict rules: double-quoted keys, no trailing commas, no comments.
- Next class: **Class 2 — Node.js & npm for the Backend**: what JavaScript looks like when there is no browser around it.
