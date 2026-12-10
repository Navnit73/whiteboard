# Whiteboard

> An online teaching whiteboard and interactive mathematics platform for teachers, tutors and students.
> Draw, write equations, build geometry and graphs, and teach live with real-time collaboration.

**Status:** 🚧 Pre-alpha. Planning is done and no application code exists yet. See [FEATURE_STATUS.md](FEATURE_STATUS.md) for the real state of each feature and [docs/PHASES.md](docs/PHASES.md) for the roadmap.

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
| Auth | Auth.js (email/password, Google) |
| Storage | Cloudflare R2 |
| i18n | next-intl (en, fr, de, zh) |
| AI | DeepSeek (behind a provider interface) |
| Email | Resend |
| PDF | PDF.js (import), server-side export |
| Testing | Vitest, React Testing Library, Playwright |

Versions and licences are checked before each dependency is added. See [CLAUDE.md](CLAUDE.md#dependencies--licensing).

## Getting started

> The app has not been scaffolded yet, so these steps will be checked once Phase 0 lands.

### Prerequisites

- Node.js 20.9 or newer (developed on Node 24)
- npm 10 or newer
- MongoDB 7 or newer (local, Docker, or Atlas)
- Optional for full functionality: Cloudflare R2 bucket, Resend, Google OAuth, DeepSeek API key

### Local setup

```bash
git clone https://github.com/Navnit73/whiteboard.git
cd whiteboard
npm install
cp .env.example .env.local      # then fill in values
npm run dev                     # Next.js app on http://localhost:3000
npm run collab                  # Hocuspocus server on ws://localhost:1234
```

### Scripts (planned)

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run collab` | Start the collaboration WebSocket server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit and integration tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) |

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

## Contributing

1. Read [CLAUDE.md](CLAUDE.md) and [docs/TDD.md](docs/TDD.md).
2. Pick the next open item for the current phase in [docs/PHASES.md](docs/PHASES.md).
3. Write a failing test, make it pass, then refactor.
4. Run `npm run lint && npm run typecheck && npm test` before you open a PR.
5. Update [FEATURE_STATUS.md](FEATURE_STATUS.md) and [docs/TEST_TRACKER.md](docs/TEST_TRACKER.md) in the same PR.

## License

Proprietary. All rights reserved. (Update this section if the licence changes.)
