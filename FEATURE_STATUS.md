# Feature Status

The honest state of every feature. Update it in the same PR that changes the feature.

Legend:
- ✅ **Done**: implemented, tested, and verified working
- 🟡 **Partial**: implemented but incomplete, or waiting on external credentials or testing (say why)
- 🔄 **In progress**
- ⬜ **Not started**
- ⛔ **Blocked**: say what it is waiting on
- ⏸️ **Deferred**: out of current scope, to be added later

_Last updated: 2026-12-10 (Phase 2 done: editor core on /scratchpad)_

**Current scope:** the app only, in English, French, German and Chinese, with DeepSeek for AI. Payments and the marketing site and SEO are deferred (listed at the bottom).

## Foundation
| Feature | Status | Notes |
|---|---|---|
| Project docs and trackers | ✅ | |
| Next.js app scaffold | ✅ | Next 16.5.1, React 19.3.1, Cache Components |
| Design system and themes | ✅ | Tokens, shadcn/ui (Base UI) components, light/dark/system theme saved per browser |
| Lint, typecheck and test tooling | ✅ | `lint`, `typecheck`, `test`, `test:e2e` all pass locally |
| CI | 🟡 | `.github/workflows/ci.yml` written; first GitHub run not yet checked |

## Internationalisation
| Feature | Status | Notes |
|---|---|---|
| i18n framework (next-intl) and locale detection | ✅ | Cookie, then Accept-Language, then `en`. E2E tested |
| Language switcher and saved user preference | ✅ | Saved to the account from Settings and restored on login (E2E) |
| English (`en`), the source language | ✅ | Covers the current screens only |
| French (`fr`) | 🟡 | Draft translations; need human review |
| German (`de`) | 🟡 | Draft translations; need human review |
| Chinese, Simplified (`zh`) | 🟡 | Draft translations; need human review. Noto Sans SC fallback loaded |
| Translated emails and templates | 🟡 | Auth emails translated. Templates come in Phase 8 |
| Locale-aware number and date formatting | ⬜ | |
| Missing-key CI check | ✅ | `tests/unit/messages.test.ts` |

## Authentication & users
| Feature | Status | Notes |
|---|---|---|
| Email/password registration and login | ✅ | Better Auth. Integration and E2E tested |
| Google login | 🟡 | Wired up and shown only when configured. **Not tested**: needs Google OAuth credentials |
| Email verification | 🟡 | Flow E2E-tested through the file outbox. **Sending via Resend not tested**: needs `RESEND_API_KEY` and a verified domain |
| Password reset | 🟡 | Same as above: flow tested, Resend delivery not tested |
| Roles and RBAC (admin, teacher, student) | ✅ | Self-promotion to admin blocked (tested). `requireBoardAccess` comes with boards |
| Auth rate limiting | ✅ | Per IP, database-backed, E2E tested. Needs a correct proxy setup (docs/DEPLOYMENT.md) |
| Profile and settings | ✅ | Name, language, theme, password |
| Avatar | 🟡 | Google picture stored. Upload needs R2 (Phase 3) |
| Account deletion | 🟡 | Deletes auth data (tested). Must also delete boards and files once those exist (Phase 3) |

## Whiteboard editor
| Feature | Status | Notes |
|---|---|---|
| Element model and serialisation | ✅ | Zod-validated, versioned; round-trips through JSON and Yjs updates (unit tested) |
| Infinite canvas, pan and zoom | ✅ | Wheel, Ctrl/pinch zoom, Space/middle/hand pan, touch pinch |
| Pen (pressure) and highlighter | 🟡 | Works with mouse and touch (E2E). **Real stylus pressure not tested on a device** |
| Eraser (object and stroke) | ✅ | One undo step per gesture |
| Shapes, line, arrow, double arrow | ✅ | Rect, rounded rect, ellipse/circle (Shift), triangle, polygon (3–12 sides), dashed |
| Text (font, size, bold, italic, alignment, colour) | ✅ | Edited in place; empty text is discarded |
| Sticky notes | ✅ | 5 colours, editable, resizable |
| Image upload | ⬜ | Phase 3 (needs R2) |
| Select, multi-select, transform | ✅ | Click, Shift-click, marquee; move, resize, rotate (snaps to 45°) |
| Snap to grid | ✅ | Toggle in the bottom bar; applies to drawing shapes and moving |
| Copy, paste, duplicate, delete | ✅ | System clipboard; pasted data is validated and gets new ids |
| Keyboard shortcuts | ✅ | Tools V H P I E T R L A N K, Ctrl+Z/Y/A/C/X/V/D, Delete, arrows, +/−/0, Shift+1, PageUp/Down |
| Undo/redo | ✅ | Per action; only the local user's changes (ready for collaboration) |
| Multiple pages | ✅ | Add, rename, duplicate, reorder, delete |
| Laser pointer, hand tool | ✅ | Laser is local only until Phase 5 |
| Ruler | ⬜ | Phase 4 |
| Properties panel | ✅ | Selection or current tool; colour, fill, thickness, opacity, fonts, arrows, z-order |
| Board surface in dark mode | ✅ | Stays light in both themes so shared ink colours read the same for everyone |

## Boards
| Feature | Status | Notes |
|---|---|---|
| Create, rename, duplicate, delete, restore | ⬜ | |
| Folders and move | ⬜ | |
| Search, star, recent | ⬜ | |
| Autosave (debounce and retry) | ⬜ | |
| Snapshots and version recovery | ⬜ | |
| Sharing and permissions | ⬜ | |

## Mathematics
| Feature | Status | Notes |
|---|---|---|
| Equation insert and edit (MathLive and KaTeX) | ⬜ | |
| Symbol panel and presets | ⬜ | |
| Geometry tools (JSXGraph) | ⬜ | |
| Graphing (mathjs) | ⬜ | |
| Number line | ⬜ | |
| Fraction visualiser and comparison | ⬜ | |
| Multiplication grid | ⬜ | |
| Long division | ⬜ | |
| Place-value chart | ⬜ | |
| Percentage visualiser | ⬜ | |
| Algebra balance scale | ⬜ | |
| Scientific calculator | ⬜ | |

## Classrooms & collaboration
| Feature | Status | Notes |
|---|---|---|
| Classroom creation and invite links | ⬜ | |
| Teacher and student roles, joining | ⬜ | |
| Live sync (Yjs and Hocuspocus) | ⬜ | Done only once the two-browser e2e test passes |
| Cursors and presence | ⬜ | |
| Teacher controls (lock, permissions, follow) | ⬜ | |
| Reconnection and offline handling | ⬜ | |
| Server-side permission validation | ⬜ | |

## Presentation, export & PDF
| Feature | Status | Notes |
|---|---|---|
| Presentation mode | ⬜ | |
| PNG export | ⬜ | |
| SVG export | ⬜ | |
| PDF export (multi-page) | ⬜ | |
| PDF import and annotation | ⬜ | |

## AI
| Feature | Status | Notes |
|---|---|---|
| Provider abstraction and DeepSeek provider | ⬜ | Needs `DEEPSEEK_API_KEY` |
| Explanations and step-by-step solutions | ⬜ | |
| Worksheet and quiz generation | ⬜ | |
| Lesson summaries and practice questions | ⬜ | |
| Answers in the user's language | ⬜ | |
| mathjs validation of numeric answers | ⬜ | |
| Handwriting to LaTeX | ⬜ | Check whether DeepSeek accepts images; may need a second provider |
| Per-user quota (env-configured) | ⬜ | |

## Dashboard, templates, admin
| Feature | Status | Notes |
|---|---|---|
| Teacher dashboard | ⬜ | |
| Templates (maths and teaching) | ⬜ | |
| Assignments and submissions | ⬜ | |
| Admin metrics | ⬜ | |
| Admin user management | ⬜ | |
| Abuse reports and system health | ⬜ | |

## Platform
| Feature | Status | Notes |
|---|---|---|
| Responsive and mobile editor | ⬜ | |
| Rate limiting | 🟡 | Auth endpoints done. Other APIs when added |
| Structured logging | ✅ | `src/lib/logger.ts` (JSON lines) |
| Secure uploads | ⬜ | |
| Deployment guide | 🟡 | docs/DEPLOYMENT.md covers the app, MongoDB and email so far |

## Needs external credentials or configuration
Fill this in as integrations are built.

| Integration | Env vars | Tested against the real service? |
|---|---|---|
| MongoDB | `MONGODB_URI` | 🟡 Tested against an in-memory replica set (same driver and server). Not yet against Atlas |
| Better Auth | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | ✅ |
| Google OAuth | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | ⬜ |
| Resend | `RESEND_API_KEY`, `EMAIL_FROM` | ⬜ |
| Cloudflare R2 | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | ⬜ |
| DeepSeek | `DEEPSEEK_API_KEY`, `DEEPSEEK_BASE_URL`, `DEEPSEEK_MODEL` | ⬜ |

## ⏸️ Deferred: to be added later
| Feature | Phase | Notes |
|---|---|---|
| Subscription plans (Free, Teacher Pro, Institute) and limits | 7 | Until then, limits come from env vars |
| Stripe checkout and webhooks | 7 | Will need `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Razorpay checkout and webhooks | 7 | Will need `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |
| Upgrade, downgrade, cancel, invoices, failed payments | 7 | |
| `/dashboard/billing`, admin subscriptions and revenue | 7 | |
| Landing page, feature pages, pricing, about, contact, blog, legal | 9 | `/` redirects into the app for now |
| SEO landing pages, metadata, sitemap, robots, JSON-LD | 9 | |
