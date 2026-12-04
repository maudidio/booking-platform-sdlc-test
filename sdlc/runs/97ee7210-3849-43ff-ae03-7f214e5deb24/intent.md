# Reviews page: submit a review and see all customer reviews

### Goal

Let visitors submit a review and read other customers' reviews on one new "Reviews" page reachable from the main menu.

### Scope

- New route `/reviews` (app/reviews/page.js) with a form above a list of reviews.
- Form fields: name (mandatory), phone (optional), message, star rating 1-5.
- Zod schema `reviewSchema` in app/_lib/zodSchemas.js; server action to create a review; data access in app/_lib/supabase/reviews.js following app/_lib/supabase/inbox.js (table `reviews`: id, created_at, name, phone, message, rating).
- After a successful submit the review is stored and appears in the list below the form on the same page.
- List sorted by insert date, newest first. No sort controls.
- Add a "Reviews" item to the navbar (app/_ui/Navbar.jsx) linking to `/reviews`, with active state, plus `reviews` entries in the en and it dictionaries.

### Constraints

- Follow existing conventions (Next.js app router, CSS modules, i18n dictionaries in app/_lib/i18n/dictionaries).
- Validation lives in a pure, exported schema so it can be unit tested with `node --test` (app/**/__tests__/*.test.js).
- The `reviews` Supabase table must exist; include the SQL in the PR description.
- The indexed snapshot (caf44468cf) shows no Reviews menu item although the board lists a similar story as done; check the current Navbar and avoid duplicating it.
- Render review text as plain text.

### Acceptance criteria

- AC-1: Given the home page, When the user looks at the navbar, Then a "Reviews" item is shown and clicking it opens `/reviews`.
- AC-2: Given the Reviews page, When it loads, Then the form (name, phone, message, 1-5 star rating) is shown with existing reviews listed below it.
- AC-3: Given the form with an empty name, When the user submits, Then the review is not saved and a validation error is shown for name.
- AC-4: Given name, rating and message are filled and phone is empty, When the user submits, Then the review is saved and appears at the top of the list on the same page.
- AC-5: Given several reviews exist, When the page loads, Then they are ordered newest first.
- AC-6: Given a rating outside 1-5 or none selected, When the user submits, Then the review is rejected with an error.
- AC-7: Given the schema unit tests, When `node --test` runs, Then they cover valid input, missing name, optional phone and invalid rating.

### Non-goals

- Filtering reviews (separate story).
- Sorting options, editing, deleting or moderating reviews.
- Requiring authentication to submit.
