# Feature Status

The honest state of every feature. Update it in the same PR that changes the feature.

Legend:
- ✅ **Done**: implemented, tested, and verified working
- 🟡 **Partial**: implemented but incomplete, or waiting on external credentials or testing (say why)
- 🔄 **In progress**
- ⬜ **Not started**
- ⛔ **Blocked**: say what it is waiting on

_Last updated: 2026-12-10 (Phase 0: docs only, no application code yet)_

## Foundation
| Feature | Status | Notes |
|---|---|---|
| Project docs and trackers | ✅ | |
| Next.js app scaffold | ⬜ | |
| Design system and themes | ⬜ | |
| Lint, typecheck and test tooling | ⬜ | |
| CI | ⬜ | |

## Authentication & users
| Feature | Status | Notes |
|---|---|---|
| Email/password registration and login | ⬜ | |
| Google login | ⬜ | Needs Google OAuth credentials |
| Email verification | ⬜ | Needs Resend key |
| Password reset | ⬜ | Needs Resend key |
| Roles and RBAC (admin, teacher, student) | ⬜ | |
| Profile, avatar, settings | ⬜ | |
| Account deletion | ⬜ | |

## Whiteboard editor
| Feature | Status | Notes |
|---|---|---|
| Element model and serialisation | ⬜ | |
| Infinite canvas, pan and zoom | ⬜ | |
| Pen (pressure) and highlighter | ⬜ | |
| Eraser (object and stroke) | ⬜ | |
| Shapes, line, arrow, double arrow | ⬜ | |
| Text (font, size, bold, italic, alignment, colour) | ⬜ | |
| Sticky notes | ⬜ | |
| Image upload | ⬜ | Needs R2 |
| Select, multi-select, transform | ⬜ | |
| Snap to grid | ⬜ | |
| Copy, paste, duplicate, delete | ⬜ | |
| Keyboard shortcuts | ⬜ | |
| Undo/redo | ⬜ | |
| Multiple pages | ⬜ | |
| Laser pointer, ruler, hand tool | ⬜ | |
| Properties panel | ⬜ | |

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
| Provider abstraction | ⬜ | |
| Explanations and step-by-step solutions | ⬜ | Needs an AI API key |
| Worksheet and quiz generation | ⬜ | |
| Handwriting to LaTeX | ⬜ | |
| Plan-based quotas | ⬜ | |

## Payments & subscriptions
| Feature | Status | Notes |
|---|---|---|
| Plan definitions and limit enforcement | ⬜ | |
| Stripe checkout and webhooks | ⬜ | Needs Stripe test keys |
| Razorpay checkout and webhooks | ⬜ | Needs Razorpay test keys |
| Idempotent webhook processing | ⬜ | |
| Upgrade, downgrade, cancel | ⬜ | |
| Failed payments and invoices | ⬜ | |

## Dashboard, templates, admin
| Feature | Status | Notes |
|---|---|---|
| Teacher dashboard | ⬜ | |
| Templates (maths and teaching) | ⬜ | |
| Assignments and submissions | ⬜ | |
| Admin metrics | ⬜ | |
| Admin user and subscription management | ⬜ | |
| Abuse reports and system health | ⬜ | |

## Marketing & SEO
| Feature | Status | Notes |
|---|---|---|
| Landing page | ⬜ | |
| Feature pages, pricing, about, contact, legal | ⬜ | |
| Blog | ⬜ | |
| SEO landing pages (8) | ⬜ | |
| Metadata, sitemap, robots, JSON-LD | ⬜ | |

## Platform
| Feature | Status | Notes |
|---|---|---|
| Responsive and mobile editor | ⬜ | |
| Rate limiting | ⬜ | |
| Structured logging | ⬜ | |
| Secure uploads | ⬜ | |
| Deployment guide | ⬜ | |

## Needs external credentials or configuration
Fill this in as integrations are built.

| Integration | Env vars | Tested against the real service? |
|---|---|---|
| MongoDB | `MONGODB_URI` | ⬜ |
| Auth.js | `AUTH_SECRET` | ⬜ |
| Google OAuth | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | ⬜ |
| Resend | `RESEND_API_KEY` | ⬜ |
| Cloudflare R2 | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | ⬜ |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | ⬜ |
| Razorpay | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | ⬜ |
| AI provider | `AI_API_KEY` | ⬜ |
