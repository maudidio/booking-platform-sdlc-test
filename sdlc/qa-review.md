# QA review

## Verdict
APPROVED

## Regression verdict
CLEAN — no regressions

Basis: sdlc/test-results.md reports 70 passed, 0 failed, 0 skipped (25 new tests in app/app/_lib/__tests__/whatsapp.test.js, 45 existing tests in app/app/_lib/i18n/__tests__/i18n.test.js). The Regression report lists one existing test file, i18n.test.js, 45/45 PASSING. No REGRESSION-classified failure exists. sdlc/test-baseline.txt is non-empty and its visible content shows no failing tests, so there are no pre-existing failures to exclude.

## Coverage audit
| Endpoint / scenario | Tested? | Test name |
|---|---|---|
| AC-5: URL unset (undefined / no argument) returns null | Yes | AC-5: getWhatsAppUrl(undefined) returns null when env is unset |
| AC-5: null input | Yes | AC-5: getWhatsAppUrl(null) returns null |
| AC-5: empty string | Yes | AC-5: getWhatsAppUrl("") returns null |
| AC-5: whitespace only | Yes | AC-5: getWhatsAppUrl("   ") returns null for whitespace-only input |
| AC-5: malformed URL | Yes | AC-5: getWhatsAppUrl("not a url") returns null |
| AC-5: javascript: scheme | Yes | AC-5: getWhatsAppUrl("javascript:alert(1)") returns null |
| AC-5: plain http rejected | Yes | AC-5: getWhatsAppUrl("http://x.com") returns null (plain http rejected) |
| AC-5: other non-https schemes (ftp, mailto) | Yes | AC-5: ftp://x.com and mailto:a@b.c return null |
| AC-5: non-string input | Yes | AC-5: getWhatsAppUrl(123) returns null for non-string input |
| AC-2: valid https URL returned unchanged | Yes | AC-2: getWhatsAppUrl returns a valid https channel URL unchanged |
| AC-2: surrounding whitespace trimmed | Yes | AC-2: getWhatsAppUrl trims surrounding whitespace from a valid URL |
| AC-2: env var read by default | Yes | AC-2: getWhatsAppUrl reads NEXT_PUBLIC_WHATSAPP_CHANNEL_URL when called without argument |
| AC-4: en label value | Yes | AC-4: en.whatsapp.label is 'Chat with us on WhatsApp' |
| AC-4: it label non-empty | Yes | AC-4: it.whatsapp.label is a non-empty string |
| AC-4: en/it key parity for whatsapp | Yes | AC-4: en and it have identical whatsapp key sets |
| AC-4: en/it parity for the whole dictionary | Yes (existing) | i18n.test.js (45 tests, including en/it parity) |
| AC-2: anchor target="_blank" | Yes (static source) | AC-2: WhatsAppButton opens in a new tab with target=_blank |
| AC-2: rel="noopener noreferrer" | Yes (static source) | AC-2: WhatsAppButton sets rel="noopener noreferrer" |
| AC-4: aria-label bound to label prop | Yes (static source) | AC-4: WhatsAppButton sets aria-label from the label prop |
| AC-2: URL sourced from getWhatsAppUrl | Yes (static source) | AC-2: WhatsAppButton gets its URL from getWhatsAppUrl |
| AC-5: component null guard | Yes (static source) | AC-5: WhatsAppButton returns null when no URL is available |
| AC-1: page.js renders WhatsAppButton with dict.whatsapp.label | Yes (static source) | AC-1: page.js renders WhatsAppButton with dict.whatsapp.label |
| AC-1: button placed after HeroSection | Yes (static source) | AC-1: page.js renders WhatsAppButton after HeroSection |
| AC-3: CSS has no fixed/absolute positioning | Yes (static CSS) | AC-3: WhatsApp button CSS does not use fixed or absolute positioning |
| AC-3: wrapper is in-flow, centered flex | Yes (static CSS) | AC-3: WhatsApp button wrapper is an in-flow centered flex container |
| AC-1: button visible after page load (runtime) | No (static only) | — (runtime check SKIPPED) |
| AC-2: click opens new tab at runtime | No (attributes checked statically) | — |
| AC-3: visible and no overlap at ~360px (manual QA, design section 8) | No (manual step, not run) | — |
| AC-5: component renders nothing with env unset (rendered) | No (helper + static guard only) | — |
| page.js: Suspense block and bookingSearchAction unchanged (code-review risk) | No explicit check | — |
| Runtime check of the real application | Not run (SKIPPED: not configured) | — |

Error cases: the six AC-5 invalid inputs enumerated in design section 8 (undefined/unset, "", "   ", "not a url", "javascript:alert(1)", "http://x.com") are all tested, so E = 6/6 = 100%. Limitation: design section 7 was not in my loaded view, so E is computed against the error cases enumerated in section 8. If section 7 lists additional error cases, the Tester must map them explicitly.

Required automated flows (design section 8): all covered. F = 0 (see the judgement note in the Recommendation).

## Test quality assessment
The tests are well isolated and deterministic. withEnv sets and restores NEXT_PUBLIC_WHATSAPP_CHANNEL_URL in a finally block, so no state leaks between tests. The helper tests assert exact return values with strictEqual, not just truthiness. The dictionary tests check real values and parity. No test depends on execution order. The 45 existing i18n tests stay green. Tests use only node:test with no mocks, which fits the pure-function scope.

The weakest part is component coverage. Component checks read WhatsAppButton/index.jsx and page.js as text and match regular expressions. These confirm attributes are present in source, but cannot confirm the rendered DOM, the accessible name, click behaviour, or the hidden state when the env is unset. The Tester flagged this itself. The checks are acceptable under the design's stated strategy, which explicitly uses static checks for AC-1 to AC-3, but they should be upgraded to render tests once a JSX test setup exists.

## Gaps identified
Informational only. None of these blocks approval.
- AC-3: manual QA at about 360px width is required by design section 8 and has not been performed. The overlap and visibility criterion is unverified.
- AC-2: no runtime click or new-tab navigation test. Only the attributes are checked in source.
- AC-1: no runtime verification that the button is visible after page load. The runtime check is SKIPPED (not configured), so this is unverified.
- AC-5: no rendered test that the component returns nothing when the env is unset. Only the helper and a static guard are tested.
- Code-review risk (app/app/page.js): the Suspense block and bookingSearchAction are unchanged, and the homepage with and without NEXT_PUBLIC_WHATSAPP_CHANNEL_URL is not rendered in a test. Neither table explicitly checks this.
- Lint is unverified: app/.eslintrc.json is invalid JSON. This is a pre-existing config problem, not caused by this change. xo/prettier style checks for the new files are not verified.
- Icon rendering (FontAwesome faWhatsapp) is not tested.
- Code-review minor findings, not blocking: weak hover affordance on .whatsappBtn:hover (mirrors BookingButton), and an unused catch (error) binding in whatsapp.js.

## Implementation bugs
None found.

Re-rating of Tester and code-review observations: the hover affordance and unused catch binding are minor. Nothing reaches a user through normal use in a way that breaks the feature. B = 0.

Deliverable path note: the brief lists app/_lib/__tests__/whatsapp.test.js. The design (section 3) specifies app/app/_lib/__tests__/whatsapp.test.js, and that file exists and is picked up by the configured glob. The design is ground truth, so this is not a missing deliverable. The brief's literal path should be corrected in the orchestrator's inputs.

## Recommendation
Merge is recommended. The regression gate is clean, every automated test the design requires is present and passing, and there are no implementation bugs. Before release, a person must perform the design-mandated manual QA at about 360px width (AC-3), and the runtime check should be configured so AC-1 and AC-2 can be exercised against the running app. The lint configuration problem is pre-existing and should be tracked separately.

Judgement note: I did not count the manual 360px QA as a required untested flow in F. It is a human visual check that the design delegates to manual QA, not an automated flow the Tester could cover, and the runtime probe is not configured. If the orchestrator treats it as a mandatory automated flow, F would be 1 and the verdict would be REJECTED on that basis alone.
