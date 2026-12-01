import test from "node:test";
import assert from "node:assert";
import { readFile } from "node:fs/promises";
import { getWhatsAppUrl } from "../whatsapp.js";
import en from "../i18n/dictionaries/en.js";
import it from "../i18n/dictionaries/it.js";

const ENV_KEY = "NEXT_PUBLIC_WHATSAPP_CHANNEL_URL";
const VALID_URL = "https://whatsapp.com/channel/abc";

// Runs fn with the env variable set to value (undefined = unset), then restores it.
function withEnv(value, fn) {
  const previous = process.env[ENV_KEY];
  if (value === undefined) {
    delete process.env[ENV_KEY];
  } else {
    process.env[ENV_KEY] = value;
  }
  try {
    return fn();
  } finally {
    if (previous === undefined) {
      delete process.env[ENV_KEY];
    } else {
      process.env[ENV_KEY] = previous;
    }
  }
}

// Reads a source file relative to this test file (app/app/_lib/__tests__/).
const readSource = (relativePath) =>
  readFile(new URL(relativePath, import.meta.url), "utf8");

// ============================================================================
// AC-5: unusable or missing channel URL yields null (button hidden)
// ============================================================================

test("AC-5: getWhatsAppUrl(undefined) returns null when env is unset", () => {
  withEnv(undefined, () => {
    assert.strictEqual(getWhatsAppUrl(undefined), null);
    assert.strictEqual(getWhatsAppUrl(), null);
  });
});

test("AC-5: getWhatsAppUrl(null) returns null", () => {
  assert.strictEqual(getWhatsAppUrl(null), null);
});

test("AC-5: getWhatsAppUrl(\"\") returns null", () => {
  assert.strictEqual(getWhatsAppUrl(""), null);
});

test("AC-5: getWhatsAppUrl(\"   \") returns null for whitespace-only input", () => {
  assert.strictEqual(getWhatsAppUrl("   "), null);
});

test("AC-5: getWhatsAppUrl(\"not a url\") returns null", () => {
  assert.strictEqual(getWhatsAppUrl("not a url"), null);
});

test("AC-5: getWhatsAppUrl(\"javascript:alert(1)\") returns null", () => {
  assert.strictEqual(getWhatsAppUrl("javascript:alert(1)"), null);
});

test("AC-5: getWhatsAppUrl(\"http://x.com\") returns null (plain http rejected)", () => {
  assert.strictEqual(getWhatsAppUrl("http://x.com"), null);
});

test("AC-5: getWhatsAppUrl(\"ftp://x.com\") returns null (non-https scheme rejected)", () => {
  assert.strictEqual(getWhatsAppUrl("ftp://x.com"), null);
});

test("AC-5: getWhatsAppUrl(\"mailto:a@b.c\") returns null", () => {
  assert.strictEqual(getWhatsAppUrl("mailto:a@b.c"), null);
});

test("AC-5: getWhatsAppUrl(123) returns null for non-string input", () => {
  assert.strictEqual(getWhatsAppUrl(123), null);
});

// ============================================================================
// AC-2: valid https channel URL is returned (trimmed)
// ============================================================================

test("AC-2: getWhatsAppUrl returns a valid https channel URL unchanged", () => {
  assert.strictEqual(getWhatsAppUrl(VALID_URL), VALID_URL);
});

test("AC-2: getWhatsAppUrl trims surrounding whitespace from a valid URL", () => {
  assert.strictEqual(getWhatsAppUrl(`   ${VALID_URL}  `), VALID_URL);
});

test("AC-2: getWhatsAppUrl reads NEXT_PUBLIC_WHATSAPP_CHANNEL_URL when called without argument", () => {
  withEnv(`  ${VALID_URL}  `, () => {
    assert.strictEqual(getWhatsAppUrl(), VALID_URL);
  });
});

// ============================================================================
// AC-4: accessible label and dictionary parity
// ============================================================================

test("AC-4: en.whatsapp.label is 'Chat with us on WhatsApp'", () => {
  assert.strictEqual(en.whatsapp.label, "Chat with us on WhatsApp");
});

test("AC-4: it.whatsapp.label is a non-empty string", () => {
  assert.strictEqual(typeof it.whatsapp.label, "string");
  assert.ok(it.whatsapp.label.trim().length > 0);
});

test("AC-4: en and it have identical whatsapp key sets", () => {
  assert.deepStrictEqual(Object.keys(it.whatsapp).sort(), Object.keys(en.whatsapp).sort());
});

// ============================================================================
// AC-4 / AC-2: button source attributes (static source check)
// ============================================================================

test("AC-2: WhatsAppButton opens in a new tab with target=_blank", async () => {
  const src = await readSource("../../_components/WhatsAppButton/index.jsx");
  assert.match(src, /target="_blank"/);
});

test("AC-2: WhatsAppButton sets rel=\"noopener noreferrer\"", async () => {
  const src = await readSource("../../_components/WhatsAppButton/index.jsx");
  assert.match(src, /rel="noopener noreferrer"/);
});

test("AC-4: WhatsAppButton sets aria-label from the label prop", async () => {
  const src = await readSource("../../_components/WhatsAppButton/index.jsx");
  assert.match(src, /aria-label=\{label\}/);
});

test("AC-2: WhatsAppButton gets its URL from getWhatsAppUrl", async () => {
  const src = await readSource("../../_components/WhatsAppButton/index.jsx");
  assert.match(src, /getWhatsAppUrl\(/);
});

test("AC-5: WhatsAppButton returns null when no URL is available", async () => {
  const src = await readSource("../../_components/WhatsAppButton/index.jsx");
  assert.match(src, /if \(!url\) return null;/);
});

// ============================================================================
// AC-1: button is wired into the homepage after HeroSection
// ============================================================================

test("AC-1: page.js renders WhatsAppButton with dict.whatsapp.label", async () => {
  const src = await readSource("../../page.js");
  assert.match(src, /<WhatsAppButton label=\{dict\.whatsapp\.label\}/);
});

test("AC-1: page.js renders WhatsAppButton after HeroSection", async () => {
  const src = await readSource("../../page.js");
  const heroIndex = src.indexOf("<HeroSection");
  const buttonIndex = src.indexOf("<WhatsAppButton");
  assert.ok(heroIndex >= 0, "HeroSection must be rendered in page.js");
  assert.ok(buttonIndex > heroIndex, "WhatsAppButton must come after HeroSection");
});

// ============================================================================
// AC-3: layout does not overlap other content (static CSS check)
// ============================================================================

test("AC-3: WhatsApp button CSS does not use fixed or absolute positioning", async () => {
  const css = await readSource("../../_components/WhatsAppButton/styles.module.css");
  assert.doesNotMatch(css, /position\s*:\s*(fixed|absolute)/i);
});

test("AC-3: WhatsApp button wrapper is an in-flow centered flex container", async () => {
  const css = await readSource("../../_components/WhatsAppButton/styles.module.css");
  assert.match(css, /\.wrapper\s*\{[^}]*display:\s*flex;[^}]*justify-content:\s*center;/);
});
