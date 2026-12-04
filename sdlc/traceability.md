### Criterion traceability

| Criterion | Probe(s) | Test file(s) | Status |
|---|---|---|---|
| **AC-1** Given the home page, When the user looks at the navbar, Then a "Reviews" item is | - | app/app/_lib/__tests__/reviewSchema.test.js | test-linked |
| **AC-2** Given the Reviews page, When it loads, Then the form (name, phone, message, 1-5  | - | app/app/_lib/__tests__/reviewSchema.test.js | test-linked |
| **AC-3** Given the form with an empty name, When the user submits, Then the review is not | - | app/app/_lib/__tests__/reviewSchema.test.js | test-linked |
| **AC-4** Given name, rating and message are filled and phone is empty, When the user subm | - | app/app/_lib/__tests__/reviewSchema.test.js | test-linked |
| **AC-5** Given several reviews exist, When the page loads, Then they are ordered newest f | - | - | UNCOVERED |
| **AC-6** Given a rating outside 1-5 or none selected, When the user submits, Then the rev | - | app/app/_lib/__tests__/reviewSchema.test.js | test-linked |
| **AC-7** Given the schema unit tests, When `node --test` runs, Then they cover valid inpu | - | app/app/_lib/__tests__/reviewSchema.test.js | test-linked |

⚠️ Not covered by any probe or test: AC-5.

Test-linked criteria pass or fail with the suite: PASS
