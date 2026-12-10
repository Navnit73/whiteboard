# Bug Tracker

Log every bug found during development or testing. Each fix needs a regression test (see [TDD.md](TDD.md)).

Severity:
- **S1 Critical:** data loss, security hole, payment error, app unusable
- **S2 Major:** a feature is broken and there is no workaround
- **S3 Minor:** a feature is broken but there is a workaround
- **S4 Trivial:** cosmetic

Status: 🆕 open · 🔄 in progress · ✅ fixed · 🚫 won't fix

## Open
| ID | Title | Severity | Area | Found | Status |
|---|---|---|---|---|---|
| — | No bugs logged yet | | | | |

## Fixed
| ID | Title | Severity | Fix (commit or PR) | Regression test |
|---|---|---|---|---|
| BUG-001 | Double-clicking text closed the editor immediately | S2 | Phase 2 commit | `tests/e2e/editor.spec.ts`, "add text and a sticky note, then edit the text" |
| BUG-002 | Default black ink invisible on the dark-mode canvas | S2 | Phase 2 commit | Manual (screenshot check) |

---

## Entry template

Copy the block below for each bug, under `## Details`.

```markdown
### BUG-000: <short title>
- **Severity:** S1 | S2 | S3 | S4
- **Area:** editor | math | collab | auth | boards | payments | export | admin | marketing
- **Found:** YYYY-MM-DD, by <who or which test>
- **Environment:** browser, OS, device

**Steps to reproduce**
1.
2.

**Expected:**
**Actual:**

**Root cause:**
**Fix:**
**Regression test:** `path/to/test.ts`, "test name"
```

## Details

### BUG-001: Double-clicking text closed the editor immediately
- **Severity:** S2
- **Area:** editor
- **Found:** 2026-12-10, by E2E test E-13

**Steps to reproduce:** add a text element, then double-click it to edit.
**Expected:** a textarea opens with the cursor in it. **Actual:** the textarea opened and closed at once.
**Root cause:** the second mousedown's default action moved focus to the canvas (tabIndex=0), blurring the new textarea, which commits and closes on blur.
**Fix:** `Canvas.onPointerDown` blurs the active element explicitly (so click-away still commits) and calls `preventDefault()` so the browser does not move focus.
**Regression test:** `tests/e2e/editor.spec.ts`, "add text and a sticky note, then edit the text"

### BUG-002: Default black ink invisible on the dark-mode canvas
- **Severity:** S2
- **Area:** editor
- **Found:** 2026-12-10, by screenshot review

**Root cause:** the canvas background followed the theme, but ink colours are stored in the board and shared between users.
**Fix:** the board surface stays light in both themes; only the UI chrome is dark.
