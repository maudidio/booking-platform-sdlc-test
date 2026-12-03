# Technical design: Add a "Reviews" item to the navbar menu (no link yet)

## 1. Overview
Add a non-clickable "Reviews" placeholder `<li>` to the main navbar, between "Contact Us" and the Guest Area item, as a placeholder for a future reviews page. The label is localised (en "Reviews", it "Recensioni"). No page, route, href or navigation is added.

## 2. Architecture changes
None at system level. One new static list item in the client component `Navbar`, two new dictionary keys, and one small CSS rule so the plain-text item matches the colour of the link items.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/_ui/Navbar.jsx | MODIFY | Add `<li><span className="menu-item-placeholder">{dict.reviews}</span></li>` after the Contact `<li>` and before the Guest Area `<li>` (file read in this run). |
| app/_lib/i18n/dictionaries/en.js | MODIFY | Add `reviews: "Reviews"` to `navbar` (file seen in search hit). |
| app/_lib/i18n/dictionaries/it.js | MODIFY | Add `reviews: "Recensioni"` to `navbar` (file seen in search hit). |
| app/app/styles.css | MODIFY | `.navbar ul a` sets colour #161616 only for anchors (search hit); a span would not get it. Add a rule for the placeholder span. |
| app/_lib/i18n/__tests__/i18n.test.js | MODIFY | Add tests for the `reviews` key values and en/it navbar key parity (AC-2, AC-4). |
| app/_ui/__tests__/navbar-reviews.test.js | CREATE | Static source test of Navbar.jsx (node:test cannot render JSX): AC-1, AC-3. |

Note on the styles.css path: in the target repo the global stylesheet is the file shown by search as `app/styles.css` (work-dir path `app/app/styles.css`). The Coder uses that file.

### 3b. Candidates to confirm
None.

## 4. Implementation plan
1. en.js: in `navbar`, add `reviews: "Reviews",` after `contact`/`guestArea` (key order is irrelevant; keep it next to `contact`). Do not change other keys.
2. it.js: add `reviews: "Recensioni",` at the same position. Both files must keep identical keys.
3. Navbar.jsx: insert directly after the closing `</li>` of the Contact item and before the Guest Area `<li>`:
   ```jsx
   <li>
     <span className="menu-item-placeholder">{dict.reviews}</span>
   </li>
   ```
   No `Link`, no `<a>`, no `href`, no `onClick`, no router call, no `tabIndex`/`role`.
4. styles.css: after the `.navbar ul a:hover, .navbar ul a.active` rule add:
   ```css
   .navbar ul .menu-item-placeholder {
     color: #161616;
     cursor: default;
   }
   ```
   Uppercase, weight and gap come from `header nav ul` and are inherited. No hover/active rule.
5. Tests as in section 8.

## 5. Data model changes
None.

## 6. API design
No endpoints and no client calls. Nothing is routed; the item makes no request.

## 7. Error handling
No new error paths. If `dict.reviews` were missing, React renders an empty span; the parity test (AC-4) guards against this.

## 8. Testing strategy
Test command: `node --test "app/**/__tests__/*.test.js"`.
- i18n.test.js (Tester, MODIFY): `dictionaries.en.navbar.reviews === "Reviews"` (AC-1); `dictionaries.it.navbar.reviews === "Recensioni"` (AC-2); `Object.keys(en.navbar)` equals `Object.keys(it.navbar)` sorted (AC-4). Existing tests must stay green.
- navbar-reviews.test.js (Tester, CREATE): read `_ui/Navbar.jsx` as text and assert: (a) `dict.reviews` appears after `dict.contact` and before `dict.guestArea` (AC-1); (b) the `<li>` containing `dict.reviews` has no `<Link`, `<a `, `href` or `onClick` (AC-3); (c) no "/reviews" string in the file (AC-3).
- AC-3 "URL does not change" follows from the absence of any link/handler; covered by (b) and (c).

## 9. Environment variables
None.

## 10. Risks and mitigations
- Mobile menu (`show-menu`) is a column; the new `<li>` inherits the same layout, so no change needed.
- The span is not focusable, so it is skipped by keyboard. This is intended: it is not an interactive control, and a fake tab stop would mislead users.
- Dictionary drift between en/it: parity test.

## 11. Guidelines consulted
- search_restricted (no domain): "navbar menu UI guidelines", "i18n translations wording accessibility testing", "menu ordering icons labels accessibility": no results.
- kb-testing (GitHub, project rule source) `index.md` then `guidelines.md` (Homepage Development Guidelines), applies to navigation changes:
  - Rule 1 Alphabetical menu ordering: DEVIATION. The existing menu (Home, Rooms, Contact Us, Guest Area) is not alphabetical, and intent.md fixes the position after Contact Us and before Guest Area. The design follows intent.md; flag for review/follow-up.
  - Rule 2 Menu item icons: DEVIATION. Existing items have no icons and intent.md requires matching them. No icon added; flag for review.
  - Rule 3 Consistent presentation: applies; same `li`, inherited typography/gap, same colour via the new CSS rule.
  - Rule 4 Clear labels: applies; short labels "Reviews"/"Recensioni".
  - Rule 5 Responsive layout: applies; item lives in the existing responsive `ul`.
  - Rule 6 Accessibility: applies in part; text is the label (no icon-only). Item is non-interactive so not keyboard-focusable by design.
- Repository convention applied: en.js/it.js must keep identical keys (header comments).
- recall: earlier WhatsApp run confirmed the dictionary parity convention.

## 11. Out of scope
Reviews page/route/data, footer entry, adding the link later, hover/active state, icons, reordering the menu.
