# Technical design: "Reviews" placeholder item in the navbar

## 1. Overview
Add a non-clickable "Reviews" entry to the main navigation as a placeholder for a future reviews page. It is plain text (a `<span>`), with no link, no href and no navigation handler. The label is localized: "Reviews" (en) and "Recensioni" (it).

## 2. Architecture changes
None at system level. One new `<li>` in the Navbar component, one new i18n key (`navbar.reviews`) in both dictionaries, and one small CSS rule so the text matches the link color.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/_ui/Navbar.jsx | MODIFY | Add `<li><span className="nav-placeholder">{dict.reviews}</span></li>` after the Contact `<li>` and before the Guest Area `<li>` (file read; `dict` is the navbar section, e.g. `dict.contact`). |
| app/_lib/i18n/dictionaries/en.js | MODIFY | Add `reviews: "Reviews"` to `navbar` (file read). |
| app/_lib/i18n/dictionaries/it.js | MODIFY | Add `reviews: "Recensioni"` to `navbar` (file read). |
| app/styles.css | MODIFY | The only color rule is `.navbar ul a` (search hit, #161616); a span would not get it. Add a rule for the placeholder. |
| app/_lib/i18n/__tests__/navbar-reviews.test.js | CREATE | Tester: tests for AC-1..AC-4 (section 8). |

Paths are relative to the target repo root (which contains an `app/` source directory; on disk they live under `app/app/...`).

### 3b. Candidates to confirm
None.

## 4. Implementation plan
1. en.js: in `navbar`, add `reviews: "Reviews",` after `contact`. Do not change other keys.
2. it.js: in `navbar`, add `reviews: "Recensioni",` at the same position.
3. Navbar.jsx: between the Contact `<li>` and the `<li>` holding GuestDropdown/Guest Area link, insert:
```jsx
<li>
  <span className="nav-placeholder">{dict.reviews}</span>
</li>
```
No `Link`, no `<a>`, no `href`, no `onClick`, no router usage.
4. styles.css: after the `.navbar ul a:hover, .navbar ul a.active` rule add:
```css
.navbar ul .nav-placeholder {
  color: #161616;
  cursor: default;
}
```
No hover/active rule. Spacing comes from the existing `header nav ul { gap: 40px }`, so it matches the other items.

## 5. Data model changes
None.

## 6. API design
No endpoints or client calls; no server routing involved.

## 7. Error handling
Not applicable (static text). A missing key would render empty; the parity test guards against that.

## 8. Testing strategy
New file `app/_lib/i18n/__tests__/navbar-reviews.test.js` (node:test, same style as i18n.test.js):
- AC-1: `en.navbar.reviews === "Reviews"`; in the Navbar.jsx source (read as text), `dict.reviews` appears after `dict.contact` and before `dict.guestArea`.
- AC-2: `it.navbar.reviews === "Recensioni"`.
- AC-3: in the Navbar.jsx source, the `<li>` containing `dict.reviews` wraps a `<span>` and contains no `<a`, `Link`, `href` or `onClick`.
- AC-4: `navbar` key parity between en and it; existing i18n.test.js passes unchanged.
Run: `node --test "app/**/__tests__/*.test.js"` from `app/`.

## 9. Environment variables
None.

## 10. Risks and mitigations
- Span color differing from links: mitigated by the CSS rule.
- Mobile menu: item shows in the column list; clicking does nothing (no handler allowed).
- Existing i18n parity test: both dictionaries are edited together.

## 11. Guidelines consulted
- search_restricted (no domain): "navigation menu UI guidelines", "i18n translations accessibility wording": no results.
- recall "navbar i18n conventions": prior runs confirm the en.js/it.js parity rule and i18n.test.js parity test (project convention).
- kb-testing (GitHub): not queried beyond the above; no project rules found.

## 11. Out of scope
Reviews page/route, review data, footer entry, adding a link later, hover/active states.
