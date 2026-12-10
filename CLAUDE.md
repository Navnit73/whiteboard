# CLAUDE.md

Guidance for Claude Code and other contributors working in this repository.

## What this is

A commercial SaaS: an online teaching whiteboard with maths tools and live classrooms. The full spec is in [docs/SPEC.md](docs/SPEC.md). The goal is a product people can deploy and pay for, not a UI demo.

**Current scope (see the scope decisions in SPEC.md):**
- **App only.** No marketing pages and no SEO yet; `/` redirects into the app. Payments are deferred, so do not build billing, plans or the Subscription, Payment and Invoice models.
- **Multilingual from day one:** `en` (default), `fr`, `de`, `zh`. **No hardcoded user-facing strings.** Every string goes through next-intl message files in `messages/{locale}.json`. Add the key to all four files in the same change, even if the translation is only a draft.
- **AI provider: DeepSeek**, called only from the server behind the `AIProvider` interface in `src/server/ai/`.
- **Auth: Better Auth** (not Auth.js). Config is in `src/server/auth/auth.ts`; it owns the `user`, `account`, `session`, `verification` and `rateLimit` collections. Use `requireUser()` and `requireRole()` from `src/server/auth/session.ts` in server code, and `authClient` (`src/lib/auth-client.ts`) in client components.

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
2. **Do not claim it works until it has been tested.** An external integration (R2, Resend, Google OAuth, Hocuspocus, DeepSeek) is ✅ only after it has been exercised against the real service or its official test mode. Otherwise it is 🟡 with the reason.
3. **Collaboration is done** only when two separate authenticated browser sessions can edit the same board, and a Playwright test proves it.
4. **Never trust the client.** Every board, classroom, collaboration, admin and billing action is authorised on the server.
5. **Never use `eval`, `new Function`, or `dangerouslySetInnerHTML` on user input.** Parse maths with mathjs. Render LaTeX with KaTeX, which has `trust: false` by default.
6. **When payments are built (deferred):** plans are activated only by verified webhooks. Check signatures, and make handlers idempotent by storing processed event IDs.
7. **Tests come first** for logic (see [docs/TDD.md](docs/TDD.md)).
8. **Strict TypeScript.** No `any` unless a comment says why. Validate input at boundaries with Zod.
9. Run `npm run lint && npm run typecheck && npm test` before calling anything done.

## Architecture (target)

```
src/
  app/                    # Next.js App Router
    page.tsx              # redirects to /dashboard or /login (no marketing site yet)
    (auth)/               # login, register, forgot/reset password
    (app)/dashboard/      # authenticated app
    board/[boardId]/      # editor
    classroom/[classroomId]/
    admin/                # role-gated server-side
    api/                  # route handlers: uploads, auth
  i18n/                   # next-intl config: locales, request config, locale resolution
messages/                 # en.json, fr.json, de.json, zh.json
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
    services/             # boards, classrooms, storage, email
    ai/                   # AIProvider interface, deepseek.ts, prompts, quota
  lib/                    # small shared utilities (rate limit, logger, env)
collab-server/            # Hocuspocus server with auth and persistence hooks
tests/e2e/                # Playwright
```

Key decisions:
- **Element model:** each canvas object is its own typed record (`{ id, type, pageId, x, y, rotation, zIndex, props, version }`) and is never a bitmap. The schema is versioned so old boards can be migrated.
- **Document state lives in Yjs** (one `Y.Doc` per board, one `Y.Map` per page). UI state such as the current tool, selection and viewport lives in a separate React store (Zustand or `useSyncExternalStore`).
- **Persistence:** Hocuspocus stores Yjs updates and snapshots in MongoDB. `Board` keeps metadata, `BoardPage` keeps page data, and `BoardSnapshot` keeps point-in-time recovery copies. Large binaries such as images and PDFs go to R2 behind signed URLs.
- **Tools and renderers are independent modules** registered in one map, so adding a tool never changes the canvas component.

## Editor (`src/editor/`)

- `model/`: Zod schemas for every element type and the versioned `BoardSnapshot`. **Bump `SCHEMA_VERSION` and add a migration in `snapshot.ts` whenever the stored format changes.** Never trust board data: imports, clipboard and remote data are parsed with these schemas.
- `store/board-doc.ts`: `BoardDoc` owns the Y.Doc (`pageOrder` array plus `pages` map; each element is its own Y.Map). All writes go through it (validated). `getElements()` returns cached arrays and objects, so renderers can rely on reference equality. Use `board.batch()` to make several writes one undo step.
- `store/ui-store.ts`: UI-only state (tool, selection, viewport, gesture previews). It is never saved.
- `tools/`: one object per tool with `onDown/onMove/onUp(ctx, pointer)` in world coordinates. Gestures render transient state and write to the board **once** on release (one undo step). `style.ts` maps the generic style keys used by the panel to each element type's fields.
- `components/`: `Canvas` routes pointer, wheel, pinch and pan; `renderers/` draw one element type each; `Editor` composes everything and takes the `BoardDoc` as a prop (the page decides where it comes from).
- `actions.ts`: commands shared by shortcuts, toolbars and panels.
- Tests: geometry, model, store and style are unit-tested; tools and canvas through `tests/e2e/editor.spec.ts` using `window.__whiteboard`, which exists only in builds with `NEXT_PUBLIC_E2E=1`.

## Conventions

- Server Components by default. Add `"use client"` only for interactive parts.
- Mutations go through server actions or route handlers that call `requireUser()`, `requireRole()`, `requireBoardAccess()` and parse input with Zod.
- Components stay under about 200 lines. Split them when they grow.
- Design: flat, white and light grey surfaces, charcoal text, indigo accent, 8–12px radius, subtle borders. No gradients and no glassmorphism. Support light and dark themes through CSS variables.
- i18n: in Server Components use `getTranslations`; in client components use `useTranslations`. Format numbers and dates with next-intl or `Intl`, never by hand. Zod error messages are translated too. Leave room for German strings that run about 30% longer.
- AI: prompts tell DeepSeek to answer in the user's locale. Numeric results are checked with mathjs before they are shown. Every call is logged in AIUsage and counted against the per-user quota.
- Logging: structured JSON logger. Never log secrets, tokens or full payment payloads.
- Secrets live only in env vars. Keep `.env.example` in sync.

## Next.js 16 specifics (read before writing code)

@AGENTS.md: this Next.js version differs from older training data. Check `node_modules/next/dist/docs/` before using an API.
- **Cache Components is on.** Runtime APIs (`cookies()`, `headers()`, uncached fetches and DB reads) must sit inside `<Suspense>`, or use `"use cache"` plus `cacheLife`. Never call them in the root layout.
- `middleware.ts` is now **`src/proxy.ts`**. It currently runs the next-intl proxy; add auth checks there as optimistic checks only.
- The root layout is `src/app/[locale]/layout.tsx`. Read the locale with `locale()` from `next/root-params`, not from `headers()`.
- `LayoutProps` and `PageProps` are global, route-aware types generated by `next typegen` (run by `npm run typecheck`).

## Commands

```bash
npm run dev          # app on :3000
npm run build
npm run lint
npm run typecheck    # next typegen && tsc --noEmit
npm run db           # local MongoDB replica set on :27017 (data kept in .data/mongo)
npm test             # vitest: unit, plus integration against an in-memory replica set
npm run test:e2e     # playwright: in-memory DB, production build, served on :3100
# npm run collab     # Hocuspocus server (Phase 5)
```

Run one test: `npx vitest run tests/unit/messages.test.ts`, `npx vitest run --project integration`, or `npx playwright test -g "switching to fr"`.

Testing notes:
- Emails go to `.data/*outbox/` as JSON when `RESEND_API_KEY` is unset; tests read links from there.
- E2E runs the real (production) rate limiter. Each test gets its own IP via `x-forwarded-for` (fixture in `tests/e2e/helpers.ts`), so import `test` and `expect` from `./helpers`, not from `@playwright/test`.
- In E2E, scope `getByRole("alert")` to `getByRole("main")`: Next.js adds its own route-announcer alert.

## Dependencies & licensing

**Keep dependencies to a minimum.** Add a package only in the change that first uses it, and pick the latest stable release. Before adding one, check its current version, its peer dependencies (React 19 and Next 16), and its licence. Prefer MIT or Apache-2.0. Record each check here.

| Package | Expected licence | Verified? |
|---|---|---|
| mathlive | MIT | ⬜ |
| katex | MIT | ⬜ |
| jsxgraph | LGPL-3.0 / MIT dual | ⬜ (confirm MIT option applies) |
| mathjs | Apache-2.0 | ⬜ |
| @hocuspocus/* | MIT | ⬜ |
| pdfjs-dist | Apache-2.0 | ⬜ |
| next-intl / use-intl | MIT | ✅ 4.17.1 |
| better-auth | MIT | ✅ 1.7.30 (telemetry off by default) |
| mongodb | Apache-2.0 | ✅ 7.10.0 |
| zod | MIT | ✅ 4.6.7 |
| @base-ui/react, class-variance-authority, cn, lucide-react, tw-animate-css (via shadcn) | MIT / Apache-2.0 / ISC | ✅ |
| mongodb-memory-server (dev only) | MIT | ✅ 12.0.0 |
| konva / react-konva | MIT | ✅ 10.14.0 / 19.3.2 |
| perfect-freehand | MIT | ✅ 1.2.3 |
| yjs | MIT | ✅ 13.6.33 |
| next, react, react-dom | MIT | ✅ 16.5.1 / 19.3.1 |
| tailwindcss, @tailwindcss/turbopack | MIT | ✅ 4.3.3 |
| vitest | MIT | ✅ 5.1.2 |
| @playwright/test | Apache-2.0 | ✅ 1.65.2 |
| openai (SDK, pointed at the DeepSeek base URL), or plain `fetch` | Apache-2.0 | ⬜ |
