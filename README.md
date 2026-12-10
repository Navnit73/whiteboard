# Whiteboard

> An online teaching whiteboard and interactive mathematics platform for teachers, tutors and students.
> Draw, write equations, build geometry and graphs, and teach live with real-time collaboration.

**Status:** 🚧 Pre-alpha. Phases 0–1 are built: foundation, four languages, and accounts (sign-up, email verification, login, password reset, roles, settings). The whiteboard editor is next. See [FEATURE_STATUS.md](FEATURE_STATUS.md) for the real state of each feature and [docs/PHASES.md](docs/PHASES.md) for the roadmap.

`Whiteboard` is a working name. The final product name is still to be chosen.

---

## Features (planned)

| Area | What it does |
|---|---|
| **Whiteboard editor** | Infinite canvas, pen and highlighter with pressure support, shapes, text, sticky notes, images, select/resize/rotate, undo/redo, multiple pages, autosave |
| **Math engine** | Editable equations (MathLive input, KaTeX rendering), categorised symbol panel, presets for school maths |
| **Geometry** | Coordinate plane, points, lines, segments, rays, angles, circles, polygons, perpendicular and parallel lines, ruler, compass, protractor, live measurements |
| **Graphing** | Plot `y = f(x)` with several functions, zoom/pan, coordinate inspection. Expressions are parsed safely with mathjs, never `eval` |
| **Math widgets** | Number line, fraction visualiser, multiplication grid, long division, place-value chart, percentage visualiser, balance scale, calculator |
| **Classrooms** | Invite links, teacher/student roles, live sync, cursors, presence, follow-teacher viewport, board locking |
| **Presentation mode** | Fullscreen teaching view with laser pointer and page navigation |
| **Import / export** | PNG, SVG and PDF export, multi-page export, PDF import with annotation |
| **AI assistant** | Powered by DeepSeek: step-by-step explanations, worksheets, quizzes, lesson summaries, in the user's language. Answers are checked with mathjs where possible |
| **Multilingual** | English, French, German and Chinese (Simplified). Language follows the user's preference |
| **Admin** | Users, boards, abuse reports, system health |

**Coming later:** subscriptions and payments (Razorpay and Stripe), plus the public marketing site and SEO pages.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript (strict) |
| UI | Tailwind CSS v4, shadcn/ui, Lucide React, React Hook Form, Zod |
| Canvas | react-konva / Konva, perfect-freehand |
| Math | MathLive, KaTeX, JSXGraph, mathjs |
| Realtime | Yjs, Hocuspocus (WebSocket), Awareness protocol |
| Data | MongoDB, Mongoose |
| Auth | Better Auth (email/password, Google, roles, rate limiting) |
| Storage | Cloudflare R2 |
| i18n | next-intl (en, fr, de, zh) |
| AI | DeepSeek (behind a provider interface) |
| Email | Resend |
| PDF | PDF.js (import), server-side export |
| Testing | Vitest, React Testing Library, Playwright |

Versions and licences are checked before each dependency is added. See [CLAUDE.md](CLAUDE.md#dependencies--licensing).

## Getting started

### Prerequisites

- Node.js 24 (24.15 or newer recommended, needed later for component tests)
- npm 10 or newer
- MongoDB: nothing to install for local work (`npm run db` starts one). Use Atlas in production
- Optional for full functionality: Cloudflare R2 bucket, Resend, Google OAuth, DeepSeek API key

### Local setup

```bash
git clone https://github.com/Navnit73/whiteboard.git
cd whiteboard
npm install
cp .env.example .env.local      # then set BETTER_AUTH_SECRET (openssl rand -base64 32)
npx playwright install chromium # once, for e2e tests

npm run db                      # terminal 1: local MongoDB replica set on :27017
npm run dev                     # terminal 2: http://localhost:3000
```

### Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |
| `npm test` | Unit and integration tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright, runs against a production build) |

| `npm run db` | Local MongoDB (single-node replica set, data in `.data/mongo`) |

**Emails in development:** without `RESEND_API_KEY`, verification and reset emails are saved as JSON files in `.data/outbox/`. Open the newest one and copy the link to verify your account.

**Making yourself admin:** see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#database).

### Languages

The UI text lives in `messages/{en,fr,de,zh}.json`. Add each new key to all four files: `npm test` fails if any file is missing one. The language comes from the `NEXT_LOCALE` cookie set by the switcher, then the browser language, then English. URLs have no locale prefix.

## Project documentation

| Document | Purpose |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Conventions and rules for contributors and AI agents |
| [docs/SPEC.md](docs/SPEC.md) | Full product specification |
| [docs/PHASES.md](docs/PHASES.md) | Delivery phases and exit criteria |
| [FEATURE_STATUS.md](FEATURE_STATUS.md) | Feature-by-feature status |
| [docs/TDD.md](docs/TDD.md) | Test-driven development workflow |
| [docs/TEST_TRACKER.md](docs/TEST_TRACKER.md) | Test suites and their status |
| [docs/BUGS.md](docs/BUGS.md) | Bug tracker |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Production deployment, env vars and the proxy requirement |

## Contributing

1. Read [CLAUDE.md](CLAUDE.md) and [docs/TDD.md](docs/TDD.md).
2. Pick the next open item for the current phase in [docs/PHASES.md](docs/PHASES.md).
3. Write a failing test, make it pass, then refactor.
4. Run `npm run lint && npm run typecheck && npm test` before you open a PR.
5. Update [FEATURE_STATUS.md](FEATURE_STATUS.md) and [docs/TEST_TRACKER.md](docs/TEST_TRACKER.md) in the same PR.

## License

Proprietary. All rights reserved. (Update this section if the licence changes.)
