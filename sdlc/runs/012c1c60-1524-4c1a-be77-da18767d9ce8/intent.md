# Reviews page: filter reviews by text with a clear button

### Goal

Let visitors narrow the reviews list by typing a string that must appear in the review message.

### Scope

- Add a filter text input and a "Clear filter" button on `/reviews` above the list.
- Pure helper `filterReviews(reviews, query)` in app/_lib (case-insensitive substring match on message; empty or whitespace query returns all), with unit tests.
- Keep newest-first order when filtered.
- Add en and it dictionary strings.

### Constraints

- Depends on the Reviews page story being merged.
- Helper must be pure so it runs under `node --test`.
- No sort options.

### Acceptance criteria

- AC-1: Given reviews exist, When the user types "cost" in the filter, Then only reviews whose message contains "cost" (case-insensitive) are shown.
- AC-2: Given a filter is applied, When the user clicks "Clear filter", Then the input is emptied and all reviews are shown.
- AC-3: Given a filter matches no review, When the list renders, Then a "no reviews found" message is shown.
- AC-4: Given a filter is active, When the user submits a new matching review, Then it appears at the top of the filtered list.
- AC-5: Given the unit tests, When `node --test` runs, Then they cover match, case-insensitivity, empty query and no match.

### Non-goals

- Filtering by name or rating.
- Server-side search or pagination.
- Changing the sort order.
