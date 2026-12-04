import test from "node:test";
import assert from "node:assert";
import { readFile } from "node:fs/promises";
import { filterReviews } from "../filterReviews.js";
import en from "../i18n/dictionaries/en.js";
import it from "../i18n/dictionaries/it.js";

// Reads a source file relative to this test file (app/app/_lib/__tests__/).
const readSource = (relativePath) =>
  readFile(new URL(relativePath, import.meta.url), "utf8");

// Newest first, as the server returns them.
const makeReviews = () => [
  { id: 3, name: "Ann", message: "Great cost for value" },
  { id: 2, name: "Bob", message: "COST was fair" },
  { id: 1, name: "Cy", message: "Lovely view" },
];

const ids = (list) => list.map((r) => r.id);

// ============================================================================
// AC-1 / AC-5: match and case-insensitivity
// ============================================================================

test("AC-1 AC-5: query 'cost' returns only the two matching reviews", () => {
  assert.deepStrictEqual(ids(filterReviews(makeReviews(), "cost")), [3, 2]);
});

test("AC-1 AC-5: 'COST', 'CoSt' and 'cost' give the same result", () => {
  const reviews = makeReviews();
  const lower = ids(filterReviews(reviews, "cost"));
  assert.deepStrictEqual(ids(filterReviews(reviews, "COST")), lower);
  assert.deepStrictEqual(ids(filterReviews(reviews, "CoSt")), lower);
});

test("AC-1: surrounding whitespace in the query is trimmed", () => {
  assert.deepStrictEqual(ids(filterReviews(makeReviews(), "  cost ")), [3, 2]);
});

test("AC-1: substring match inside a word works", () => {
  assert.deepStrictEqual(ids(filterReviews(makeReviews(), "ovel")), [1]);
});

// ============================================================================
// AC-4: order preserved, input not mutated
// ============================================================================

test("AC-4: filtered result keeps input order and does not mutate input", () => {
  const reviews = makeReviews();
  const snapshot = JSON.stringify(reviews);
  const result = filterReviews(reviews, "cost");
  assert.deepStrictEqual(ids(result), [3, 2]);
  assert.strictEqual(JSON.stringify(reviews), snapshot);
  assert.strictEqual(reviews.length, 3);
});

test("AC-4: a newly added newest review appears first in the filtered list", () => {
  const reviews = [{ id: 4, name: "Dee", message: "Cost is low" }, ...makeReviews()];
  assert.deepStrictEqual(ids(filterReviews(reviews, "cost")), [4, 3, 2]);
});

// ============================================================================
// AC-5: empty query and no match
// ============================================================================

test("AC-5: empty, whitespace, undefined and null queries return all reviews", () => {
  const reviews = makeReviews();
  for (const q of ["", "   ", undefined, null]) {
    assert.deepStrictEqual(ids(filterReviews(reviews, q)), [3, 2, 1]);
  }
});

test("AC-5: non-string query returns all reviews", () => {
  assert.deepStrictEqual(ids(filterReviews(makeReviews(), 42)), [3, 2, 1]);
});

test("AC-5: no match returns an empty array", () => {
  assert.deepStrictEqual(filterReviews(makeReviews(), "zzz"), []);
});

// ============================================================================
// Defensive behaviour
// ============================================================================

test("reviews without a string message are skipped", () => {
  const reviews = [
    { id: 1 },
    { id: 2, message: null },
    { id: 3, message: 5 },
    null,
    { id: 4, message: "cost ok" },
  ];
  assert.deepStrictEqual(ids(filterReviews(reviews, "cost")), [4]);
});

test("non-array reviews input returns []", () => {
  for (const input of [undefined, null, "cost", {}, 7]) {
    assert.deepStrictEqual(filterReviews(input, "cost"), []);
  }
});

// ============================================================================
// Dictionary parity
// ============================================================================

test("en.reviews and it.reviews have identical key sets", () => {
  assert.deepStrictEqual(Object.keys(it.reviews).sort(), Object.keys(en.reviews).sort());
});

test("the four new filter keys are non-empty strings in en and it", () => {
  for (const dict of [en.reviews, it.reviews]) {
    for (const key of ["filterLabel", "filterPlaceholder", "clearFilter", "noResults"]) {
      assert.strictEqual(typeof dict[key], "string", key);
      assert.ok(dict[key].trim().length > 0, key);
    }
  }
});

// ============================================================================
// AC-2 / AC-3 / AC-4: static source checks for the UI
// ============================================================================

test("AC-2: ReviewsSection clear button resets the query with setQuery(\"\")", async () => {
  const src = await readSource("../../reviews/_components/ReviewsSection/index.jsx");
  assert.match(src, /onClick=\{\(\) => setQuery\(""\)\}/);
});

test("AC-2: ReviewsSection clear button has type=\"button\" and uses dict.clearFilter", async () => {
  const src = await readSource("../../reviews/_components/ReviewsSection/index.jsx");
  assert.match(src, /type="button"/);
  assert.match(src, /dict\.clearFilter/);
});

test("AC-1: ReviewsSection is a client component that calls filterReviews(", async () => {
  const src = await readSource("../../reviews/_components/ReviewsSection/index.jsx");
  assert.match(src, /^"use client";/);
  assert.match(src, /filterReviews\(/);
});

test("AC-4: ReviewsSection keeps the query in local state and renders ReviewList", async () => {
  const src = await readSource("../../reviews/_components/ReviewsSection/index.jsx");
  assert.match(src, /useState\(""\)/);
  assert.match(src, /<ReviewList[^>]*isFiltered=/);
});

test("AC-3: ReviewList shows dict.noResults when filtered", async () => {
  const src = await readSource("../../reviews/_components/ReviewList/index.jsx");
  assert.match(src, /dict\.noResults/);
  assert.match(src, /isFiltered/);
});

test("AC-3: ReviewList still shows dict.empty when not filtered", async () => {
  const src = await readSource("../../reviews/_components/ReviewList/index.jsx");
  assert.match(src, /dict\.empty/);
});

test("AC-1: reviews page.js renders ReviewsSection", async () => {
  const src = await readSource("../../reviews/page.js");
  assert.match(src, /<ReviewsSection\s+reviews=\{reviews\}\s+dict=\{dict\.reviews\}/);
});
