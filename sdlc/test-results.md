# Test results

## Summary
Passed: 95 | Failed: 0 | Skipped: 0 | Duration: 0.38s

Command (from app/): `node --test "app/**/__tests__/*.test.js"` -> exit 0, 95 tests, 95 pass, 0 fail.
Baseline had 70 tests (all i18n); the new file adds 25.

Build/lint: no build command is declared for this project. ESLint cannot run because app/.eslintrc.json is invalid JSON (pre-existing, untouched). Not counted as a regression.

## Test cases
New file: app/app/_lib/__tests__/reviewSchema.test.js (25 tests, all passed in the run; only the aggregate counts were captured, not per-test lines).
| Test group | Status | New/Updated/Existing | Description |
|---|---|---|---|
| AC-7 valid input / rating coerced / name trimmed | PASS | New | Valid review parses; "5" becomes 5 |
| AC-4 empty / omitted phone | PASS | New | Phone optional, becomes undefined |
| AC-7 invalid phone "abc" | PASS | New | Rejected on path phone |
| AC-3 empty / whitespace / missing name | PASS | New | Rejected on path name, "Name is required" |
| name 64 / 65 chars | PASS | New | Boundary |
| message empty / 500 / 501 | PASS | New | Boundary |
| AC-6 rating 0, 6, -1, 3.5, "abc", "", null, undefined, "7", "0" | PASS | New | Each rejected on path rating |
| AC-6 rating message and boundaries 1/5 | PASS | New | Documented message; 1 and 5 accepted |
| AC-1 navbar.reviews in en/it | PASS | New | Dictionary key exists |
| AC-2 reviews section parity en/it | PASS | New | Same keys in both |
| i18n.test.js (70 tests incl. parity) | PASS | Existing | Untouched, green |

## Regression report
| Existing test | Result | Classification | Notes |
|---|---|---|---|
| app/app/_lib/i18n/__tests__/i18n.test.js (70 tests) | PASS | PASSING | Dictionary parity holds with the new reviews keys |
| app/app/_lib/__tests__/whatsapp.test.js | PASS | PASSING | Included in the 95 passing |

## Coverage areas
Covered: reviewSchema (valid, name, phone, message, rating, boundaries), i18n keys for reviews (AC-3, AC-4 schema part, AC-6, AC-7; AC-1/AC-2 dictionary keys).
Not covered by automated tests (no runtime probes, no component/server-action test framework): navbar link, active state, order and icons (AC-1), page render (AC-2), save and display at top after submit (AC-4), newest-first ordering (AC-5), createReviewAction and Supabase calls. These need manual/QA verification.

## Implementation bugs found
None

## Non-blocking observations
- [note] AC-1, AC-2, AC-4 (end to end) and AC-5 have no automated tests; the project has no component or server-action test harness.
- [minor] ESLint cannot run: app/.eslintrc.json is invalid JSON (pre-existing).
