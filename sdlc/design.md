# Technical design: Reviews page: filter reviews by text with a clear button

## 1. Overview
Visitors can narrow the list on `/reviews` by typing text that must appear in a review message. A "Clear filter" button empties the input. Filtering is client-side and uses a pure helper `filterReviews(reviews, query)`. Order is untouched: the server already returns newest first, and `Array.filter` preserves order.

## 2. Architecture changes
- New pure helper `app/_lib/filterReviews.js` (no imports, so it runs under `node --test`).
- New client component `ReviewsSection` owns the `query` state, renders the filter input and Clear button, computes `filterReviews(reviews, query)` and renders `ReviewList`.
- `page.js` (server component) keeps fetching all reviews with `getReviews()` and passes them to `ReviewsSection` instead of `ReviewList`.
- AC-4: `createReviewAction` already calls `revalidatePath("/reviews")`. The new `reviews` prop arrives from the server while the client state (`query`) is preserved, so the filter is re-applied to the new, newest-first list. A matching new review appears at the top. The form only resets its own fields, not the filter.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/_lib/filterReviews.js | CREATE | Pure helper `filterReviews(reviews, query)`. |
| app/_lib/__tests__/filterReviews.test.js | CREATE | Unit tests (AC-5), plus dictionary key parity checks for the new keys. Agent: Tester. |
| app/reviews/_components/ReviewsSection/index.jsx | CREATE | Client component: filter input, Clear button, filtered list (AC-1..AC-4). |
| app/reviews/_components/ReviewsSection/styles.module.css | CREATE | Styles for the filter row, matching ReviewForm input look. |
| app/reviews/_components/ReviewList/index.jsx | MODIFY | Hard-codes `dict.empty` for empty lists (read). Needs an `isFiltered` prop so zero results show `dict.noResults` instead of "No reviews yet". |
| app/reviews/page.js | MODIFY | Renders `<ReviewList .../>` (read); replace with `<ReviewsSection reviews dict />`. |
| app/_lib/i18n/dictionaries/en.js | MODIFY | Add keys to `reviews` (read). |
| app/_lib/i18n/dictionaries/it.js | MODIFY | Same keys in Italian (read; the files must keep identical keys). |

(Paths are relative to the target repo root `app/`.)

### 3b. Candidates to confirm
None.

## 4. Implementation plan
1. `filterReviews.js`: `export function filterReviews(reviews, query)`.
   - If `reviews` is not an array, return `[]`.
   - `const q = typeof query === "string" ? query.trim().toLowerCase() : ""`.
   - If `q === ""`, return `reviews`.
   - Otherwise return `reviews.filter(r => typeof r?.message === "string" && r.message.toLowerCase().includes(q))`.
   - Do not sort, mutate or copy-reorder.
   - Use plain ESM, no imports.
2. Dictionary keys, added to `reviews` in both en.js and it.js:
   - `filterLabel`: en "Filter reviews by text" / it "Filtra le recensioni per testo"
   - `filterPlaceholder`: en "Search in reviews..." / it "Cerca nelle recensioni..."
   - `clearFilter`: en "Clear filter" / it "Cancella filtro"
   - `noResults`: en "No reviews found" / it "Nessuna recensione trovata"
3. `ReviewsSection/index.jsx`:
   - `"use client"`; props `{ reviews, dict }`.
   - `const [query, setQuery] = useState("")`, `const filtered = filterReviews(reviews, query)`, `const isFiltered = query.trim() !== ""`.
   - Render a `<div className={styles.filter}>` with:
     - `<label htmlFor="review-filter">{dict.filterLabel}</label>`
     - `<input id="review-filter" type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder={dict.filterPlaceholder} />`
     - `<button type="button" onClick={() => setQuery("")} disabled={query === ""}>{dict.clearFilter}</button>`
   - Then render `<ReviewList reviews={filtered} dict={dict} isFiltered={isFiltered} />`.
   - Import `filterReviews` via the relative path `../../../_lib/filterReviews` or the `@/app/_lib/filterReviews` alias, which the repo already uses.
   - The filter row is a plain `div`, not a `form`, so Enter does not submit anything.
4. `ReviewList`: add the prop `isFiltered`. In the empty branch render `<p>{isFiltered ? dict.noResults : dict.empty}</p>`. Add `role="status"` to that paragraph only for the filtered case, so screen readers announce the change.
5. `page.js`: replace the `ReviewList` import with `ReviewsSection`. Render `<ReviewsSection reviews={reviews} dict={dict.reviews} />` after `ReviewForm`.
6. CSS: `.filter` is a flex row with gap 12px, `max-width: 640px`, `margin: 0 auto 16px`, and `flex-wrap: wrap`. The input is `flex: 1`, with the same border and focus style as ReviewForm inputs (`font-size 18px`, `outline 1px solid #ddd`, padding `12px 16px`). The button has a visible focus style and a disabled style. The label is displayed as a block above the row, or `width: 100%`.

## 5. Data model changes
None. No server-side search.

## 6. API design
No new or changed endpoints or client network calls. The filter runs in the browser on data already delivered by the server render. The existing server action `createReviewAction` is unchanged. No probes are needed.

## 7. Error handling
- Non-array `reviews` or non-string `query` in the helper is handled defensively (see step 1). The helper does not throw.
- No new HTTP errors.
- No match: the "No reviews found" message (AC-3).

## 8. Testing strategy
The test file is `app/_lib/__tests__/filterReviews.test.js` (`node:test` + `node:assert`, same style as existing tests). Fixture: reviews with ids 3, 2, 1, newest first, with messages such as "Great cost for value", "COST was fair", "Lovely view".
- AC-1 match: query "cost" returns only the two matching reviews.
- AC-1 case-insensitivity: query "COST", "CoSt" and "cost" give the same result.
- Order: the filtered result keeps the input order, and the input array is not mutated. This supports AC-4.
- AC-5 empty query: "", "   ", `undefined` and `null` return all reviews.
- AC-5 no match: query "zzz" returns `[]`.
- Surrounding whitespace is trimmed: "  cost " matches.
- Reviews without a string message are skipped, and a non-array input returns `[]`.
- Dictionary parity: `en.reviews` and `it.reviews` have identical key sets, and the four new keys are non-empty strings.
- AC-2, AC-3 and AC-4 are UI behaviour. The Tester adds static source checks in the same file (the pattern of whatsapp.test.js), because no DOM test infrastructure exists:
  - `ReviewsSection` source contains `setQuery("")` in the clear button handler and `type="button"`.
  - It calls `filterReviews(`.
  - `ReviewList` uses `dict.noResults`.
  - `page.js` renders `ReviewsSection`.
- AC-4 is covered by design (the query state persists across `revalidatePath`, and the helper preserves order), plus a manual check.

## 9. Environment variables
None.

## 10. Risks and mitigations
- Risk: `ReviewList` becomes a client module because it is imported by a client component. Mitigation: it uses no server-only APIs, so it is safe.
- Risk: the filter does not apply after a new review is submitted. Mitigation: the state lives in a component that stays mounted across server re-renders, and it filters the incoming `reviews` prop on every render.
- Risk: dictionary key drift between en and it. Mitigation: the parity test above.
- Dependency: the Reviews page story is already merged (the files exist).

## 11. Guidelines consulted
- search_restricted (queries: "UI guidelines input button clear filter", "testing accessibility wording i18n", "form input labels accessibility responsive"): no results.
- kb-testing `index.md`: read. It lists only `guidelines.md` (Homepage Development Guidelines, a project rule) and `overview.txt` (reference).
- kb-testing `guidelines.md`: not applicable as written, because the rules cover homepage menus and the reviews page is not on the homepage. As a general reference, rule 6 (accessibility: keyboard accessible, not icon-only) and rule 5 (responsive layout) are applied by using a labelled input, a text button and a wrapping flex layout.
- Project convention (repo): en.js and it.js must keep identical keys (applied).

## 12. Out of scope
Filtering by name or rating, server-side search or pagination, sort options or sort changes, persisting the filter in the URL, debouncing.
