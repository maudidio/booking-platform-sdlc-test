# Code review

## Verdict
REJECTED

## Summary
The reviews page, form, list, schema, data module, action and en/it dictionaries match the design. However, app/app/_ui/Navbar.jsx on disk is still the ORIGINAL file: it has no Reviews item, no icons, no sorted order and no shared items.map render path, although build-summary.md claims all of this was done. AC-1 (Reviews navbar item linking to /reviews) is therefore not met, and the guideline-driven navbar rework (G1 alphabetical, G2 icons, G3 consistent presentation) is absent. Runtime check was SKIPPED, so nothing was verified at runtime. Company guidelines were not re-read in this pass; the findings rely on the design section 11 summary.

## Findings
| Severity | File | Line / area | Issue | Suggested fix |
|---|---|---|---|---|
| critical | app/app/_ui/Navbar.jsx | whole file | File is unchanged: only Home, Rooms, Contact, Guest Area hard-coded `<li>`s, no Reviews link to `/reviews`, no FontAwesome icons (faBed, faEnvelope, faHouse, faStar, faUser not imported), no alphabetical sort via localeCompare. Violates AC-1 and design step 7; build summary claim is inaccurate. | Re-apply the Navbar rework: items array {key,label,href,icon,active}, sort with `label.localeCompare(other, locale)`, render `<FontAwesomeIcon aria-hidden="true"/>` + label in each Link, keep GuestDropdown in the Guest Area slot when `user` is set, Reviews active when `pathname.startsWith("/reviews")`. Verify the file after writing. |
| minor | app/app/_lib/supabase/reviews.js | error logging | Uses console.log for errors (consistent with inbox.js). | Optional: console.error. |
| minor | app/app/reviews/_components/ReviewForm/index.jsx | useEffect | Shows a toast.error and an inline error for the same state; fine but duplicated feedback. | Optional. |

## Checklist
- [ ] Implementation matches the design exactly (Navbar missing)
- [ ] All endpoints, parameters, and response shapes are correct (page/action OK; navbar link missing)
- [x] All error cases are handled as specified in design section 7 (as far as the visible code shows)
- [x] No silent failures or swallowed exceptions
- [x] All inputs are validated before use (reviewSchema)
- [x] Passwords/secrets are never logged or returned
- [x] Authentication not required by design (public page)
- [x] No string-interpolated DB queries
- [x] No sensitive data in error messages (to the extent visible)
- [x] Code matches existing style
- [x] No dead code
- [x] Type annotations N/A (JS)
- [ ] Coder only modified files listed in the design scope and the build summary is accurate (Navbar claim false)

## Regression risk areas
- app/app/_ui/Navbar.jsx: once reworked, verify menu order per locale (en and it), icons, active state, mobile toggle and GuestDropdown.
- app/app/_lib/actions.js: createReviewAction plus existing actions (shared file).
- app/app/_lib/zodSchemas.js: reviewSchema must remain pure; existing schemas unchanged.
- en.js/it.js key parity (i18n.test.js).
