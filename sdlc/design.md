# Technical design: "Reviews" placeholder item in the navbar

## 1. Overview
Add a non-interactive "Reviews" entry to the main navigation as a placeholder for a future reviews page. It is plain text (a `<span>`), has no link, and is translated (en "Reviews", it "Recensioni"). The reviews page and the future link are out of scope.

## 2. Architecture changes
None at system level. One new `<li>` in the existing client component `Navbar`, two new dictionary keys, one small CSS rule so the text matches the link colour.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/_ui/Navbar.jsx | MODIFY | Menu is a hard-coded list of `<li>` with `Link` (file read). Add the Reviews `<li><span>` after Contact Us, before the Guest Area `<li>`. |
| app/_lib/i18n/dictionaries/en.js | MODIFY | Add `navbar.reviews: "Reviews"` (file read). |
| app/_lib/i18n/dictionaries/it.js | MODIFY | Add `navbar.reviews: "Recensioni"` (file read). |
| app/styles.css | MODIFY | Colour is only set on `.navbar ul a` (search hit and file read), so a `<span>` would not inherit the link colour. Add a rule for the span. |
| app/_lib/i18n/__tests__/navbar-reviews.test.js | CREATE (Tester) | Covers AC-1..AC-4 (dictionary values, key parity, Navbar.jsx source has no href/Link on the item, order). |

Note: paths are relative to the target repo root, which is checked out under `app/` in the work dir (so `app/_ui/Navbar.jsx` is `app/app/_ui/Navbar.jsx` there).

### 3b. Candidates to confirm
None.

## 4. Implementation plan
1. en.js: in `navbar`, add `reviews: "Reviews",` (after `contact`). Do not change other keys.
2. it.js: in `navbar`, add `reviews: "Recensioni",` in the same position.
3. Navbar.jsx: between the Contact `<li>` and the `<li>` containing the GuestDropdown/Guest Area link, insert:
   ```jsx
   <li>
     <span className="nav-placeholder">{dict.reviews}</span>
   </li>
   ```
   No `Link`, no `<a>`, no `href`, no `onClick`, no router usage, no `tabIndex`/`role` (it is not interactive).
4. styles.css: after the `.navbar ul a:hover, .navbar ul a.active` rule add:
   ```css
   .navbar ul .nav-placeholder {
     color: #161616;
     cursor: default;
   }
   ```
   No hover/active rule. Spacing comes from the existing `ul` gap and `li` rules; uppercase and weight are inherited from `header nav ul`.

## 5. Data model changes
None.

## 6. API design
No endpoints or client calls are added or changed. No routing configuration changes. No probes are needed.

## 7. Error handling
Not applicable. If `dict.reviews` were missing the span would render empty; the parity test prevents this.

## 8. Testing strategy
New file `navbar-reviews.test.js` (node:test, run by `node --test "app/**/__tests__/*.test.js"`):
- AC-1: `en.navbar.reviews === "Reviews"`; in Navbar.jsx source the `dict.reviews` occurrence is after `dict.contact` and before `dict.guestArea`.
- AC-2: `it.navbar.reviews === "Recensioni"`.
- AC-3: the `<li>` containing `dict.reviews` has no `<Link`, `<a`, `href`, `onClick` (source check on that `<li>` block); no reviews route file exists.
- AC-4: key parity of `navbar` between en and it; existing i18n.test.js still passes (parity and non-empty-string tests).

## 9. Environment variables
None.

## 10. Risks and mitigations
- Colour mismatch: span has no `a` colour rule. Mitigated by the CSS rule in step 4.
- Guideline deviations, see section 11.

## 11. Guidelines consulted
- search_restricted (no domain): "navigation menu UI guidelines", "accessibility, i18n wording and testing rules": no results.
- recall "navbar i18n conventions": earlier run confirms en/it parity convention (project convention).
- kb-testing (project rule) `index.md` -> `guidelines.md` "Homepage Development Guidelines" (navigation change, so applies):
  - G1 Alphabetical ordering: deviation. The intent explicitly requires the position after "Contact Us" and before Guest Area, and the existing menu is already not alphabetical. Follow the intent; flag for review.
  - G2 Menu item icons: deviation. The intent requires plain text and existing items have no icons. Flag for review; an icon can be added with the future link story.
  - G3 Consistent presentation: applies; same colour, spacing, typography via existing styles and the new CSS rule.
  - G4 Clear labels: applies; short labels "Reviews"/"Recensioni".
  - G5 Responsive: applies; the item sits in the existing responsive `ul`.
  - G6 Accessibility: applies; the item is non-interactive text, so it is intentionally not focusable; the label is text, not an icon.
- `overview.txt` (reference) not needed.
- Repository convention: en.js/it.js header comments require identical keys.

## 11. Out of scope
Reviews page/route, data, listing, footer item, the link, icons, hover/active state, reordering existing items.
