# Technical design: Feedback button in the top main menu

## 1. Overview
Add one no-op "Feedback" button to the top main menu (`Navbar`). No behaviour, no navigation, no backend. The label is localised (en/it) via the existing i18n dictionaries.

## 2. Architecture changes
None at system level. One new `<li><button>` inside the existing `<nav><ul>` of `Navbar`, one new dictionary key `navbar.feedback` in both languages, and a small CSS rule so the button looks like the neighbouring links.

Assumption: the main menu is `app/_ui/Navbar.jsx` (rendered once in `app/layout.js`, so it appears on every page). Position: after "Contact Us", before the Guest Area/GuestDropdown item, so existing items keep their relative order.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/_ui/Navbar.jsx | MODIFY | Menu `<ul>` with Link items seen (read file); insert feedback `<li><button>` |
| app/_lib/i18n/dictionaries/en.js | MODIFY | Add `navbar.feedback: "Feedback"` (read file; header requires key parity) |
| app/_lib/i18n/dictionaries/it.js | MODIFY | Add `navbar.feedback: "Feedback"` (read file; same keys as en.js) |
| app/styles.css | MODIFY | `.navbar ul a` rules style only anchors (search hit); add equivalent rule for the button |
| app/_lib/i18n/__tests__/i18n.test.js | MODIFY | Add tests for the new key (read file; Tester) |

Paths are relative to the target repo root (in the work dir they are under `app/`, e.g. `app/_ui/Navbar.jsx` is `app/app/_ui/Navbar.jsx`).

### 3b. Candidates to confirm
None.

## 4. Implementation plan
1. en.js: in `navbar`, add `feedback: "Feedback",`. it.js: add `feedback: "Feedback",` (the term is commonly kept in Italian; same key required).
2. Navbar.jsx: after the Contact `<li>` and before the user/guestArea `<li>`, add exactly:
```jsx
<li>
  <button type="button" className="navbar-feedback-button">
    {dict.feedback}
  </button>
</li>
```
   `type="button"` avoids form submission. There is deliberately NO onClick handler, so the click is a strict no-op (AC-2).
3. styles.css, in the HEADER section after `.navbar ul a:hover...`:
```css
.navbar ul button.navbar-feedback-button {
  font: inherit; text-transform: inherit; color: #161616;
  background: none; border: none; cursor: pointer;
  transition: all 150ms linear;
}
.navbar ul button.navbar-feedback-button:hover { color: #dc143c; }
```
4. Because the button is inside the existing `ul`, it follows the same collapse (hamburger) behaviour below 820px, satisfying AC-3.
5. Tests (section 8).

## 5. Data model changes
None.

## 6. API design
No endpoints and no client calls. Not applicable.

## 7. Error handling
No new error paths. A missing dictionary key would render an empty label; the parity and non-empty tests prevent this.

## 8. Testing strategy
In i18n.test.js (node:test):
- AC-1: `en.navbar.feedback === "Feedback"` and `it.navbar.feedback` is a non-empty string.
- AC-4: en/it navbar `home, rooms, contact, guestArea` values unchanged (existing tests plus parity test cover this).
- Existing parity and non-empty-string tests must stay green.
- AC-2 and AC-3 (no handler, inside collapsible `ul`) are verified by code review/static inspection of Navbar.jsx; no component test infrastructure exists in the test command.

## 9. Environment variables
None.

## 10. Risks and mitigations
- Global `ul, li {display:inline-block}` and default button styling could misalign: mitigated by `font: inherit` and no border/background.
- Dictionary key drift: parity test.

## 11. Guidelines consulted
None found. Queries run: search_restricted "UX guidelines buttons menu", "accessibility wording i18n labels" (no results). Repository conventions applied: i18n key parity (en.js/it.js header comments), reuse of existing navbar styling, native `<button type="button">` for accessibility.

## 11. Out of scope
Feedback form, modal, submission, storage, navigation target, permissions, other menus, GuestDropdown changes.
