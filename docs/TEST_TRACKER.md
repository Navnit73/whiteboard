# Test Tracker

Every planned test suite and its current state. Add rows as tests are written. Workflow: [TDD.md](TDD.md).

Legend: ⬜ not written · 🔴 written and failing · ✅ passing · ⏭️ deferred (say why)

_Last run: 2026-12-10, locally (Node 24.14.1). Unit: 31/31. Integration: 15/15 (in-memory MongoDB replica set). E2E: 18/18 against a production build._

## Summary
| Type | Suites planned | Passing |
|---|---|---|
| Unit | 19 | 4 |
| Integration | 11 | 2 |
| E2E | 12 | 4 |

Payment tests (old U-13, I-10, I-11) are deferred with Phase 7 and listed at the bottom.

## Unit
| ID | Suite | Covers | Status |
|---|---|---|---|
| U-01 | `editor/model` | element schemas, serialise/deserialise round-trip, version migration | ⬜ |
| U-02 | `editor/history` | undo/redo stack, grouping, redo cleared on new action | ⬜ |
| U-03 | `editor/tools/pen` | pointer sequence → stroke points, pressure | ⬜ |
| U-04 | `editor/tools/eraser` | object eraser hit-test, stroke split | ⬜ |
| U-05 | `editor/tools/shapes` | rect, ellipse, triangle, polygon, arrow geometry | ⬜ |
| U-06 | `editor/selection` | hit-testing, multi-select, bounding box, transform math, snap to grid | ⬜ |
| U-07 | `editor/clipboard` | copy, paste and duplicate produce new ids and offsets | ⬜ |
| U-08 | `editor/geometry` | distance, angle, midpoint, perpendicular, parallel, intersection | ⬜ |
| U-09 | `editor/graph` | mathjs parsing, function sampling, discontinuities, unsafe expressions rejected | ⬜ |
| U-10 | `editor/math` | LaTeX round-trip, KaTeX render without throwing, preset list | ⬜ |
| U-11 | `editor/widgets` | fraction comparison, long division steps, place value, percentage | ⬜ |
| U-12 | `tests/unit/rbac.test.ts` | role checks, admin passes all, admin is not self-assignable. Owner/shared checks come with boards | ✅ |
| U-17 | `tests/unit/safe-redirect.test.ts` | open-redirect protection for `?next=` (//, backslash, tab and newline tricks) | ✅ |
| U-18 | `tests/unit/env.test.ts` | env validation: production needs Resend, Google pair, secret length, empty means unset | ✅ |
| U-19 | `tests/unit/email-templates.test.ts` | translated subjects, English fallback, HTML escaping | ✅ |
| U-14 | rate limit for non-auth APIs | window, limit, reset (Better Auth covers auth endpoints) | ⬜ |
| U-15 | `tests/unit/messages.test.ts` | every key in `en` exists in `fr`, `de`, `zh`; no extra keys; no empty messages; ICU placeholders match | ✅ |
| U-16 | `server/ai` | DeepSeek provider builds the request (system prompt names the user's language), parses the response, handles errors and timeouts, mathjs check flags wrong numeric answers, quota enforced | ⬜ |

## Integration
| ID | Suite | Covers | Status |
|---|---|---|---|
| I-01 | `tests/integration/auth.test.ts` | register (role, locale, defaults, admin refused, bad locale, short password, hashed password), login blocked until verified, wrong password, tampered token, session has role and locale, self-promotion blocked | ✅ |
| I-02 | `tests/integration/auth.test.ts` | password reset: single-use token, old sessions revoked, translated email, no account enumeration. Account deletion removes user, accounts, sessions | ✅ |
| I-03 | boards CRUD | ownership enforced, soft delete and restore | ⬜ |
| I-04 | board persistence | save, then load gives the same elements, page split | ⬜ |
| I-05 | snapshots | create, restore, retention | ⬜ |
| I-06 | sharing and permissions | view and edit roles, revoke | ⬜ |
| I-07 | classrooms | invite link, join, role assignment, expired invite | ⬜ |
| I-08 | collab server auth | invalid token rejected, read-only user cannot write | ⬜ |
| I-09 | uploads | type and size validation, signed URL | ⬜ |
| I-12 | export | PNG and PDF output valid, equations present | ⬜ |
| I-13 | locale resolution | user preference, then cookie, then Accept-Language, then `en`; emails sent in the user's locale | ⬜ |

## End-to-end (Playwright)
| ID | Flow | Status |
|---|---|---|
| E-01 | `tests/e2e/auth.spec.ts`: register (student), verify by email link, dashboard, sign out; unverified login refused; wrong password; bad verify link; forgot/reset password; `?next=` redirect; settings rename, change password, delete account; theme persists; rate limit message | ✅ |
| E-02 | Create board, draw, reload, drawing persists | ⬜ |
| E-03 | Undo and redo with keyboard | ⬜ |
| E-04 | Insert equation, edit it, reload | ⬜ |
| E-05 | Graph a function and a geometry construction | ⬜ |
| E-06 | **Two browser sessions edit the same board in real time** | ⬜ |
| E-07 | Teacher locks board, student cannot draw | ⬜ |
| E-08 | Export PDF, PNG and SVG | ⬜ |
| E-09 | Admin route blocked for non-admin | ⬜ (no admin routes yet; `requireRole` unit-tested) |
| E-10 | Mobile/tablet viewport: draw without page scroll | ⬜ |
| E-11 | `tests/e2e/i18n.spec.ts`: defaults to en, follows browser language, switching to fr, de or zh translates the UI and persists after reload, no URL prefix | ✅ |
| E-12 | `tests/e2e/i18n.spec.ts`: language saved in Settings is restored on login in a fresh browser | ✅ |

## Manual / external verification
| Check | Requires | Status |
|---|---|---|
| Google OAuth login | Google client | ⬜ |
| Resend delivers verification and reset emails | Resend key and verified domain | ⬜ |
| Auth against MongoDB Atlas | Atlas cluster | ⬜ |
| DeepSeek live call returns a correct, translated answer | `DEEPSEEK_API_KEY` | ⬜ |
| Native-speaker review of fr, de, zh | Translator | ⬜ |
| R2 upload and signed download | R2 bucket | ⬜ |
| Stylus pressure on a real tablet | iPad, Android tablet | ⬜ |

## ⏸️ Deferred (Phase 7: payments)
| ID | Suite | Covers |
|---|---|---|
| U-13 | `server/billing/plans` | plan limits, upgrade and downgrade rules |
| I-10 | Stripe webhooks | signature check, idempotency, status transitions |
| I-11 | Razorpay webhooks | signature check, idempotency, payment failure |
| M-01 | Stripe and Razorpay test-mode checkout end to end | test keys, webhook tunnel |
