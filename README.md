# MedWorld

A merged monorepo combining the previously-separate `MedBack` (API) and `MedFront`
(React client) repositories into a single project, with `backend/` and `frontend/`
as subfolders.

This merge also fixes a number of bugs found in both codebases — see
[`BUGFIXES.md`](./BUGFIXES.md) for the full list. **Please read the "Action
required" section below before deploying** — two real credentials were
committed to the original public `MedBack` repo and need to be rotated.

## Project structure

```
medworld/
├── backend/     # Express + MongoDB API (was MedBack)
├── frontend/    # React app (was MedFront)
├── BUGFIXES.md  # Full list of bugs found and fixed during the merge
└── package.json # Convenience scripts to run both apps together
```

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env   # then fill in your own values (see below)
npm install
npm run dev             # nodemon, auto-restarts on changes
# or: npm start          # plain node
```

Required environment variables (`backend/.env`):

| Variable     | Purpose                                          |
|--------------|---------------------------------------------------|
| `PORT`       | Port the API listens on (default 5632)            |
| `secretKey`  | JWT signing secret — use a long random string      |
| `MONGO_URI`  | MongoDB connection string                          |
| `EMAIL_USER` | Gmail address used to send OTP/feedback emails     |
| `EMAIL_PASS` | Gmail **App Password** (not your normal password)  |

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

The frontend reads the API location from `REACT_APP_API_URL` (see
`frontend/.env`, defaults to `http://localhost:5632`). This used to be
hardcoded as `http://localhost:5632` in ~20 separate files — it's now
centralized in `frontend/src/api.js` so you only need to change it in one
place (e.g. when deploying).

### 3. Run both at once (optional)

From the repo root:

```bash
npm run install:all
npm run dev
```

## ⚠️ Action required before you deploy or push this publicly

The original public `MedBack` repository had two real secrets committed to
git history:

1. **A Gmail App Password** (in `feedback.controller.js` and
   `login.controller.js`), used to send OTP/feedback emails.
2. **The JWT secret** (`secretKey="medworld"` in a committed `.env` file).

I moved both into environment variables here, but **moving them doesn't
un-expose values that were already public**. Please:

- Revoke the old Gmail App Password (Google Account → Security → App
  Passwords) and generate a new one for `EMAIL_PASS`.
- Pick a new, long, random value for `secretKey` (this invalidates existing
  login sessions, which is expected/fine).
- If you want the old values fully scrubbed from git history (not just
  absent from new commits), that requires rewriting history (e.g.
  `git filter-repo` or BFG Repo-Cleaner) on the original `MedBack` repo, or
  simply not reusing that repo going forward.

## Git history

This repo preserves the **full original commit history** of both `MedBack`
(now under `backend/`) and `MedFront` (now under `frontend/`), merged in via
`git subtree`. You can see the original commits with:

```bash
git log --oneline -- backend/
git log --oneline -- frontend/
```

One consequence of preserving history: the old `MedBack` commit that
originally added a committed `.env` file (with the now-rotated JWT secret)
is still present in history, even though `backend/.env` itself is no longer
tracked going forward. This is exactly why the secret needs to be treated as
compromised regardless of any code fix — see "Action required" above.

