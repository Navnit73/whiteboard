# Product Specification

The master requirements for the online teaching and maths whiteboard SaaS. This is the reference for scope. Delivery order is in [PHASES.md](PHASES.md).

**Goal:** a commercially deployable product, not a UI demo. Build working functionality, not static screens.

## Scope decisions (2026-12-10)
These override the sections below wherever they conflict.

| Decision | Detail |
|---|---|
| **App only for now** | Build the application: auth, dashboard, editor, classrooms, admin. Sections 3 (public routes), 4 (landing page) and 24 (SEO) are **deferred**. `/` redirects to `/dashboard` or `/login`. |
| **Payments deferred** | Section 17 and the Subscription, Payment and Invoice models are **deferred**. Until then every user gets every feature, and limits are set with env vars. |
| **AI provider: DeepSeek** | Section 15 uses DeepSeek behind a provider interface that can be swapped. The API is OpenAI-compatible; verify the current base URL and model names when implementing. |
| **Multilingual** | The whole UI, emails, templates and AI responses come in **English (default), French, German and Chinese (Simplified)**. See section 28. |
| **Auth: Better Auth, not Auth.js** (Phase 1) | Auth.js v5 (`next-auth@5`) is still in beta, and v4 predates the App Router. Better Auth 1.7 is stable and MIT-licensed, and has email/password, verification, reset, Google, roles and rate limiting built in. |
| **Fewer packages** | Only the latest stable packages, added when first used. React Hook Form is skipped: forms are small native forms using the Better Auth client. Emails go to Resend's REST API through `fetch`, with no SDK. |

## 1. Stack
- **Frontend:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide React, React Hook Form, Zod
- **Whiteboard:** react-konva/Konva, perfect-freehand, MathLive, KaTeX, JSXGraph, mathjs
- **Collaboration:** Yjs, Hocuspocus (or a compatible WebSocket provider), Awareness protocol for presence and cursors
- **Backend:** Next.js server actions and route handlers, MongoDB, Mongoose, Auth.js, Cloudflare R2
- **Payments:** Razorpay (India), Stripe (international), webhook verification
- **Other:** Resend, PDF.js import, reliable PDF export, server-side validation, rate limiting, structured logging
- Check current package compatibility, APIs, peer dependencies and commercial licensing before use. Prefer MIT or Apache-compatible packages.

## 2. Design system
Premium, modern, minimal and flat. White and very light grey backgrounds, black or charcoal text, an indigo or blue accent, subtle borders, small consistent shadows, 8–12px radius, professional type and good spacing. **No** gradients, glassmorphism, excess animation, oversized cards, decoration, extra colours or cluttered toolbars. The canvas gets priority for space. Light and dark themes. Reusable tokens and components.

## 3. Routes
- **Public:** `/`, `/features`, `/features/math-whiteboard`, `/features/online-teaching`, `/features/geometry-tools`, `/features/collaboration`, `/pricing`, `/about`, `/contact`, `/blog`, `/blog/[slug]`, `/privacy`, `/terms`
- **Auth:** `/login`, `/register`, `/forgot-password`, `/reset-password`
- **App:** `/dashboard`, `/dashboard/boards`, `/dashboard/classrooms`, `/dashboard/assignments`, `/dashboard/templates`, `/dashboard/settings`, `/dashboard/billing`
- **Editor:** `/board/[boardId]`, `/classroom/[classroomId]`
- **Admin:** `/admin`, `/admin/users`, `/admin/subscriptions`, `/admin/boards`, `/admin/analytics`
- Proper authentication and role-based access control.

## 4. Landing page
- Headline: **"Teach Mathematics Visually. Anywhere."**
- Sub: "An interactive online whiteboard built for teachers, tutors, and students. Draw, solve equations, explain concepts, and collaborate in real time."
- Primary CTA: **"Start Teaching Free"**. Secondary CTA: **"Explore Whiteboard"**. Both must work.
- Sections: interactive whiteboard preview, screenshots, features, maths tools showcase, teacher workflow, student collaboration, pricing, FAQ, footer.

## 5. Whiteboard editor (most important)
- **Layout:** top toolbar; left vertical toolbar; central infinite canvas; optional right properties panel; bottom zoom and navigation; page panel.
- **Top toolbar:** board name, undo, redo, share, presentation, export, save status, avatar, settings.
- **Left toolbar:** select, pen, highlighter, eraser, text, shapes, arrow, line, sticky note, image upload, maths equation, geometry, graph, number line, ruler, laser pointer, hand/pan.
- **Canvas:** infinite, smooth pan and zoom, mouse, touch, stylus pressure, selection and transform, positioning, snap to grid, multi-select, copy/paste, duplicate, delete, keyboard shortcuts, undo/redo, autosave, multiple pages.
- A robust internal object model. Never one flat bitmap. Every element can be edited on its own. Serialisation and deserialisation. Drawing state kept separate from UI state. Independent tools and renderers.

## 6. Drawing engine
- **Pen:** colour, width, opacity, smoothing, pressure.
- **Highlighter:** opacity, thickness.
- **Eraser:** object eraser, plus stroke eraser where feasible.
- **Shapes:** rectangle, rounded rectangle, circle, ellipse, triangle, polygon, line, arrow, double arrow.
- **Text:** editable, font family, size, bold, italic, alignment, colour.
- **Sticky notes:** multiple colours, editable, resizable.
- Full select, drag, resize, rotate and delete.

## 7. Maths engine
MathLive for input and KaTeX for rendering. Supports fractions, mixed fractions, square and cube roots, powers, subscripts, algebra, equations, inequalities, integrals, derivatives, limits, summations, matrices, Greek letters, trigonometry, logarithms and scientific notation. Equations are inserted on the canvas and stay editable. A categorised symbol panel. School-maths presets.

## 8. Geometry tools (JSXGraph where appropriate)
Coordinate plane, axes, grid, points, lines, segments, rays, angles, circles, triangles, rectangles, polygons, perpendicular and parallel lines, midpoints, angle and distance measurement, ruler, compass, protractor. Elements are interactive and movable with labels and measurements. They are kept on save and included in exports.

## 9. Graphing
Cartesian system, `y = f(x)`, multiple functions, zoom and pan, coordinate inspection, grid customisation, point plotting, labels, export. Parse with mathjs. **Never use eval or Function.**

## 10. Extra maths widgets
Number line, fraction visualiser, fraction comparison, multiplication grid, long division, decimal place-value chart, percentage visualiser, algebra balance scale, basic scientific calculator. All can be inserted into a board.

## 11. Board management
Create, rename, duplicate, delete, restore, folders, move, search, star, recent, share, permissions, export. Multiple pages. Autosave with debounce, retry and clear status. Versioning or snapshots for recovery.

## 12. Classroom and collaboration
Classroom creation, invite links, teacher and student roles, joining, live sync, real-time cursors, participant list, presence, teacher-controlled board, student draw permissions, follow-teacher viewport, board locking, session management. Yjs over a Hocuspocus WebSocket. Handle reconnection, offline state, duplicate updates, permission validation, concurrent edits and connection failures. **Validate every collaboration action on the server.** It is not done until two separate authenticated clients edit the same board.

## 13. Presentation mode
Fullscreen, hidden toolbar, page navigation, laser pointer, follow-teacher viewport, participant info, exit.

## 14. PDF and export
PNG, SVG (where supported), PDF, multi-page export. PDF import, page navigation, annotation with preserved positions, annotated PDF export. Equations must render correctly in exports.

## 15. AI
**Provider: DeepSeek** (see scope decisions). A modular provider abstraction that can be swapped. Features: maths explanations, step-by-step solutions, worksheets, quizzes, handwriting recognition, handwriting to LaTeX, lesson summaries, practice questions. Calls run server-side, keys live in env vars, usage is limited by plan. **Do not make up maths answers.** Validate them where possible.

## 16. Auth and users
Email/password, login, Google, email verification, password reset, sessions, profile, avatar, settings, account deletion. Roles: **Admin, Teacher, Student**. Authorisation is server-side.

## 17. Subscriptions and payments
- **Free:** limited saved boards, basic drawing and maths tools, limited export.
- **Teacher Pro:** unlimited boards (within storage limits), advanced maths, PDF import/export, templates, collaboration, more storage, AI credits.
- **Institute:** multiple teachers and classrooms, student management, shared resources, team admin, higher limits.
- Razorpay and Stripe, webhook verification, payment logs, status, upgrade, downgrade, cancel, failed payments, invoices. **Never activate a plan because the frontend reports success.** Verify signatures and events on the server. Webhook processing must be idempotent.

## 18. Dashboard
Welcome, create-board CTA, recent boards, starred boards, classroom overview, recent activity, templates, usage stats, subscription info. Sidebar navigation, search and filters, real empty states, loading skeletons.

## 19. Templates
- **Maths:** fractions, addition, subtraction, multiplication, division, algebra, geometry, coordinate plane, number line, multiplication table, percentage, basic calculus.
- **Teaching:** blank classroom, lesson planning, homework, quiz, brainstorming, science diagrams.
- All templates can be edited.

## 20. Admin
Total users, active teachers and students, total boards, active subscriptions, monthly revenue, payment failures, storage, user management, subscription management, abuse reports, system health. Role checks happen server-side.

## 21. Database
Schemas: User, Account, Session, Board, BoardPage, BoardSnapshot, Folder, Classroom, ClassroomMember, Assignment, Submission, Subscription, Payment, Invoice, FileAsset, AIUsage, ActivityLog. Indexes on ownership, board lookup, classroom membership, subscription lookup and creation dates. Ownership checks on every board and classroom operation. Canvas data is stored in a versioned, serialisable format. Avoid very large documents by using separate documents, snapshots and object storage.

## 22. Security
Server-side authN and authZ, input validation, rate limiting, CSRF protection where it applies, XSS protection, secure uploads (type and size checks), payment webhook signatures, env-var secrets, access control for shared boards, private asset URLs, data deletion workflows. Never expose private data or credentials.

## 23. Responsive
Desktop, laptop, tablet and mobile. Optimised for a tablet stylus. On mobile: compact toolbar, touch gestures, responsive properties panel, mobile-friendly equation input, no accidental page scroll while drawing. **Design a separate mobile interaction model** rather than shrinking the desktop one.

## 24. SEO
Server-rendered public pages, unique title and description per page, canonical URLs, sitemap, robots, Open Graph, Twitter tags, Organization schema, SoftwareApplication schema, FAQ schema (only for visible FAQs), breadcrumb schema, internal links, clean URLs. Landing pages: online whiteboard, maths whiteboard, geometry whiteboard, online teaching whiteboard, whiteboard for teachers, algebra whiteboard, fraction whiteboard, graphing whiteboard. No thin programmatic pages.

## 25. Testing
Auth, board creation, persistence, serialisation, drawing, undo/redo, equation rendering, geometry, graphing, permissions, classroom joining, real-time sync, export, payments, webhooks. Unit, integration and e2e. Collaboration is tested with two browser sessions. See [TDD.md](TDD.md) and [TEST_TRACKER.md](TEST_TRACKER.md).

## 26. Implementation rules
Inspect before changing anything. Keep working code. Plan, then build in modules. No placeholder buttons, fake features, hardcoded auth or payment success, or mock data in production. Loading, error, success and empty states. Real persistence. Modular components and strict TypeScript, with no `any` where it can be avoided. Error handling and env vars. Document setup and deployment. Add indexes. Run lint, typecheck and tests, and fix failures before calling a feature done. Keep [FEATURE_STATUS.md](../FEATURE_STATUS.md) current. Do not claim an external integration works until it has been tested. If the work runs over one session, continue from FEATURE_STATUS.md.

## 28. Internationalisation (i18n)
- **Locales:** `en` (default), `fr`, `de`, `zh` (Simplified Chinese). New locales are added by dropping in a message file and nothing else.
- **Library:** next-intl (check App Router and React 19 support and its MIT licence before adding).
- **Locale choice:** the user's saved preference, then a cookie, then the browser's `Accept-Language`, then `en`. There is no locale prefix in app URLs, because the app does not need SEO.
- **Coverage:** all UI text, validation errors (Zod messages), emails, template titles and content, toasts, empty states, and AI prompts and responses (DeepSeek is told to reply in the user's language).
- **Formatting:** dates, numbers and percentages use `Intl` with the active locale, including the decimal separator in maths widgets (`0.5` vs `0,5`). LaTeX and KaTeX output does not change with locale.
- **MathLive:** set its virtual keyboard and menu locale to match.
- **Fonts:** a CJK fallback (for example Noto Sans SC) for Chinese.
- **Layout:** leave room for longer German strings and do not hardcode widths. No RTL language for now.
- **Quality:** a CI test fails when any locale is missing a key that `en` has. Machine-drafted translations are marked for human review.

## 27. Deliverables
Source code, a working frontend and backend, DB models, auth, editor, maths tools, collaboration, export/import, subscriptions, admin, SEO, `.env.example`, DB setup, local dev guide, production deployment guide, testing docs, FEATURE_STATUS.md, plus a final report of what is complete and what still needs credentials or deployment configuration.
