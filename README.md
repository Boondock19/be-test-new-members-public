# Technical test — REST API (Express + Mongoose)

A simple blog API with three resources: **users**, **posts** and **comments**.
The `users` module is the **reference** implementation; the `posts` and
`comments` modules follow the exact same pattern.

---

## Getting started

Requirements: Node 18+ (tested on Node 22). You need network access the first
time (the in-memory database downloads a binary and caches it).

```bash
npm install
npm start        # starts the API at http://localhost:3000/api
```

On startup the console prints a few example users with their `id`. That `id`
works as an **authentication token** (see below).

`requests.http` contains ready-to-use example requests.

---

## How it's organized

**Layered** architecture. Each request flows like this:

```
route  ->  [auth?]  ->  validation  ->  controller  ->  service  ->  repository  ->  model (Mongo)
```

- **model** (`*.model.js`): Mongoose schema. Data shape only.
- **repository** (`*.repository.js`): the single point that talks to the database.
- **service** (`*.service.js`): business logic and rules. Signals errors by
  throwing (see **Errors** below).
- **controller** (`*.controller.js`): translates HTTP ↔ service. No business logic.
- **validation** (`*.validation.js`): zod input schemas.
- **routes** (`*.routes.js`): wires the layers and mounts the endpoints.

### Authentication (simplified)

To avoid spending time on JWT, the "token" is the user's `id` directly:

```
Authorization: Bearer <userId>
```

The `authenticate` middleware resolves that user into `req.user`. Use it on the
routes that need identity.

### Errors

The target is for every error to come out with the same shape:

```json
{ "error": { "message": "User not found" } }
```

Right now there is **no error handling in place**. The reference `users` module
just throws plain errors tagged with a numeric `statusCode` (and optional
`details`), and nothing consumes them yet:

```js
const err = new Error('User not found');
err.statusCode = 404;
throw err;
```

> **⚠️ Evaluated condition.** Error handling is part of the assignment and
>  We expect you to (1) introduce a reusable error
> abstraction (e.g. an `ApiError` class with helpers such as
> `ApiError.notFound(...)`, `ApiError.conflict(...)`, `ApiError.forbidden(...)`),
> (2) add a central error-handling middleware that maps thrown errors to the
> response shape above, and (3) refactor the inline `new Error(...) + statusCode`
> usages to use it — without ever building error responses by hand in
> controllers or routes. Apply the same approach consistently across the `posts`
> and `comments` modules you implement.

---

## Data model / Schemas

All collections carry `createdAt` / `updatedAt` (the `timestamps` option),
expose `id` instead of `_id` in JSON responses, and omit `__v`
(`versionKey: false`). `posts` and `comments` use **soft delete**: they are
never physically removed; they are flagged with `isDeleted = true` and
`deletedAt`, and every read filters on `isDeleted: false`.

See [`DATA_MODEL.md`](./DATA_MODEL.md) for the full DBML diagram and relationships.

### User

| Field   | Type   | Rules                              |
|---------|--------|------------------------------------|
| `name`  | String | required, 2–80 chars, trim         |
| `email` | String | required, unique, lowercase, trim  |

### Post

| Field       | Type               | Rules                                       |
|-------------|--------------------|---------------------------------------------|
| `title`     | String             | required, 2–160 chars, trim                 |
| `body`      | String             | required, 1–10000 chars, trim               |
| `author`    | ObjectId → `users` | required, indexed (comes from the token)    |
| `isDeleted` | Boolean            | default `false`, indexed                    |
| `deletedAt` | Date               | default `null`                              |

### Comment

| Field       | Type               | Rules                                       |
|-------------|--------------------|---------------------------------------------|
| `body`      | String             | required, 1–2000 chars, trim                |
| `author`    | ObjectId → `users` | required, indexed                           |
| `post`      | ObjectId → `posts` | required, indexed (logical cascade on delete) |
| `isDeleted` | Boolean            | default `false`, indexed                    |
| `deletedAt` | Date               | default `null`                              |

Relationships:

- `users 1 — N posts` (`posts.author → users._id`)
- `users 1 — N comments` (`comments.author → users._id`)
- `posts 1 — N comments` (`comments.post → posts._id`)

---

## What it does

The `posts` and `comments` modules replicate the structure of `users/` (model,
repository, service, controller, validation, routes).

### Features

1. **Post CRUD.** Create, get, list, update and delete posts. Creating a post
   requires authentication; the `author` is the authenticated user (not sent in
   the body).

2. **Comment CRUD.** Create and list a post's comments; delete a comment.
   Comments, get comments by post.

3. **Referential integrity.**
   - Commenting on a post that doesn't exist.
   - The post author comes from the token, so a non-existent author is not
     possible.
   - Deleting a post logically cascades to its comments (soft delete).

4. **Authorization (ownership).** This is business logic:
   - A post can only be **edited/deleted by its author**.
   - A comment can be **deleted by its author _or_ by the author of the post**.
   - The correct status for "you're not the owner".

5. **Listing with pagination, filter and sort.**
   `GET /posts?author=<id>&page=1&limit=10&sort=-createdAt`, with sensible
   defaults.

6. **`commentCount` in the post listing.** `GET /posts` returns, for each post,
   how many comments it has.

### Extra operations (beyond CRUD)

On top of the standard CRUD, the API exposes a couple of additional read
endpoints:

- `GET /posts` — returns each post enriched with its `commentCount`.
- `GET /posts/top-commented` — returns the most-commented posts.