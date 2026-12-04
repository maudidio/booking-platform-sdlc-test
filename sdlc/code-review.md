# Code review

## Verdict
REJECTED

## Summary
The Reviews page, `reviewSchema`, `reviews.js`, `ReviewForm` and `ReviewList` look correct and match the design. The Navbar change is the core of AC-1 and it is missing. `app/app/_ui/Navbar.jsx`, as read from disk, is the original file. It has the four hard-coded `<li>` items (Home, Rooms, Contact, Guest Area) and no Reviews item, no icons, no sorting and no `items` array. This contradicts the build summary, which claims the Navbar was reworked. The runtime check was SKIPPED and lint did not run, because `.eslintrc.json` is reported as invalid. Only the i18n parity test was run. Nothing independently verifies the Navbar claim, and the file shows it is not implemented.

## Findings
| Severity | File | Line / area | Issue | Suggested fix |
|---|---|---|---|---|
| critical | app/app/_ui/Navbar.jsx | whole file | No Reviews item exists. AC-1 fails: the navbar has no link to `/reviews`. The icons, alphabetical order and active state from design section 4 step 7 and guidelines G1/G2/G3 are also absent. The build summary claims they were done, but the file on disk is unchanged. | Re-apply the Navbar rework: an `items` array `{key,label,href,icon,active}` sorted with `localeCompare(locale)`, a shared render path with an `aria-hidden` FontAwesome icon, a Reviews item (`pathname.startsWith("/reviews")`), and `GuestDropdown` in the Guest Area slot. Then re-read the file to confirm it was saved. |
| major | sdlc/build-summary.md | Navbar row | The summary reports a change that is not present in the repository, so it is unreliable. The `app/app/styles.css` change it lists was not verified either. | Correct the summary after the fix. Make sure every claimed edit is persisted. |
| minor | app/app/_lib/actions.js | `createReviewAction` | The tool output was truncated after `createReview(validation.da`. I could not verify the catch branch, the generic critical message or `revalidatePath("/reviews")`. | The Coder should confirm that the tail matches design section 4 step 3. |
| minor | app/app/reviews/_components/ReviewForm/index.jsx | `useEffect` | When validation fails, a toast shows `dict.anonymousError` and the inline errors also show, so the user sees the error twice. This is not required by the design. | Optional: drop the toast on field errors. |
| minor | app/app/_lib/supabase/reviews.js | error branches | `console.log` of the DB error message is the same as inbox.js. It is consistent with the repo, so it is only informational. | None required. |

## Checklist
- [ ] Implementation matches the design exactly (Navbar missing)
- [ ] All endpoints, parameters, and response shapes are correct (action tail unverified)
- [x] All error cases are handled as specified in design section 7 (schema and data module)
- [x] No silent failures or swallowed exceptions
- [x] All inputs are validated before use (server-side `reviewSchema`)
- [x] Passwords/secrets are never logged or returned in responses
- [x] Authentication/authorization (the design requires none, so it is public)
- [x] No string-interpolated database queries
- [x] No sensitive data in error messages (generic message per design, tail unverified)
- [ ] Code matches the existing style and passes xo/prettier (lint did not run)
- [x] Functions are small and single-purpose
- [x] No dead code or unnecessary complexity
- [x] Type annotations are not applicable (JS)
- [x] Maintainability is acceptable
- [ ] Coder only modified files in scope and the summary is accurate (the summary is inaccurate about the Navbar)
- [ ] Runtime verification (SKIPPED, nothing checked at runtime)

Guidelines: the design cites G1-G6 from the kb-testing homepage guidelines. They are violated by the unmodified Navbar (no alphabetical order, no icons). I did not re-read the guideline documents, because the Navbar fails against the design itself.

## Regression risk areas
- app/app/_ui/Navbar.jsx: verify the Reviews link, alphabetical order per locale (en and it), icons, active states, `GuestDropdown` when logged in, and the mobile toggle.
- app/app/styles.css: the navbar svg margin rule.
- app/app/_lib/actions.js: the existing `contactAction` and other actions after the new import.
- app/app/_lib/zodSchemas.js: schema cases for valid input, missing name, empty phone, and invalid ratings (0, 6, 3.5, none).
- en.js and it.js: key parity (`i18n.test.js`) and `navbar.reviews`.
- `/reviews` page: newest-first order, and the list refreshing after submit via `revalidatePath`.
