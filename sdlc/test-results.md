# Test results

## Summary
Passed: 70 | Failed: 0 | Skipped: 0 | Duration: 0.25s
(Source: `node --test "app/**/__tests__/*.test.js"` run from `app/`, second run, runner summary `# tests 70 / # pass 70 / # fail 0 / # skipped 0 / # duration_ms 253.05`.)

Build: no build command is declared in run-snapshot.md, so no build was run.
Lint: `npm run lint` failed before linting anything. `app/.eslintrc.json` is invalid JSON (line 4, column 1). This is a pre-existing config problem, not caused by the Coder's changes. Lint is NOT verified.

## Test cases
New file: `app/app/_lib/__tests__/whatsapp.test.js` (25 tests, all executed and passed)

| Test | Status | New/Updated/Existing | Description |
|---|---|---|---|
| AC-5: getWhatsAppUrl(undefined) returns null when env is unset | pass | New | Unset env yields null, with and without argument |
| AC-5: getWhatsAppUrl(null) returns null | pass | New | Null input |
| AC-5: getWhatsAppUrl("") returns null | pass | New | Empty string |
| AC-5: getWhatsAppUrl("   ") returns null for whitespace-only input | pass | New | Whitespace only |
| AC-5: getWhatsAppUrl("not a url") returns null | pass | New | Malformed URL |
| AC-5: getWhatsAppUrl("javascript:alert(1)") returns null | pass | New | Script scheme rejected |
| AC-5: getWhatsAppUrl("http://x.com") returns null (plain http rejected) | pass | New | Non-https rejected |
| AC-5: getWhatsAppUrl("ftp://x.com") returns null (non-https scheme rejected) | pass | New | Non-https scheme rejected |
| AC-5: getWhatsAppUrl("mailto:a@b.c") returns null | pass | New | Non-web scheme rejected |
| AC-5: getWhatsAppUrl(123) returns null for non-string input | pass | New | Non-string input |
| AC-2: getWhatsAppUrl returns a valid https channel URL unchanged | pass | New | Valid URL returned as-is |
| AC-2: getWhatsAppUrl trims surrounding whitespace from a valid URL | pass | New | Trimmed output |
| AC-2: getWhatsAppUrl reads NEXT_PUBLIC_WHATSAPP_CHANNEL_URL when called without argument | pass | New | Default env read, env restored after test |
| AC-4: en.whatsapp.label is 'Chat with us on WhatsApp' | pass | New | English label value |
| AC-4: it.whatsapp.label is a non-empty string | pass | New | Italian label present |
| AC-4: en and it have identical whatsapp key sets | pass | New | Dictionary parity for whatsapp |
| AC-2: WhatsAppButton opens in a new tab with target=_blank | pass | New | Static source check |
| AC-2: WhatsAppButton sets rel="noopener noreferrer" | pass | New | Static source check |
| AC-4: WhatsAppButton sets aria-label from the label prop | pass | New | Static source check |
| AC-2: WhatsAppButton gets its URL from getWhatsAppUrl | pass | New | Static source check |
| AC-5: WhatsAppButton returns null when no URL is available | pass | New | Static source check of null guard |
| AC-1: page.js renders WhatsAppButton with dict.whatsapp.label | pass | New | Static source check |
| AC-1: page.js renders WhatsAppButton after HeroSection | pass | New | Static source check of order |
| AC-3: WhatsApp button CSS does not use fixed or absolute positioning | pass | New | Static CSS check |
| AC-3: WhatsApp button wrapper is an in-flow centered flex container | pass | New | Static CSS check |

Existing file: `app/app/_lib/i18n/__tests__/i18n.test.js` (45 tests, all executed and passed, including the en/it parity test)

| Test | Status | New/Updated/Existing | Description |
|---|---|---|---|
| i18n.test.js (45 tests) | pass | Existing | Unchanged. Still green after the WhatsApp dictionary keys were added. |

## Regression report
| Existing test | Result | Classification | Notes |
|---|---|---|---|
| i18n.test.js (45 tests, including en/it parity) | pass 45/45 | PASSING | Untouched and green |

## Coverage areas
Covered (by executed tests):
- AC-5: helper returns null for unset, empty, whitespace, malformed, javascript:, http:, ftp:, mailto: and non-string input. Component null guard checked by static source check.
- AC-2: helper returns valid https URL, trims whitespace, reads the env var by default. Anchor attributes target="_blank", rel="noopener noreferrer", and URL source from getWhatsAppUrl checked by static source check.
- AC-4: en label value, it label non-empty, en/it whatsapp key parity, aria-label bound to the label prop (static source check).
- AC-1: page.js renders WhatsAppButton with dict.whatsapp.label, after HeroSection (static source check).
- AC-3: CSS has no fixed/absolute positioning; wrapper is in-flow flex, centered (static CSS check).

Not covered (no runtime test):
- AC-1: the homepage is not rendered; visibility after page load is not tested at runtime.
- AC-2: no real click or new-tab navigation test. Only the attributes are checked in source.
- AC-3: no rendered layout or overlap check at a mobile width. Manual QA at about 360px is still required (design section 8).
- AC-4: the accessible name is not computed from the rendered DOM. Only the source attribute is checked.
- AC-5: the component is not rendered with the env unset, so the hidden-button behaviour is verified only by the helper and the static guard.
- Rendering of the FontAwesome icon and the server component under Next.js is not tested.

## Implementation bugs found
None

## Non-blocking observations
- [minor] Deliverable path mismatch: the task lists `app/_lib/__tests__/whatsapp.test.js`, but the test lives at `app/app/_lib/__tests__/whatsapp.test.js`, which matches the design (section 3) and the configured glob `app/**/__tests__/*.test.js`. No file was created at the literal deliverable path. The orchestrator should confirm which path is intended.
- [minor] Lint cannot run: `app/.eslintrc.json` is invalid JSON (line 4, column 1). This was already the case before this run and was not changed by the Coder or Tester. Lint for the new files is therefore unverified.
- [minor] Several checks are static source-text checks (regexes over JSX and CSS), not behavioural tests. They can pass while the rendered output is wrong. Consider a rendering test once a JSX test setup exists.
- [note] Manual QA at about 360px width (AC-3) and a click test for the new tab (AC-2) are still needed; they are not automated.
- [note] A shell command using `${PIPESTATUS[0]}` failed under `/bin/sh` ("Bad substitution"). Totals and exit code were taken from a second run that wrote its output to a log file.
