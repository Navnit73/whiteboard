# Phase Tracker

Each phase ends with an **exit criterion**: a check that has actually passed, not a statement that the code was written. Do not start a phase until the one before it has met its exit criterion, unless the work is independent of it.

Legend: ⬜ not started · 🔄 in progress · ✅ done · ⛔ blocked · ⏸️ deferred (out of current scope, to be added later)

**Current scope: the app only.** Payments (Phase 7) and the marketing site and SEO (Phase 9) are deferred. Their phase numbers are kept so references stay stable.

| # | Phase | Status | Exit criterion |
|---|---|---|---|
| 0 | Foundation | 🔄 | `lint`, `typecheck`, `test` and `test:e2e` all pass in CI on an empty app. A test page renders in all 4 locales |
| 1 | Data, auth & RBAC | ⬜ | A user can register, verify email, log in and reset password. Role checks are covered by integration tests |
| 2 | Editor core | ⬜ | Draw, select, transform and erase elements. Undo/redo works. Elements serialise and deserialise identically, proven by unit tests |
| 3 | Boards & persistence | ⬜ | Board CRUD, folders, autosave with retry, and snapshot restore, proven by an e2e test that reloads the board |
| 4 | Math, geometry, graphing, widgets | ⬜ | Equations, geometry, graphs and widgets can be inserted, edited, saved and reloaded |
| 5 | Classrooms & real-time collaboration | ⬜ | Two authenticated Playwright browser contexts edit the same board, and the server rejects writes that lack permission |
| 6 | Presentation, export & PDF | ⬜ | PNG, SVG and PDF export with equations rendered. A PDF can be imported, annotated and exported |
| 7 | Subscriptions & payments | ⏸️ | Deferred. Razorpay and Stripe test-mode webhooks activate, downgrade and cancel plans idempotently |
| 8 | Templates, dashboard, admin, AI (DeepSeek) | ⬜ | Admin routes are role-gated server-side. Templates are editable. DeepSeek calls run server-side with a per-user quota |
| 9 | Marketing site & SEO | ⏸️ | Deferred. All public routes are server-rendered with metadata, sitemap, robots and valid JSON-LD |
| 10 | Responsive, i18n completeness, hardening & deploy | ⬜ | Tablet and mobile editor checked in Playwright. No missing translation keys in en/fr/de/zh. Security review done. Deployment guide tried on a fresh environment |

---

## Phase 0 — Foundation
- [x] Project docs (README, CLAUDE.md, trackers, spec)
- [x] Git repository and GitHub remote
- [x] Scaffold Next.js 16.5, React 19.3 and strict TypeScript (Cache Components on)
- [x] Tailwind v4 design tokens (shadcn naming), light and dark themes via `prefers-color-scheme`
- [x] ESLint (Next config). Prettier skipped: not needed yet
- [x] Vitest and Playwright, each with passing tests
- [x] i18n with next-intl 4.17: `en`, `fr`, `de`, `zh`, root layout in `app/[locale]`, locale read through `next/root-params`, `localePrefix: "never"`, language switcher, Noto Sans SC fallback
- [x] Missing-key test (U-15), confirmed to fail when a key is removed
- [ ] GitHub Actions CI: workflow written; the first run on GitHub still needs checking
- [x] Licence check for installed packages (all MIT or Apache-2.0)

Moved to the phase where they are first used, to avoid unused code and packages:
- shadcn/ui init, Testing Library and jsdom: Phase 1, with the first form component
- `.env.example`, Zod env validation, logger, rate limit: Phase 1, with the first env var and route
- Manual theme toggle: Phase 1 settings page

## Phase 1 — Data, auth & RBAC
- [ ] shadcn/ui init, Zod, `.env.example` with env validation, structured logger, rate limit
- [ ] Vitest component setup (needs Node 24.15+ for jsdom 31, or pin an older jsdom)
- [ ] MongoDB connection and Mongoose models (User, Account, Session, Board, BoardPage, BoardSnapshot, Folder, Classroom, ClassroomMember, Assignment, Submission, FileAsset, AIUsage, ActivityLog) with indexes. Subscription, Payment and Invoice wait for Phase 7
- [ ] Auth.js with email/password and Google
- [ ] Email verification and password reset through Resend
- [ ] Roles (admin, teacher, student) and the helpers `requireUser`, `requireRole`, `requireBoardAccess`
- [ ] Profile, avatar, account settings (including preferred language), account deletion
- [ ] Translated auth emails (en/fr/de/zh)
- [ ] `/` redirects to `/dashboard` when signed in and to `/login` otherwise (there is no marketing site yet)

## Phase 2 — Editor core
- [ ] Element model, Zod schemas, versioned serialisation
- [ ] Yjs document store and a separate UI store
- [ ] Infinite canvas with pan and zoom (mouse, touch, pinch)
- [ ] Tools: select, hand, pen (pressure), highlighter, eraser (object and stroke), text, shapes, line, arrow, sticky note, image, laser
- [ ] Selection, multi-select, transform (move, resize, rotate), snap to grid
- [ ] Copy, paste, duplicate, delete, keyboard shortcuts
- [ ] Undo/redo
- [ ] Multiple pages and a page panel
- [ ] Properties panel

## Phase 3 — Boards & persistence
- [ ] Board CRUD, rename, duplicate, soft delete and restore
- [ ] Folders, move, search, star, recent boards
- [ ] Autosave with debounce, retry and a save-status indicator
- [ ] Snapshots and version restore
- [ ] Sharing and permissions
- [ ] Image upload to R2 with type and size validation and signed URLs
- [ ] Dashboard: boards list, empty states, loading skeletons

## Phase 4 — Math, geometry, graphing, widgets
- [ ] Equation element (MathLive editor, KaTeX render), editable after insert
- [ ] Symbol panel and school-maths presets
- [ ] Geometry (JSXGraph): constructions, measurements, ruler, compass, protractor
- [ ] Graphing panel (mathjs): multiple functions, zoom, inspection, export
- [ ] Number-line tool
- [ ] Widgets: fraction visualiser and comparison, multiplication grid, long division, place value, percentage, balance scale, calculator

## Phase 5 — Classrooms & real-time collaboration
- [ ] Hocuspocus server with token authentication and per-document permission checks
- [ ] Classrooms, invite links, joining, roles
- [ ] Presence, cursors, participant list
- [ ] Teacher controls: lock board, student draw permission, follow viewport
- [ ] Reconnection, offline state, conflict handling
- [ ] Two-browser e2e test

## Phase 6 — Presentation, export & PDF
- [ ] Presentation mode
- [ ] PNG, SVG and PDF export, single and multi-page, with equations
- [ ] PDF import (PDF.js), page navigation, annotation, annotated export

## Phase 7 — Subscriptions & payments ⏸️ Deferred
Until this phase starts, every user gets the same features. Limits such as the AI quota and storage are set with env vars, not plans. Do not create the Subscription, Payment or Invoice models yet.

- [ ] Plan definitions and limit enforcement on the server
- [ ] Stripe checkout, webhooks, customer portal
- [ ] Razorpay orders and subscriptions, signature verification, webhooks
- [ ] Idempotent webhook processing, payment logs, invoices, failed-payment handling
- [ ] Billing page: upgrade, downgrade, cancel

## Phase 8 — Templates, dashboard, admin, AI
- [ ] Templates (maths and teaching), editable copies, template titles and text translated
- [ ] Full dashboard: activity, usage
- [ ] Classrooms page and assignments/submissions
- [ ] Admin: metrics, users, boards, abuse reports, system health
- [ ] AI provider interface with a DeepSeek implementation (server-side, `DEEPSEEK_API_KEY`)
- [ ] AI features: explanations, step-by-step solutions, worksheets, quizzes, lesson summaries, practice questions, all answered in the user's language
- [ ] Numeric answers checked with mathjs before they are shown
- [ ] Per-user AI quota (env-configured) and an AIUsage log
- [ ] Handwriting to LaTeX: check whether DeepSeek's API accepts images. If it doesn't, use a second provider through the same interface, or defer

## Phase 9 — Marketing site & SEO ⏸️ Deferred
- [ ] Landing page with a working CTA and interactive preview
- [ ] Feature pages, pricing, about, contact, blog, privacy, terms
- [ ] Eight SEO landing pages with real, distinct content
- [ ] Metadata, canonical URLs, Open Graph and Twitter tags, sitemap, robots, JSON-LD

## Phase 10 — Responsive, i18n completeness, hardening & deploy
- [ ] Dedicated mobile and tablet editor interaction model
- [ ] Translation review for fr/de/zh by a native speaker or professional translator, and layout check for longer German strings and CJK text
- [ ] Locale-aware number and date formatting (Intl) in the UI and maths widgets
- [ ] Security review (authz, XSS, CSRF, uploads, rate limits)
- [ ] Data deletion workflow
- [ ] Production deployment guide (app, collab server, MongoDB, R2, webhooks)
