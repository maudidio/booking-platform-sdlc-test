import test from "node:test";
import assert from "node:assert";
import { reviewSchema } from "../zodSchemas.js";
import en from "../i18n/dictionaries/en.js";
import it from "../i18n/dictionaries/it.js";

const valid = {
  name: "Anna",
  phone: "+39 333 1234567",
  message: "Lovely stay",
  rating: "5",
};

function issuePaths(result) {
  return result.error.issues.map((i) => i.path[0]);
}

// ---------------------------------------------------------------- valid input

test("AC-7: valid input with all fields succeeds", () => {
  const r = reviewSchema.safeParse(valid);
  assert.strictEqual(r.success, true);
  assert.strictEqual(r.data.name, "Anna");
  assert.strictEqual(r.data.message, "Lovely stay");
});

test("AC-7: rating '5' from FormData is coerced to number 5", () => {
  const r = reviewSchema.safeParse(valid);
  assert.strictEqual(r.success, true);
  assert.strictEqual(r.data.rating, 5);
});

test("AC-7: name is trimmed", () => {
  const r = reviewSchema.safeParse({ ...valid, name: "  Anna  " });
  assert.strictEqual(r.success, true);
  assert.strictEqual(r.data.name, "Anna");
});

// ------------------------------------------------------------- optional phone

test("AC-4/AC-7: empty phone string is accepted and becomes undefined", () => {
  const r = reviewSchema.safeParse({ ...valid, phone: "" });
  assert.strictEqual(r.success, true);
  assert.strictEqual(r.data.phone, undefined);
});

test("AC-4/AC-7: omitted phone is accepted", () => {
  const { phone, ...rest } = valid;
  const r = reviewSchema.safeParse(rest);
  assert.strictEqual(r.success, true);
  assert.strictEqual(r.data.phone, undefined);
});

test("AC-7: whitespace-only phone is treated as empty", () => {
  const r = reviewSchema.safeParse({ ...valid, phone: "   " });
  assert.strictEqual(r.success, true);
});

test("AC-7: valid phone '+39 333 1234567' passes", () => {
  const r = reviewSchema.safeParse(valid);
  assert.strictEqual(r.success, true);
  assert.strictEqual(r.data.phone, "+39 333 1234567");
});

test("AC-7: non-empty invalid phone 'abc' fails with path phone", () => {
  const r = reviewSchema.safeParse({ ...valid, phone: "abc" });
  assert.strictEqual(r.success, false);
  assert.ok(issuePaths(r).includes("phone"));
  assert.strictEqual(r.error.issues[0].message, "Invalid phone number");
});

// ------------------------------------------------------------------- name

test("AC-3/AC-7: empty name fails with path name and 'Name is required'", () => {
  const r = reviewSchema.safeParse({ ...valid, name: "" });
  assert.strictEqual(r.success, false);
  const issue = r.error.issues.find((i) => i.path[0] === "name");
  assert.ok(issue);
  assert.strictEqual(issue.message, "Name is required");
});

test("AC-3/AC-7: blank (spaces only) name fails with path name", () => {
  const r = reviewSchema.safeParse({ ...valid, name: "   " });
  assert.strictEqual(r.success, false);
  assert.ok(issuePaths(r).includes("name"));
});

test("AC-3/AC-7: missing name fails with path name", () => {
  const { name, ...rest } = valid;
  const r = reviewSchema.safeParse(rest);
  assert.strictEqual(r.success, false);
  assert.ok(issuePaths(r).includes("name"));
});

test("name of 64 characters passes (boundary)", () => {
  const r = reviewSchema.safeParse({ ...valid, name: "a".repeat(64) });
  assert.strictEqual(r.success, true);
});

test("name of 65 characters fails with max-length message", () => {
  const r = reviewSchema.safeParse({ ...valid, name: "a".repeat(65) });
  assert.strictEqual(r.success, false);
  const issue = r.error.issues.find((i) => i.path[0] === "name");
  assert.strictEqual(issue.message, "Name cannot exceed 64 characters");
});

// ---------------------------------------------------------------- message

test("empty message fails with path message", () => {
  const r = reviewSchema.safeParse({ ...valid, message: "" });
  assert.strictEqual(r.success, false);
  assert.ok(issuePaths(r).includes("message"));
});

test("message of 500 characters passes (boundary)", () => {
  const r = reviewSchema.safeParse({ ...valid, message: "m".repeat(500) });
  assert.strictEqual(r.success, true);
});

test("message of 501 characters fails with path message", () => {
  const r = reviewSchema.safeParse({ ...valid, message: "m".repeat(501) });
  assert.strictEqual(r.success, false);
  const issue = r.error.issues.find((i) => i.path[0] === "message");
  assert.strictEqual(issue.message, "Message cannot exceed 500 characters");
});

// ----------------------------------------------------------------- rating

for (const bad of [0, 6, -1, 3.5, "abc", "", null, undefined, "0", "6", "3.5"]) {
  test(`AC-6/AC-7: invalid rating ${JSON.stringify(bad)} (${typeof bad}) fails with path rating`, () => {
    const r = reviewSchema.safeParse({ ...valid, rating: bad });
    assert.strictEqual(r.success, false);
    assert.ok(issuePaths(r).includes("rating"));
  });
}

test("AC-6: out-of-range rating reports 'Rating must be between 1 and 5'", () => {
  const r = reviewSchema.safeParse({ ...valid, rating: 6 });
  const issue = r.error.issues.find((i) => i.path[0] === "rating");
  assert.strictEqual(issue.message, "Rating must be between 1 and 5");
});

test("AC-6: missing rating key fails with path rating", () => {
  const { rating, ...rest } = valid;
  const r = reviewSchema.safeParse(rest);
  assert.strictEqual(r.success, false);
  assert.ok(issuePaths(r).includes("rating"));
});

test("AC-7: boundary rating 1 passes", () => {
  const r = reviewSchema.safeParse({ ...valid, rating: 1 });
  assert.strictEqual(r.success, true);
  assert.strictEqual(r.data.rating, 1);
});

test("AC-7: boundary rating 5 passes", () => {
  const r = reviewSchema.safeParse({ ...valid, rating: 5 });
  assert.strictEqual(r.success, true);
});

// ------------------------------------------------------------ dictionaries

test("AC-1: navbar.reviews exists in en and it", () => {
  assert.strictEqual(typeof en.navbar.reviews, "string");
  assert.strictEqual(typeof it.navbar.reviews, "string");
  assert.ok(en.navbar.reviews.length > 0);
  assert.ok(it.navbar.reviews.length > 0);
});

test("AC-2: reviews dictionary section exists in en and it with same keys", () => {
  assert.ok(en.reviews && typeof en.reviews === "object");
  assert.ok(it.reviews && typeof it.reviews === "object");
  assert.deepStrictEqual(
    Object.keys(it.reviews).sort(),
    Object.keys(en.reviews).sort()
  );
});
