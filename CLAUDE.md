# CLAUDE.md

Guidance for Claude Code and other contributors working in this repository.

## What this is

A commercial SaaS: an online teaching whiteboard with maths tools, live classrooms and subscriptions. The full spec is in [docs/SPEC.md](docs/SPEC.md). The goal is a product people can deploy and pay for, not a UI demo.

## Source of truth

| Question | File |
|---|---|
| What should be built? | [docs/SPEC.md](docs/SPEC.md) |
| What order do we build it in? | [docs/PHASES.md](docs/PHASES.md) |
| What is done right now? | [FEATURE_STATUS.md](FEATURE_STATUS.md) |
| What tests exist or are missing? | [docs/TEST_TRACKER.md](docs/TEST_TRACKER.md) |
| How do we write tests? | [docs/TDD.md](docs/TDD.md) |
| What is broken? | [docs/BUGS.md](docs/BUGS.md) |

**At the start of every session:** read `FEATURE_STATUS.md` and `docs/PHASES.md`, then continue from the first unfinished item in the current phase.

**At the end of every task:** update `FEATURE_STATUS.md`, `docs/TEST_TRACKER.md`, and `docs/BUGS.md` if you found or fixed a bug.

## Non-negotiable rules

1. **No fake functionality.** No placeholder buttons, no hardcoded auth or payment success, and no mock data in production code paths. If a feature is not built, hide it or mark it disabled and track it in `FEATURE_STATUS.md`.
2. **Do not claim it works until it has been tested.** An external integration (Stripe, Razorpay, R2, Resend, Google OAuth, Hocuspocus) is ✅ only after it has been exercised against the real service or its official test mode. Otherwise it is 🟡 with the reason.
3. **Collaboration is done** only when two separate authenticated browser sessions can edit the same board, and a Playwright test proves it.
4. **Never trust the client.** Every board, classroom, collaboration, admin and billing action is authorised on the server.
5. **Never use `eval`, `new Function`, or `dangerouslySetInnerHTML` on user input.** Parse maths with mathjs. Render LaTeX with KaTeX, which has `trust: false` by default.
6. **Payments are activated only by verified webhooks.** Check signatures, and make handlers idempotent by storing processed event IDs.
7. **Tests come first** for logic (see [docs/TDD.md](docs/TDD.md)).
8. **Strict TypeScript.** No `any` unless a comment says why. Validate input at boundaries with Zod.
9. Run `npm run lint && npm run typecheck && npm test` before calling anything done.

## Architecture (target)

```
src/
  app/                    # Next.js App Router
    (marketing)/          # public pages and SEO landing pages (server-rendered)
    (auth)/               # login, register, forgot/reset password
    (app)/dashboard/      # authenticated app
    board/[boardId]/      # editor
    classroom/[classroomId]/
    admin/                # role-gated server-side
    api/                  # route handlers: webhooks, uploads, auth
  components/ui/          # shadcn/ui primitives
  components/             # shared app components
  editor/                 # whiteboard engine (framework-light, unit-testable)
    model/                # element types, Zod schemas, (de)serialisation, versioning
    store/                # document state (Yjs-backed) separate from UI state
    tools/                # one module per tool: pointer handlers only
    renderers/            # one Konva renderer per element type
    history/              # undo/redo (Y.UndoManager)
    math/ geometry/ graph/ widgets/
  server/
    db/models/            # Mongoose models
    auth/                 # Auth.js config, RBAC helpers
    services/             # boards, classrooms, billing, ai, storage, email
    payments/             # razorpay, stripe, webhook handlers
  lib/                    # small shared utilities (rate limit, logger, env)
collab-server/            # Hocuspocus server with auth and persistence hooks
tests/e2e/                # Playwright
```

Key decisions:
- **Element model:** each canvas object is its own typed record (`{ id, type, pageId, x, y, rotation, zIndex, props, version }`) and is never a bitmap. The schema is versioned so old boards can be migrated.
- **Document state lives in Yjs** (one `Y.Doc` per board, one `Y.Map` per page). UI state such as the current tool, selection and viewport lives in a separate React store (Zustand or `useSyncExternalStore`).
- **Persistence:** Hocuspocus stores Yjs updates and snapshots in MongoDB. `Board` keeps metadata, `BoardPage` keeps page data, and `BoardSnapshot` keeps point-in-time recovery copies. Large binaries such as images and PDFs go to R2 behind signed URLs.
- **Tools and renderers are independent modules** registered in one map, so adding a tool never changes the canvas component.

## Conventions

- Server Components by default. Add `"use client"` only for interactive parts.
- Mutations go through server actions or route handlers that call `requireUser()`, `requireRole()`, `requireBoardAccess()` and parse input with Zod.
- Components stay under about 200 lines. Split them when they grow.
- Design: flat, white and light grey surfaces, charcoal text, indigo accent, 8–12px radius, subtle borders. No gradients and no glassmorphism. Support light and dark themes through CSS variables.
- Logging: structured JSON logger. Never log secrets, tokens or full payment payloads.
- Secrets live only in env vars. Keep `.env.example` in sync.

## Commands

> Fill these in once Phase 0 scaffolds the app.

```bash
npm run dev          # app
npm run collab       # collaboration server
npm run lint
npm run typecheck
npm test             # vitest
npm run test:e2e     # playwright
```

## Dependencies & licensing

Before adding a dependency, check its current version, its peer dependencies (React 19 and Next 16), and its licence. Prefer MIT or Apache-2.0. Record each check here.

| Package | Expected licence | Verified? |
|---|---|---|
| konva / react-konva | MIT | ⬜ |
| perfect-freehand | MIT | ⬜ |
| mathlive | MIT | ⬜ |
| katex | MIT | ⬜ |
| jsxgraph | LGPL-3.0 / MIT dual | ⬜ (confirm MIT option applies) |
| mathjs | Apache-2.0 | ⬜ |
| yjs / @hocuspocus/* | MIT | ⬜ |
| pdfjs-dist | Apache-2.0 | ⬜ |
| next-auth (Auth.js) | ISC | ⬜ |
| mongoose | MIT | ⬜ |
