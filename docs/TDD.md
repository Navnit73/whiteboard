# Test-Driven Development

The rule is simple: **write the failing test first, then the code**. Do this for anything with logic, including model and serialisation code, maths and geometry, permissions, billing, webhooks, sync and tool behaviour.

## The loop

1. **Red:** write the smallest test that describes the next behaviour. Run it and watch it fail for the right reason.
2. **Green:** write the least code that makes it pass.
3. **Refactor:** clean up while the tests stay green.
4. Add the test to [TEST_TRACKER.md](TEST_TRACKER.md) and update [FEATURE_STATUS.md](../FEATURE_STATUS.md).

Bug fixes start with a test that reproduces the bug. Link it from the [BUGS.md](BUGS.md) entry.

## Tooling

| Layer | Tool | Location |
|---|---|---|
| Unit (pure logic) | Vitest | `src/**/*.test.ts` next to the code |
| Component | Vitest, React Testing Library, jsdom | `src/**/*.test.tsx` |
| Integration (DB, server actions, route handlers) | Vitest, `mongodb-memory-server` | `src/server/**/*.int.test.ts` |
| Collaboration server | Vitest with a real Hocuspocus instance on a random port | `collab-server/**/*.test.ts` |
| End-to-end | Playwright (Chromium, plus WebKit for touch) | `tests/e2e/*.spec.ts` |

## What to test at each layer

| Area | Unit | Integration | E2E |
|---|---|---|---|
| Element model and serialisation | round-trip, schema migration, invalid input rejected | — | — |
| Tools (pen, eraser, shapes…) | pointer event sequence produces the expected elements | — | draw on canvas, then reload |
| Undo/redo | history stack behaviour | — | keyboard shortcuts |
| Math, geometry, graphing | mathjs parsing, distance, angle, midpoint, function sampling, unsafe input rejected | — | insert equation, then edit it |
| Auth and RBAC | permission helpers | register, login, reset, role checks | login flow |
| Boards | — | CRUD, ownership checks, autosave and snapshots | create, edit, reload |
| Collaboration | — | rejects an unauthorised connection or write | **two browser contexts edit the same board** |
| Payments | plan and limit logic | signature verification, idempotent webhook handling with recorded fixtures | test-mode checkout (manual or CI with test keys) |
| Export | — | PDF/PNG generation produces valid files | download works |

## Conventions

- Test names describe behaviour: `it("rejects a webhook with an invalid signature")`.
- One reason to fail per test. Arrange, act, assert.
- **Do not mock what you own.** Use a real in-memory MongoDB rather than mocked Mongoose. Mock only at external boundaries (Stripe, Razorpay, Resend, R2, AI provider), using recorded payloads.
- Webhook tests use real signature algorithms with test secrets. Never skip verification in tests.
- No `.only` or `.skip` in committed code. CI fails if it finds them.
- E2E tests create their own users and data, and must not depend on order.
- Keep the speed budget: the unit suite should finish in under 30 seconds. Move slow tests to integration or e2e.

## Definition of done for a feature

- [ ] Tests written first, and they pass
- [ ] `npm run lint && npm run typecheck && npm test` is green
- [ ] An e2e test covers the user-visible flow (for UI features)
- [ ] Loading, error and empty states exist
- [ ] Server-side authorisation is in place and tested
- [ ] FEATURE_STATUS.md and TEST_TRACKER.md are updated
