# Test Tracker

Every planned test suite and its current state. Add rows as tests are written. Workflow: [TDD.md](TDD.md).

Legend: ⬜ not written · 🔴 written and failing · ✅ passing · ⏭️ deferred (say why)

_Last run: never (no code yet)_

## Summary
| Type | Suites planned | Passing |
|---|---|---|
| Unit | 14 | 0 |
| Integration | 12 | 0 |
| E2E | 10 | 0 |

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
| U-12 | `server/auth/rbac` | permission matrix for admin, teacher, student, owner, shared | ⬜ |
| U-13 | `server/billing/plans` | plan limits, upgrade and downgrade rules | ⬜ |
| U-14 | `lib/rate-limit` | window, limit, reset | ⬜ |

## Integration
| ID | Suite | Covers | Status |
|---|---|---|---|
| I-01 | auth: register and login | hashing, duplicate email, session | ⬜ |
| I-02 | auth: verify and reset | token expiry, single use | ⬜ |
| I-03 | boards CRUD | ownership enforced, soft delete and restore | ⬜ |
| I-04 | board persistence | save, then load gives the same elements, page split | ⬜ |
| I-05 | snapshots | create, restore, retention | ⬜ |
| I-06 | sharing and permissions | view and edit roles, revoke | ⬜ |
| I-07 | classrooms | invite link, join, role assignment, expired invite | ⬜ |
| I-08 | collab server auth | invalid token rejected, read-only user cannot write | ⬜ |
| I-09 | uploads | type and size validation, signed URL | ⬜ |
| I-10 | Stripe webhooks | signature check, idempotency, status transitions | ⬜ |
| I-11 | Razorpay webhooks | signature check, idempotency, payment failure | ⬜ |
| I-12 | export | PNG and PDF output valid, equations present | ⬜ |

## End-to-end (Playwright)
| ID | Flow | Status |
|---|---|---|
| E-01 | Register, verify, log in, log out | ⬜ |
| E-02 | Create board, draw, reload, drawing persists | ⬜ |
| E-03 | Undo and redo with keyboard | ⬜ |
| E-04 | Insert equation, edit it, reload | ⬜ |
| E-05 | Graph a function and a geometry construction | ⬜ |
| E-06 | **Two browser sessions edit the same board in real time** | ⬜ |
| E-07 | Teacher locks board, student cannot draw | ⬜ |
| E-08 | Export PDF, PNG and SVG | ⬜ |
| E-09 | Admin route blocked for non-admin | ⬜ |
| E-10 | Mobile/tablet viewport: draw without page scroll | ⬜ |

## Manual / external verification
| Check | Requires | Status |
|---|---|---|
| Stripe test-mode checkout end to end | Stripe test keys, webhook tunnel | ⬜ |
| Razorpay test-mode checkout end to end | Razorpay test keys, webhook tunnel | ⬜ |
| Google OAuth login | Google client | ⬜ |
| Resend email delivery | Resend key and verified domain | ⬜ |
| R2 upload and signed download | R2 bucket | ⬜ |
| Stylus pressure on a real tablet | iPad, Android tablet | ⬜ |
