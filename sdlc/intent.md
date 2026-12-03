# Add a "Reviews" item to the navbar menu (no link yet)

### Goal

Add a "Reviews" entry to the main navigation menu, as a placeholder for a future reviews page where people's reviews will be listed. The reviews page does not exist yet, so the item must not link anywhere.

### Scope

- In `app/_ui/Navbar.jsx` (snapshot caf44468cf), add a new `<li>` for Reviews in the main nav list, after "Contact Us" and before the Guest Area item. It is rendered as plain text (for example a `<span>`), not a `Link` and not an `<a>`, with no `href`.
- Add a `reviews` key to the `navbar` section of both `app/_lib/i18n/dictionaries/en.js` ("Reviews") and `app/_lib/i18n/dictionaries/it.js` ("Recensioni"). Both files must keep identical keys.
- The item's text color and spacing match the other menu items. It needs no hover or active state.

### Constraints

- Do not create the reviews page or route, and do not add any href, onClick navigation or router push.
- Do not change the footer, other menu items, or existing dictionary keys.
- Clicking the item must not navigate or change the URL.
- Existing i18n tests (`app/_lib/i18n/__tests__/i18n.test.js`) must keep passing.

### Acceptance criteria

- AC-1: Given the English locale, When any page renders the navbar, Then a "Reviews" item appears in the menu after "Contact Us".
- AC-2: Given the Italian locale, When any page renders the navbar, Then the item shows "Recensioni".
- AC-3: Given the navbar is rendered, When the Reviews item is inspected or clicked, Then it has no href or anchor element and the URL does not change.
- AC-4: Given en.js and it.js, When the i18n tests run, Then they pass with the same `navbar` keys in both dictionaries.

### Non-goals

- Building the reviews page, its data, or any review listing.
- Adding the item to the footer.
- Adding the link once the page exists (separate future story).
