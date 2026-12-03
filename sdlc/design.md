# Technical design: "Reviews" placeholder item in the navbar menu

## 1. Overview
Add a non-navigating "Reviews" entry to the main navigation as a placeholder for a future reviews page. It is plain text (a `<span>`), has no link, and is translated through the existing i18n dictionaries (en: "Reviews", it: "Recensioni"). No page, route or data is created.

## 2. Architecture changes
None at system level. One new `<li>` in the client component `Navbar`, one new dictionary key `navbar.reviews` in each locale, and one small CSS rule so the text colour matches the link items (the existing rule `.navbar ul a { color: #161616 }` only targets anchors, so a bare span would inherit the default colour).

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/_ui/Navbar.jsx | MODIFY | Read in full: add the `<li>` after the Contact Us `<li>` and before the Guest Area `<li>`. |
| app/_lib/i18n/dictionaries/en.js | MODIFY | Read in full: add `reviews: "Reviews"` to `navbar`. |
| app/_lib/i18n/dictionaries/it.js | MODIFY | Read in full: add `reviews: "Recensioni"` to `navbar`. |
| app/styles.css | MODIFY | Seen in search hit: `.navbar ul a` sets colour #161616 and hover/active colour, but spans are unstyled. Add a rule for the placeholder span. |
| app/_lib/i18n/__tests__/i18n.test.js | MODIFY | Read in full: add tests for the new key values (AC-2, AC-4) and a source check of Navbar.jsx (AC-1, AC-3). A parity test already exists. |

Paths are relative to the target repo root (checked out under `app/` in the work dir).

### 3b. Candidates to confirm
None.

## 4. Implementation plan
1. `en.js`: in `navbar`, add `reviews: "Reviews",` after `contact`. Do not change other keys.
2. `it.js`: in `navbar`, add `reviews: "Recensioni",` in the same position.
3. `Navbar.jsx`: between the Contact `<li>` and the Guest Area `<li>`, insert:
   ```jsx
   <li>
     <span className="menu-placeholder">{dict.reviews}</span>
   </li>
   ```
   No `Link`, `<a>`, `href`, `onClick`, router push, tabIndex or role. Nothing else in the file changes.
4. `styles.css`: after the `.navbar ul a:hover, .navbar ul a.active` rule add:
   ```css
   .navbar ul .menu-placeholder {
     color: #161616;
   }
   ```
   No hover/active/cursor styling. Spacing, uppercase and weight are inherited from `header nav ul` (gap 40px), so the item matches the others.
5. Tests as in section 8.

## 5. Data model changes
None.

## 6. API design
No endpoints and no client calls are added; the item performs no request. No probes are needed (a runtime check was not requested in the snapshot).

## 7. Error handling
Not applicable: static text. If `dict.reviews` were missing the item would render empty; the parity and non-empty-string tests guard against that.

## 8. Testing strategy
Run with `node --test "app/**/__tests__/*.test.js"`. Add to `app/_lib/i18n/__tests__/i18n.test.js`:
- AC-2: `dictionaries.en.navbar.reviews === "Reviews"` and `dictionaries.it.navbar.reviews === "Recensioni"`.
- AC-4: existing parity and non-empty tests pass unchanged; add an explicit assertion that both `navbar` objects have the `reviews` key and equal sorted key lists.
- AC-1: read `app/_ui/Navbar.jsx` with `fs` and assert `{dict.reviews}` appears after `{dict.contact}` and before `{dict.guestArea}`.
- AC-3: in the same source, assert the `<li>` containing `dict.reviews` has no `<a`, `Link`, `href` or `onClick`.
Existing tests must stay green. Colour match and no URL change on click are verified in review (no DOM test infrastructure exists).

## 9. Environment variables
None.

## 10. Risks and mitigations
- Guideline conflicts (section 11): the intent fixes the position and gives no icon; we follow the intent and flag the deviations.
- Colour mismatch if the CSS rule is omitted: mitigated by step 4.
- Mobile menu: the item is in the same `ul`, so it shows in the collapsed menu too. It does not call `setHideMenu` because it is not navigable.

## 11. Guidelines consulted
- search_restricted (no domain): "navbar menu UI guidelines", "i18n translations wording accessibility testing": no results.
- kb-testing (GitHub, project source) index.md, then guidelines.md "Homepage Development Guidelines" (project rules):
  - Rule 1 Alphabetical menu ordering: NOT met. The intent requires the position after Contact Us and before Guest Area. The existing menu (Home, Rooms, Contact Us, Guest Area) is not alphabetical either. Deviation flagged for review; reordering would break "do not change other menu items".
  - Rule 2 Menu item icons: NOT met. No icon is added: existing items have none, and adding one only to Reviews would break rule 3. Deviation flagged; icons for all items are a separate story.
  - Rule 3 Consistent presentation: applies; same list item, colour, gap and typography via the CSS rule.
  - Rule 4 Clear labels: applies; "Reviews"/"Recensioni" are short and descriptive.
  - Rule 5 Responsive layout: applies; the item lives in the existing responsive `ul`.
  - Rule 6 Accessibility: applies; the text is the label (no icon-only). The item is not interactive, so it is intentionally not focusable.
- Repository convention applied: en.js/it.js must keep identical keys.

## 12. Out of scope
Reviews page, route, data or listing; footer changes; adding the link later; hover/active state; icons; reordering menu items.
