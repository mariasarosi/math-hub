<img src="docs/logo.svg" alt="Math Hub logo: a geometric letter M with a ball resting in it" width="96">

# Math Hub

[![CI](https://github.com/mariasarosi/math-hub/actions/workflows/ci.yml/badge.svg)](https://github.com/mariasarosi/math-hub/actions/workflows/ci.yml)

An online tutoring platform for students preparing for the Romanian national math exams (Evaluarea Națională and Bacalaureat). The teacher publishes lessons, gives timed tests and holds live video classes. Students see what comes next and how much is left. The interface is in Romanian.

![A short tour: landing page, lesson, timed test, progress and grading](docs/tour.webp)

## Try it in the browser

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/mariasarosi/math-hub?quickstart=1)

Nothing to install, only a free GitHub account. Press the button, then **Create codespace**. After a few minutes the app opens in a new tab (if the browser blocks it, press **Open in Browser**). You get your own private copy, with starter lessons and tests:

1. Create an account. The first one is the **teacher**.
2. Open the same address in a private window, sign in to GitHub there and create a **student** account.
3. As the teacher, give the student a test, then grade it.

## Features

- **Lessons**: Markdown with LaTeX formulas and a live preview, organised by exam and chapter, with PDF and image attachments. Only the teacher can edit.
- **Timed tests**: the server enforces the deadline, answers save automatically, and the test hands itself in when time runs out.
- **Grading**: multiple-choice questions are graded automatically. The teacher grades written answers and leaves comments.
- **Progress**: completed lessons, what is left in each chapter, and test grades.
- **Live classes**: video, audio and screen sharing inside the app, with no external links.
- **Study assistant**: searches the lessons and PDF pages, shows how the topic is applied and links to the exact place. With an API key, an AI model also writes an explanation based only on those passages.

| Timed test | Lesson |
| --- | --- |
| ![A test with a countdown](docs/screenshots/test.png) | ![A lesson with formulas](docs/screenshots/lesson.png) |
| **Teacher home** | **Student home** |
| ![Papers to grade and student progress](docs/screenshots/teacher-home.png) | ![The next lesson and the tests to take](docs/screenshots/student-home.png) |
| **Student progress** | **Study assistant** |
| ![Progress and grades of a student](docs/screenshots/student-progress.png) | ![An answer with a link to the lesson](docs/screenshots/assistant.png) |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer. There is nothing else to set up: the app creates a local database with starter lessons and tests.

```bash
git clone https://github.com/mariasarosi/math-hub.git
cd math-hub
npm install
npm run dev
```

Open http://localhost:3000 and create an account. **The first account is the teacher.** Every account after it is a student. To see both sides, or to try a live class, keep the teacher in a normal window and sign up as a student in a private window.

## Tech stack

| Part | Technology |
| --- | --- |
| App | Next.js 16 (App Router, Server Actions), React 19, TypeScript |
| Design | Tailwind CSS 4, KaTeX, SVG and canvas figures drawn from their equations |
| Data | PostgreSQL with Drizzle ORM; PGlite (embedded Postgres) for local use |
| Live video | WebRTC, directly between browsers |
| Assistant | BM25 search, Anthropic API (optional) |
| Quality | Vitest, ESLint, GitHub Actions |

## How it works

```
src/
  app/          pages (one folder per URL) and API routes
  components/   what appears on the pages
  server/       database reads; server/actions/ holds every change
  db/           tables, connection, starter lessons and tests
  lib/          login, grading, search and other small functions
drizzle/        database migrations, applied at startup
tests/          unit tests for grading and search
```

- **Access control is on the server.** Every page and action checks the user's role, not just the menu. Only the first account becomes a teacher, and every later sign-up creates a student.
- **Passwords** are hashed with scrypt. The database stores only a hash of each session token.
- **The test clock belongs to the server.** Changing the computer's clock or closing the page does not give extra time.
- **Live classes** use a mesh: each browser connects to all the others, and the server only passes the connection messages.
- **The assistant** gets the question and the passages found, never the student's name.

## Configuration

All variables are optional. Copy `.env.example` to `.env.local` to set them.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string, for example from Supabase or Neon |
| `ANTHROPIC_API_KEY`, `AI_MODEL` | Both turn on written explanations in the assistant. Calls are billed by the API provider |
| `TURN_URL`, `TURN_USERNAME`, `TURN_CREDENTIAL` | Relay server for live classes on restrictive networks |

For a real deployment, set `DATABASE_URL` and create the teacher account as soon as the site is online, before sharing the link. You can also do it from the terminal, which works for a second teacher too:

```bash
npm run create-teacher -- "Full Name" email@example.com
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app for development |
| `npm run build`, `npm start` | Builds and starts the production version |
| `npm test`, `npm run lint`, `npm run typecheck` | Checks the code |
| `npm run db:generate` | Creates a migration after a change in `src/db/schema.ts` |
| `npm run db:reset` | Deletes the local database and starts again with the starter lessons and no accounts |

## Known limits

- The live class mesh suits small groups. A large class would need a media server (SFU).
- Without a TURN server, some school or company networks can block the video.
- There is no password reset by email yet.

## Pentru întreținere

Ghidul în română, cu ce fișier schimbi pentru fiecare lucru, este în [docs/GHID.md](docs/GHID.md).
