# Technical design: "Reviews" item in the navbar menu (no link yet)

## 1. Overview
Add a non-clickable "Reviews" entry to the main navigation as a placeholder for a future reviews page. It is plain text (a `<span>`), has no href, anchor, onClick or router push. The label is localised (en "Reviews", it "Recensioni") through the existing i18n dictionaries.

## 2. Architecture changes
None at system level. One new `<li>` in the existing client component `Navbar` and one new key `navbar.reviews` in each dictionary. The `dict` prop already passes the whole `navbar` section to `Navbar`, so no wiring changes are needed.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/_ui/Navbar.jsx | MODIFY | Read in this run: main `<ul>` has Home, Rooms, Contact (`dict.contact`), then the Guest Area `<li>`. Insert the Reviews `<li>` between Contact and Guest Area. |
| app/_lib/i18n/dictionaries/en.js | MODIFY | Read in this run: `navbar` section lacks `reviews`. Add `reviews: "Reviews"`. |
| app/_lib/i18n/dictionaries/it.js | MODIFY | Read in this run: `navbar` section lacks `reviews`. Add `reviews: "Recensioni"`. |
| app/_lib/i18n/__tests__/i18n.test.js | MODIFY | Read in this run: has parity test but no assertions on the new key. Add AC-2 and AC-4 value assertions (existing tests unchanged). |
| app/_ui/__tests__/navbar-reviews.test.js | CREATE | Static source test for AC-1 and AC-3 (Navbar.jsx is JSX and cannot be imported by `node --test`): read the file text and check the Reviews item. |

### 3b. Candidates to confirm
- `app/app/styles.css` (not read). Menu text color and spacing are probably set by a selector such as `.navbar ul li a`. If a `<span>` does not inherit the same color and spacing, the Coder adds a minimal rule so the span matches the links. Search for: `.navbar`, `nav ul li a`, `header-items`. Change only if the span would otherwise look different. No hover or active styles.

## 4. Implementation plan
1. In `en.js` add `reviews: "Reviews",` to `navbar`, after `contact`. Do not change other keys or sections.
2. In `it.js` add `reviews: "Recensioni",` to `navbar` at the same position.
3. In `Navbar.jsx`, between the Contact `<li>` and the Guest Area `<li>`, add:
   ```jsx
   <li>
     <span>{dict.reviews}</span>
   </li>
   ```
   No `Link`, no `<a>`, no `href`, no `onClick`, no `active` class logic. Do not touch the footer or other items.
4. Check styles.css per 3b; match the text color and spacing of the other items.
5. Tests per section 8.

## 5. Data model changes
None.

## 6. API design
No endpoints and no client-side network calls are added. Nothing is routed. No probes are needed.

## 7. Error handling
Not applicable: static text. If `dict.reviews` were missing it would render empty; the parity test prevents this.

## 8. Testing strategy
- i18n.test.js (Tester): `en.navbar.reviews === "Reviews"` (AC-1 text); `it.navbar.reviews === "Recensioni"` (AC-2); the existing parity test (`collectKeys(en)` equals `collectKeys(it)`) passes (AC-4); all values non-empty (existing test).
- navbar-reviews.test.js (Tester), reading `app/_ui/Navbar.jsx` as text:
  - AC-1: `dict.reviews` appears after `dict.contact` and before `dict.guestArea` in the source.
  - AC-3: the `<li>` containing `dict.reviews` contains no `<a`, `<Link`, `href`, `onClick` or `router.push`.
  - AC-3: no `app/app/reviews` directory/route is created.
- Run the existing suite `node --test "app/**/__tests__/*.test.js"` from `app/`.

## 9. Environment variables
None.

## 10. Risks and mitigations
- Span styled differently from links: handled by candidate 3b.
- Mobile menu: the item sits inside the same `<ul>`, so it shows and hides with the menu. Clicking does not close the menu (no onClick), which is acceptable.
- Screen readers read it as plain text, not a link. Correct for a placeholder.
- Dictionary drift: both files edited together, parity test covers it.

## 11. Guidelines consulted
- search_restricted (no domain): "navigation menu UI guidelines", "i18n translations wording accessibility testing": no results. None found.
- recall "navbar i18n conventions": a previous run (WhatsApp button) applied the en.js/it.js parity rule and found no guidelines. Project rule applied: en.js and it.js must keep identical keys (header comments in both files).
- kb-testing (GitHub) was not queried; nothing there is indicated as project-specific for this change.

## 12. Out of scope
Reviews page, route, data or listing; footer entry; adding the link later; hover or active states; changing existing keys or menu items.
