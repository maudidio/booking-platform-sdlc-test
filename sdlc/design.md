# Technical design: "Reviews" placeholder item in the navbar menu

## 1. Overview
Add a non-clickable "Reviews" entry to the main navbar, as a placeholder for a future reviews page. It is plain text (a `<span>`), has no link, and is translated (en "Reviews", it "Recensioni"). The item sits after "Contact Us" and before the Guest Area item.

## 2. Architecture changes
None at system level. One new `<li>` in `Navbar.jsx`, one new `navbar.reviews` key in each dictionary, one small CSS rule so the text color matches the link items. No new route, component or dependency.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/_ui/Navbar.jsx | MODIFY | Add `<li><span className="navbar-placeholder">{dict.reviews}</span></li>` between the Contact `<li>` and the Guest Area `<li>` (seen in file read). |
| app/_lib/i18n/dictionaries/en.js | MODIFY | Add `reviews: "Reviews"` to `navbar` (seen in search hit). |
| app/_lib/i18n/dictionaries/it.js | MODIFY | Add `reviews: "Recensioni"` to `navbar` (seen in search hit). |
| app/styles.css | MODIFY | Link color `#161616` is set only on `.navbar ul a`, so a `<span>` would not match. Add `.navbar ul .navbar-placeholder { color: #161616; }` right after the `.navbar ul a` rule (seen in search hit). No hover/active rule. |
| app/_lib/i18n/__tests__/i18n.test.js | MODIFY | Add tests for `navbar.reviews` in en and it, plus key parity of `navbar` (AC-2, AC-4). |
| app/_ui/__tests__/navbar-reviews.test.js | CREATE | Static source test for AC-1 and AC-3, because the test runner is `node --test` with no JSX renderer. |

Paths are relative to the target repo root; the Next.js source folder is `app/` inside it (work dir `app/app/...`).

### 3b. Candidates to confirm
None.

## 4. Implementation plan
1. `en.js`: in `navbar`, add `reviews: "Reviews",` (key order does not matter).
2. `it.js`: add `reviews: "Recensioni",` in the same place.
3. `Navbar.jsx`: after the Contact `<li>` and before the Guest Area `<li>`, insert:
   ```jsx
   <li>
     <span className="navbar-placeholder">{dict.reviews}</span>
   </li>
   ```
   No `Link`, `<a>`, `href`, `onClick`, router push, `role` or `tabIndex`. Do not touch the existing `{/* <li>About</li> */}` comment, other items, or the footer.
4. `styles.css`: add after the `.navbar ul a { ... }` rule:
   ```css
   .navbar ul .navbar-placeholder { color: #161616; }
   ```
   The `ul` already provides uppercase, weight 600 and `gap: 40px`, which the `<li>` inherits, so spacing and typography match.
5. Tests as in section 8.

## 5. Data model changes
None.

## 6. API design
No endpoints and no client calls. No server routing is involved.

## 7. Error handling
`dict.reviews` is defined in both dictionaries, so no fallback is needed. No new error paths.

## 8. Testing strategy
- i18n.test.js (modify): `en.navbar.reviews === "Reviews"`; `it.navbar.reviews === "Recensioni"` (AC-2); `Object.keys(en.navbar).sort()` deep-equals `Object.keys(it.navbar).sort()` (AC-4). All existing tests must keep passing.
- navbar-reviews.test.js (create, node:test, reads `Navbar.jsx` as text):
  - AC-1: `{dict.reviews}` appears after `dict.contact` and before `dict.guestArea` in the source.
  - AC-3: the `<li>` containing `dict.reviews` has no `<Link`, `<a`, `href` or `onClick`, and uses `<span`.
- Manual: in the browser, click the item on desktop and mobile; the URL does not change.

## 9. Environment variables
None.

## 10. Risks and mitigations
- Company guideline conflicts (see section 11): the intent fixes the position and plain-text form, so the design follows the intent and flags the deviations for review.
- On mobile the menu does not close when the placeholder is tapped. Accepted, since the intent forbids onClick behavior.
- A non-interactive item is not keyboard focusable. Acceptable for plain text.

## 11. Guidelines consulted
- search_restricted (no domain): "navbar menu UI guidelines", "i18n translations wording accessibility testing": no results.
- kb-testing (GitHub, project rule source) index.md, then guidelines.md "Homepage Development Guidelines":
  - Rule 1 Alphabetical ordering: DEVIATION. The existing menu (Home, Rooms, Contact Us, Guest Area) is already not alphabetical, and the intent mandates the position after Contact Us. Reordering is out of scope. Flag for review.
  - Rule 2 Menu item icons: DEVIATION. The intent requires plain text and no changes to other items, and existing items have no icons. Flag for review; a follow-up story can add icons.
  - Rule 3 Consistent presentation: applies; same typography and color via the `ul` styles and the new CSS rule.
  - Rule 4 Clear labels: applies; short label "Reviews" / "Recensioni".
  - Rule 5 Responsive: applies; the item lives in the same `ul`, which is responsive.
  - Rule 6 Accessibility: partially applies; the label is text, not icon-only. The item is not interactive, so it is not keyboard focusable.
- Repository convention applied: en.js and it.js must keep identical keys (file header comments).
- overview.txt (reference): not needed.

## 11. Out of scope
Reviews page, route or data; footer changes; adding a link later; icons; reordering menu items; hover or active states.
