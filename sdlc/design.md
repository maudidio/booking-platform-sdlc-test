# Technical design: WhatsApp button on homepage

## 1. Overview
Add one WhatsApp button to the homepage. It opens the hotel WhatsApp channel URL in a new tab. The URL comes from a single env variable. If the variable is missing or invalid, the button is not rendered. No WhatsApp API, tracking or booking-flow change.

## 2. Architecture changes
- New server component `WhatsAppButton` rendered by `app/app/page.js` in its own block between `HeroSection` and `About`. Inline placement (not a fixed floating button) so it cannot overlap content on mobile (AC-3).
- New pure helper `getWhatsAppUrl()` reads `process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL` and returns a validated URL or `null`. Env access follows the existing `process.env.NEXT_PUBLIC_*` convention (search hits in RoomItem, Gallery).
- The label comes from the i18n dictionaries (new `whatsapp` section, en + it, same keys: the parity test requires it). `page.js` already is an async server component, so it calls `getDictionary()`.
- Icon: `faWhatsapp` from `@fortawesome/free-brands-svg-icons` (already in package.json; FontAwesomeIcon is used across the repo). Button look mirrors `BookingButton` (padding 12px 24px, radius 24px, weight 600, 17px) with a dark WhatsApp green for white-text contrast.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/app/_lib/whatsapp.js | CREATE | `getWhatsAppUrl(raw = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL)`: trim, require `https://` URL, else `null`. |
| app/app/_components/WhatsAppButton/index.jsx | CREATE | Server component: renders `<a>` with icon and label, or `null` when no URL. |
| app/app/_components/WhatsAppButton/styles.module.css | CREATE | Button styles mirroring BookingButton (read: BookingButton/styles.module.css); wrapper centered with margin. |
| app/app/page.js | MODIFY | Import `getDictionary` and `WhatsAppButton`; render it after `HeroSection` (page.js read; renders HeroSection, About, ...). |
| app/app/_lib/i18n/dictionaries/en.js | MODIFY | Add `whatsapp: { label: "Chat with us on WhatsApp" }` (file read; no such key). |
| app/app/_lib/i18n/dictionaries/it.js | MODIFY | Add `whatsapp: { label: "Scrivici su WhatsApp" }` (same keys as en). |
| app/app/_lib/__tests__/whatsapp.test.js | CREATE | Tester: node:test for helper and dictionaries (covers AC-4, AC-5; AC-1..3 by static checks below). |

### 3b. Candidates to confirm
None.

## 4. Implementation plan
1. `_lib/whatsapp.js`: export `getWhatsAppUrl(raw = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL)`. If `typeof raw !== "string"` return null; `trim()`; if empty return null; parse with `new URL()` in try/catch; return null unless `protocol === "https:"`; else return the trimmed string.
2. `WhatsAppButton/index.jsx` (no "use client"): props `{ label }`. `const url = getWhatsAppUrl(); if (!url) return null;` Render
   `<div className={styles.wrapper}><a href={url} target="_blank" rel="noopener noreferrer" className={styles.whatsappBtn} aria-label={label}><FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /><span>{label}</span></a></div>`.
   The visible label equals the aria-label, so the accessible name is "Chat with us on WhatsApp".
3. CSS: `.wrapper{display:flex;justify-content:center;padding:16px}`; `.whatsappBtn{display:inline-flex;align-items:center;gap:8px;padding:12px 24px;border-radius:24px;background:#075E54;color:#fff;font-weight:600;font-size:17px;text-decoration:none;transition:all 300ms linear;max-width:100%;text-align:center}`; hover: white background, color `#075E54`; `:focus-visible{outline:3px solid #075E54;outline-offset:2px}`. In normal flow, so no overlap on mobile; `max-width:100%` keeps it inside narrow screens.
4. Dictionaries: add the `whatsapp` section to both files.
5. `page.js`: `const dict = await getDictionary();` inside `Home`; render `<WhatsAppButton label={dict.whatsapp.label} />` right after `<HeroSection .../>`. Do not touch other sections or the booking action.
6. Tests per section 8.

## 5. Data model changes
None.

## 6. API design
No endpoints and no client-side network calls. The only request is the browser navigating to the configured external WhatsApp URL; no server route or routing config is involved.
Rendered output (env set to `https://whatsapp.com/channel/abc`):
`<a href="https://whatsapp.com/channel/abc" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">...</a>`. Env unset: nothing rendered.

## 7. Error handling
- Env missing, empty, whitespace or not a valid `https://` URL: the button is not rendered, no error, no log, page returns 200.
- Missing dictionary key cannot happen (parity test).

## 8. Testing strategy
`app/app/_lib/__tests__/whatsapp.test.js` (node:test, matches the configured glob):
- AC-5: `getWhatsAppUrl(undefined)`, `""`, `"   "`, `"not a url"`, `"javascript:alert(1)"`, `"http://x.com"` return `null`.
- AC-2: `getWhatsAppUrl("https://whatsapp.com/channel/abc")` returns that URL; surrounding whitespace is trimmed.
- AC-4: `en.whatsapp.label === "Chat with us on WhatsApp"`; `it.whatsapp.label` is a non-empty string; en/it have identical key sets for `whatsapp`.
- Source check (read `WhatsAppButton/index.jsx` as text): contains `target="_blank"`, `rel="noopener noreferrer"`, `aria-label`, `getWhatsAppUrl` (AC-2, AC-4); `page.js` text contains `WhatsAppButton` (AC-1).
- AC-3: source check that the CSS has no `position: fixed|absolute`; manual QA at ~360px width.
Existing i18n parity test must still pass.

## 9. Environment variables
| Name | Description | Default |
|---|---|---|
| NEXT_PUBLIC_WHATSAPP_CHANNEL_URL | Hotel WhatsApp channel URL (https). Button is hidden when unset. | unset |

## 10. Risks and mitigations
- `NEXT_PUBLIC_*` is inlined at build time: changing the value needs a rebuild. Accepted; consistent with other config.
- `faWhatsapp` export is expected in free-brands v6 (package present, not opened in this run); the Coder must confirm the import resolves.
- Non-https or scripted URLs (`javascript:`) are rejected by the helper.
- The homepage is a server component, so the env is read at render with no hydration mismatch.

## 11. Guidelines consulted
- search_restricted (no domain): "UI button accessibility guidelines", "external links security testing wording", "mobile responsive layout design standards", "configuration values environment variables naming": no results.
- kb-testing (GitHub): search_code "button accessibility guidelines", "external link rel noopener noreferrer"; search_issues "external link new tab security guideline", "homepage button styling i18n translation": only unrelated public repositories or no results. None found.
- Repository conventions applied: i18n dictionary parity (en.js/it.js header comments), `NEXT_PUBLIC_*` env usage, FontAwesome icons, BookingButton styling.

## 11. Out of scope
WhatsApp Business API, messaging, webhooks, click tracking/analytics, homepage redesign, booking-flow changes, floating button, `.env` documentation beyond this design.
