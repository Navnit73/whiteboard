# Phase Tracker

Each phase ends with an **exit criterion**: a check that has actually passed, not a statement that the code was written. Do not start a phase until the one before it has met its exit criterion, unless the work is independent of it.

Legend: ⬜ not started · 🔄 in progress · ✅ done · ⛔ blocked

| # | Phase | Status | Exit criterion |
|---|---|---|---|
| 0 | Foundation | 🔄 | `lint`, `typecheck`, `test` and `test:e2e` all pass in CI on an empty app |
| 1 | Data, auth & RBAC | ⬜ | A user can register, verify email, log in and reset password. Role checks are covered by integration tests |
| 2 | Editor core | ⬜ | Draw, select, transform and erase elements. Undo/redo works. Elements serialise and deserialise identically, proven by unit tests |
| 3 | Boards & persistence | ⬜ | Board CRUD, folders, autosave with retry, and snapshot restore, proven by an e2e test that reloads the board |
| 4 | Math, geometry, graphing, widgets | ⬜ | Equations, geometry, graphs and widgets can be inserted, edited, saved and reloaded |
| 5 | Classrooms & real-time collaboration | ⬜ | Two authenticated Playwright browser contexts edit the same board, and the server rejects writes that lack permission |
| 6 | Presentation, export & PDF | ⬜ | PNG, SVG and PDF export with equations rendered. A PDF can be imported, annotated and exported |
| 7 | Subscriptions & payments | ⬜ | Razorpay and Stripe test-mode webhooks activate, downgrade and cancel plans idempotently |
| 8 | Templates, dashboard, admin, AI | ⬜ | Admin routes are role-gated server-side. Templates are editable. AI is rate-limited per plan |
| 9 | Marketing site & SEO | ⬜ | All public routes are server-rendered with metadata, sitemap, robots and valid JSON-LD |
| 10 | Responsive, hardening & deploy | ⬜ | Tablet and mobile editor checked in Playwright. Security review done. Deployment guide tried on a fresh environment |

---

## Phase 0 — Foundation
- [x] Project docs (README, CLAUDE.md, trackers, spec)
- [x] Git repository and GitHub remote
- [ ] Scaffold Next.js 16, React 19 and strict TypeScript
- [ ] Tailwind v4, shadcn/ui, design tokens, light and dark themes
- [ ] ESLint and Prettier
- [ ] Vitest, Testing Library and Playwright set up with one passing test each
- [ ] `.env.example` and env validation with Zod
- [ ] Structured logger and rate-limit utility
- [ ] GitHub Actions CI running lint, typecheck, test and e2e
- [ ] Licence check for the core dependencies (table in CLAUDE.md)

## Phase 1 — Data, auth & RBAC
- [ ] MongoDB connection and Mongoose models (User, Account, Session, Board, BoardPage, BoardSnapshot, Folder, Classroom, ClassroomMember, Assignment, Submission, Subscription, Payment, Invoice, FileAsset, AIUsage, ActivityLog) with indexes
- [ ] Auth.js with email/password and Google
- [ ] Email verification and password reset through Resend
- [ ] Roles (admin, teacher, student) and the helpers `requireUser`, `requireRole`, `requireBoardAccess`
- [ ] Profile, avatar, account settings, account deletion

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

## Phase 7 — Subscriptions & payments
- [ ] Plan definitions and limit enforcement on the server
- [ ] Stripe checkout, webhooks, customer portal
- [ ] Razorpay orders and subscriptions, signature verification, webhooks
- [ ] Idempotent webhook processing, payment logs, invoices, failed-payment handling
- [ ] Billing page: upgrade, downgrade, cancel

## Phase 8 — Templates, dashboard, admin, AI
- [ ] Templates (maths and teaching), editable copies
- [ ] Full dashboard: activity, usage, subscription
- [ ] Classrooms page and assignments/submissions
- [ ] Admin: metrics, users, subscriptions, boards, abuse reports, system health
- [ ] AI service abstraction, plan-based quotas, mathjs validation of answers

## Phase 9 — Marketing site & SEO
- [ ] Landing page with a working CTA and interactive preview
- [ ] Feature pages, pricing, about, contact, blog, privacy, terms
- [ ] Eight SEO landing pages with real, distinct content
- [ ] Metadata, canonical URLs, Open Graph and Twitter tags, sitemap, robots, JSON-LD

## Phase 10 — Responsive, hardening & deploy
- [ ] Dedicated mobile and tablet editor interaction model
- [ ] Security review (authz, XSS, CSRF, uploads, rate limits)
- [ ] Data deletion workflow
- [ ] Production deployment guide (app, collab server, MongoDB, R2, webhooks)
