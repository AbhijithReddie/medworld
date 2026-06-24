# Bug fixes made during the merge

This is a full list of what was changed, organized by area. Anything not
listed here was left as-is.

## Critical (the app was broken)

- **Login never worked.** `login.controller.js` signed JWTs with
  `process.env.secretkey` (lowercase `k`), but the `.env` file and both auth
  middlewares all use `secretKey` (capital `K`). Since env vars are
  case-sensitive, this was always `undefined`, which makes `jwt.sign` throw —
  every login attempt failed and fell into the generic `"ERROR!!!"` catch
  branch. Fixed to use the correct, consistently-cased variable everywhere.
- **Even a successful login produced a useless token.** The same line did
  `jwt.sign(user.toString(), ...)`. Calling `.toString()` on a Mongoose
  document doesn't serialize its fields — it produces the literal string
  `"[object Object]"`. Any code that later decoded the token would not get
  the user's id/email/role back. Fixed to sign a proper payload object
  (`{ id, email, username, role }`) with an expiry.
- **`signup.controller.js`** hardcoded the JWT secret as the literal string
  `'medworld'` instead of reading it from the environment. Fixed to use the
  same `secretKey` env var as the rest of the app.
- **Adding a product always reported failure**, even though it had actually
  saved. `productSave` called `await productModel.save()` — but
  `productModel` is the Mongoose *model*, not the document `prod` that
  `.create()` returned. Models don't have `.save()`, so this always threw,
  which the catch block silently swallowed into a 200-status "error" message.
  Removed the bad call (`.create()` already persists the document).
- **Editing a profile silently reverted most of the form.** `addProfileData`
  called `findOneAndUpdate(...)` without `{ new: true }`, which returns the
  *pre-update* document by default. The code then mutated that stale
  document's `specificCondition` field and called `.save()` on it — which
  pushed the old (pre-edit) values for every other field straight back over
  the update that had just been applied. Added `{ new: true }` so the
  returned/saved document reflects the actual update.
- **Saving any profile with checkbox conditions crashed.** The frontend and
  the Mongoose model both use the field name `specificConditions` (plural),
  but the controller destructured and used `specificCondition` (singular)
  everywhere. The mismatch meant the value read from the request was always
  `undefined`, and `undefined.length` / `undefined.push(...)` threw. Renamed
  the controller to use `specificConditions` consistently.
- **A new user's first visit to the cart page errored out.** `showCart` did
  `cartModel.findOne(...)` and immediately accessed `.items` on the result —
  but a user who has never added anything has no cart document yet, so this
  was `null.items`. Added a check that returns an empty array instead.
- **Admin-protected and user-protected routes had no protection at all.**
  `cart.route.js` and `admin.route.js` already imported `authenticateUser` /
  `authenticateAdmin`, but never attached them to any route — so any caller,
  logged in or not, admin or not, could hit cart, checkout, and product
  management endpoints directly. The frontend was already sending
  `Authorization` headers to most of these (suggesting this was accidental,
  not intentional), so the middleware is now actually applied. `profile`
  routes had no auth at all on either side; both the route and the two
  frontend calls in `UserProfile.jsx` now send/require a token. Two admin
  screens (`AdminOrders.jsx`, `Feedbacks.jsx`) weren't sending a token at
  all — fixed to send one now that the server enforces it.
- **The admin-role check could hang forever.** `admin.middleware.js` logged
  `'Error admin'` and did nothing else when a non-admin role hit an
  admin-only route — no response, no `next()`. The request would just sit
  open until the client timed out. Now returns a proper `403`.
- **The same middleware could crash the process.** It called
  `JSON.parse(data)` on the already-decoded JWT payload. Once the payload is
  a real object (see the token-signing fix above), `JSON.parse` on an object
  throws a `SyntaxError` *outside* the surrounding `try/catch` (inside an
  async callback), which is not safely caught. Removed the redundant parse —
  `jwt.verify`'s callback already hands back a parsed object.
- **Two `axios.post(...)` calls passed their `headers` as the request body
  instead of the request config**, in `ManageExistingStock.jsx` (deleting a
  product) and `ProdPrescription.jsx` (loading product/prescription data).
  `axios.post(url, data, config)` takes three arguments; both call sites only
  passed two, so `{ headers: {...} }` was sent as JSON body data and no
  `Authorization` header was ever actually sent. Now that delete is
  auth-protected server-side, this would have broken admin product removal.
  Fixed the argument order in both places.
- **The Products page could crash entirely** if any product had no
  `category` set: `product.category.toLowerCase()` threw on `undefined`.
  Guarded with a fallback to an empty string.
- **`package.json`'s `start` script pointed at a file that doesn't exist**
  (`nodemon app.js` — the real entry point is `index.js`). Fixed, and added a
  separate `dev` script for nodemon.

## Security

- **A live Gmail App Password and account email were hardcoded directly in
  source** in three places (`feedback.controller.js` ×2, `login.controller.js`),
  in a *public* repository. Moved to `EMAIL_USER` / `EMAIL_PASS` environment
  variables. **This password must be revoked/rotated** — see the README.
- **The actual `.env` file (containing the JWT secret) was committed to the
  public `MedBack` repo**, despite being listed in `.gitignore` (it must have
  been committed before the ignore rule was added). It's excluded going
  forward and a sanitized `.env.example` is provided instead, but **the old
  secret value should be treated as compromised** — see the README.
- See "Critical" above for the missing-middleware auth gaps, which are also
  security issues, not just functional ones.

## Smaller correctness fixes

- `cart.controller.js`: an unset/invalid `quantity` became `NaN` (because
  `Number(undefined) == 0` is `false`, so the existing fallback never
  triggered) and would have propagated `NaN` into cart totals. Now defaults
  cleanly to `1`.
- `cart.controller.js`: `incrementItem` / `decrementItem` crashed with a
  `TypeError` if called for a user with no cart yet at all (rather than no
  matching item). Added a guard. Also fixed a `messsage` → `message` typo in
  both success responses.
- `cart.controller.js` / `deleteCartItem`: fixed a `messsage`→`message`-style
  typo (`"not fount"` → `"not found"`) and a missing `return`.
- `order.controller.js`: `placeOrder` destructured the looked-up product
  (`sprod`) *before* checking whether it was found, so a missing product
  threw on the destructure instead of returning the intended 404. Reordered.
- `cart.model.js` and `user.model.js` required each other
  (`cart.model.js → user.model.js → cart.model.js`), and neither file
  actually used the model it imported from the other. This is a real
  circular dependency that Node warns about and that can produce a partially
  -initialized module depending on require order. Removed both unused
  imports.
- `product.model.js`: fixed a `"Availble"` → `"Available"` spelling typo in
  the default value (confirmed nothing compares against the literal
  misspelled string).
- `index.js`: `mongoose.connect(...)` had no `.catch`, so a failed DB
  connection would fail silently with no log output. Added error handling
  and made the connection string configurable via `MONGO_URI`.
- `checkUser.controller.js`: fixed a few typos in user-facing validation
  text ("8 charcters atleast" → "at least 8 characters", "1 spcial
  character" → "1 special character").
- `UserProfile.jsx`: the page header showed `{profileData.username}`, but
  the profile data returned by the API never contains a `username` field
  (it's not part of the profile schema) — this always rendered blank. Now
  reads the username from local storage, consistent with the rest of the app.
- `UserProfile.jsx`: the "Allergies" checkbox was missing `onChange` and
  `disabled` props that every other checkbox in the same form has — clicking
  it did nothing, and it stayed clickable even outside edit mode. Fixed to
  match the others.
- `frontend/src`: the backend URL `http://localhost:5632` was hardcoded
  separately in ~20 files. Centralized into a single `frontend/src/api.js`
  axios instance configured via `REACT_APP_API_URL`, so the API location now
  only needs to change in one place.

## Not changed (flagged for awareness, not auto-fixed)

- The original `MedBack`/`MedFront` git histories were not preserved in this
  merge (see README).
- `bcrypt` (native) is a dependency; if your environment can't compile
  native Node modules, you may want to switch to the already-present
  `bcryptjs` (pure JS, same hash format, drop-in compatible) — not changed
  here since it works fine in normal dev/deploy environments.
