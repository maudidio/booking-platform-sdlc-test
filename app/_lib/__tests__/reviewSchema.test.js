import test from "node:test";
import assert from "node:assert";
import { reviewSchema } from "../zodSchemas.js";
import en from "../i18n/dictionaries/en.js";
import it from "../i18n/dictionaries/it.js";

const RATING_MSG = "Rating must be between 1 and 5";

function valid(overrides = {}) {
  return {
    name: "Anna",
    phone: "",
    message: "Lovely stay",
    rating: "5",
    ...overrides,
  };
}

function failedPaths(input) {
  const result = reviewSchema.safeParse(input);
  assert.strictEqual(result.success, false);
  return result.error.issues.map((i) => i.path[0]);
}

// ---- AC-7: valid input ----

test("AC-7: valid input with all fields succeeds and rating is coerced to number", () => {
  const result = reviewSchema.safeParse(
    valid({ phone: "+39 333 1234567", rating: "5" })
  );
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.data.rating, 5);
  assert.strictEqual(result.data.name, "Anna");
  assert.strictEqual(result.data.message, "Lovely stay");
});

test("AC-7: name is trimmed", () => {
  const result = reviewSchema.safeParse(valid({ name: "  Anna  " }));
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.data.name, "Anna");
});

// ---- AC-4 / AC-7: optional phone ----

test("AC-4: empty phone string is accepted and becomes undefined", () => {
  const result = reviewSchema.safeParse(valid({ phone: "" }));
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.data.phone, undefined);
});

test("AC-4: omitted phone is accepted", () => {
  const input = valid();
  delete input.phone;
  const result = reviewSchema.safeParse(input);
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.data.phone, undefined);
});

test("AC-7: invalid non-empty phone is rejected with path phone", () => {
  assert.deepStrictEqual(failedPaths(valid({ phone: "abc" })), ["phone"]);
});

// ---- AC-3 / AC-7: name ----

test("AC-3: empty name fails with 'Name is required' on path name", () => {
  const result = reviewSchema.safeParse(valid({ name: "" }));
  assert.strictEqual(result.success, false);
  const issue = result.error.issues.find((i) => i.path[0] === "name");
  assert.ok(issue);
  assert.strictEqual(issue.message, "Name is required");
});

test("AC-3: whitespace-only name fails on path name", () => {
  assert.ok(failedPaths(valid({ name: "   " })).includes("name"));
});

test("AC-3: missing name fails on path name", () => {
  const input = valid();
  delete input.name;
  assert.ok(failedPaths(input).includes("name"));
});

test("name of 64 chars passes, 65 chars fails", () => {
  assert.strictEqual(
    reviewSchema.safeParse(valid({ name: "a".repeat(64) })).success,
    true
  );
  assert.ok(failedPaths(valid({ name: "a".repeat(65) })).includes("name"));
});

// ---- message ----

test("empty message fails on path message", () => {
  assert.ok(failedPaths(valid({ message: "" })).includes("message"));
});

test("message of 500 chars passes, 501 chars fails", () => {
  assert.strictEqual(
    reviewSchema.safeParse(valid({ message: "m".repeat(500) })).success,
    true
  );
  assert.ok(failedPaths(valid({ message: "m".repeat(501) })).includes("message"));
});

// ---- AC-6 / AC-7: rating ----

for (const bad of [0, 6, -1, 3.5, "abc", "", null, undefined, "7", "0"]) {
  test(`AC-6: rating ${JSON.stringify(bad) ?? "undefined"} is rejected on path rating`, () => {
    const result = reviewSchema.safeParse(valid({ rating: bad }));
    assert.strictEqual(result.success, false);
    const issue = result.error.issues.find((i) => i.path[0] === "rating");
    assert.ok(issue, "expected an issue on rating");
  });
}

test("AC-6: out-of-range rating uses the documented message", () => {
  const result = reviewSchema.safeParse(valid({ rating: 6 }));
  assert.strictEqual(result.success, false);
  assert.strictEqual(result.error.issues[0].message, RATING_MSG);
});

test("AC-6: rating boundaries 1 and 5 pass", () => {
  for (const r of [1, 5, "1", "5", 3]) {
    const result = reviewSchema.safeParse(valid({ rating: r }));
    assert.strictEqual(result.success, true, `rating ${r} should pass`);
    assert.strictEqual(result.data.rating, Number(r));
  }
});

// ---- i18n keys for the Reviews page (AC-1, AC-2) ----

test("AC-1: navbar.reviews exists in en and it", () => {
  assert.strictEqual(typeof en.navbar.reviews, "string");
  assert.ok(en.navbar.reviews.length > 0);
  assert.strictEqual(typeof it.navbar.reviews, "string");
  assert.ok(it.navbar.reviews.length > 0);
});

test("AC-2: reviews dictionary section exists in en and it with the same keys", () => {
  assert.ok(en.reviews && typeof en.reviews === "object");
  assert.ok(it.reviews && typeof it.reviews === "object");
  assert.deepStrictEqual(
    Object.keys(it.reviews).sort(),
    Object.keys(en.reviews).sort()
  );
});
