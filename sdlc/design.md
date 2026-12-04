# Technical design: Reviews page: submit a review and see all customer reviews

## 1. Overview
Add a public `/reviews` page (no auth) with a form (name, phone optional, message, 1-5 star rating) above a list of all reviews, newest first. Add a "Reviews" navbar item (with icon and active state) and en/it dictionary entries. Navbar read in this run (app/app/_ui/Navbar.jsx): it has Home, Rooms, Contact, Guest Area and **no** Reviews item, so nothing is duplicated.

## 2. Architecture changes
- New server-rendered route `app/app/reviews/page.js` reading reviews via new data module `app/app/_lib/supabase/reviews.js` (same pattern as `inbox.js`, using `riskySupabaseClient`).
- New server action `createReviewAction` in `actions.js` (same shape as `contactAction`: `{errors, isSuccess}`), validating with pure `reviewSchema`, then `revalidatePath("/reviews")` so the list refreshes on the same page.
- Navbar menu is reworked to satisfy the company homepage guideline (alphabetical order + icons, see section 11).
- No new dependencies. No ADR needed.

## 3. Files to create or modify
| File | Action | Purpose |
|---|---|---|
| app/app/_lib/zodSchemas.js | MODIFY | Add exported `reviewSchema` (file read; no review schema yet). |
| app/app/_lib/supabase/reviews.js | CREATE | `createReview`, `getReviews` following inbox.js (read). |
| app/app/_lib/actions.js | MODIFY | Add `createReviewAction`; import `reviewSchema`, `createReview` (file read; contactAction is the pattern). |
| app/app/reviews/page.js | CREATE | Server page: Banner, ReviewForm, ReviewList (pattern: app/contact/page.js read). |
| app/app/reviews/_components/ReviewForm/index.jsx | CREATE | Client form with `useFormState`, star radios, errors (pattern: ContactForm read). |
| app/app/reviews/_components/ReviewForm/styles.module.css | CREATE | Form + star styles (pattern: ContactForm/styles.module.css read). |
| app/app/reviews/_components/ReviewList/index.jsx | CREATE | Server component rendering reviews as plain text. |
| app/app/reviews/_components/ReviewList/styles.module.css | CREATE | List styles. |
| app/app/_ui/Navbar.jsx | MODIFY | Add Reviews item, icons, alphabetical order, active state (file read; no Reviews item, items unsorted, no icons). |
| app/app/_lib/i18n/dictionaries/en.js | MODIFY | Add `navbar.reviews` and `reviews` section (file read). |
| app/app/_lib/i18n/dictionaries/it.js | MODIFY | Same keys in Italian (parity enforced by i18n.test.js). |
| app/app/_lib/__tests__/reviewSchema.test.js | CREATE | Tester: schema unit tests (AC-3, AC-6, AC-7). |

AC coverage without runtime probes (not enabled): AC-1, AC-2, AC-4, AC-5 are verified by review/QA of Navbar/page/data module; AC-3, AC-6, AC-7 by reviewSchema.test.js.

### 3b. Candidates to confirm
- app/app/styles.css: navbar styles are global (Navbar imports no module). Search for `.navbar ul li a` / `.navbar a`; if icon spacing (icon + label inline, gap) is not already handled, add a small `.navbar a svg { margin-right: 6px }` rule. Change only if the search matches.

## 4. Implementation plan
1. **zodSchemas.js**: add
```js
export const reviewSchema = z.object({
  name: z.string({ required_error: "Name is required" }).trim()
    .min(1, { message: "Name is required" }).max(64, { message: "Name cannot exceed 64 characters" }),
  phone: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().regex(/^\+?[0-9]{1,4}?[-.\s]?(\(?\d{1,3}?\)?[-.\s]?){1,4}\d{1,4}$/, { message: "Invalid phone number" }).optional()
  ),
  message: z.string({ required_error: "Message is required" }).trim()
    .min(1, { message: "Message is required" }).max(500, { message: "Message cannot exceed 500 characters" }),
  rating: z.coerce.number({ invalid_type_error: "Rating must be between 1 and 5" })
    .int({ message: "Rating must be between 1 and 5" })
    .min(1, { message: "Rating must be between 1 and 5" })
    .max(5, { message: "Rating must be between 1 and 5" }),
});
```
The file must stay pure (only imports `zod`). A missing rating (`null` from FormData -> `Number(null)=0`, or `""`) fails `min(1)`.
2. **reviews.js** (imports `riskySupabaseClient` from `./supabaseRiskyClient`):
   - `createReview({ name, phone, message, rating })`: `.from("reviews").insert({ name, phone: phone ?? null, message, rating }).select("*").single()`; on error log and `throw new Error(error.message)`.
   - `getReviews()`: `.from("reviews").select("*").order("created_at", { ascending: false })`; on error throw; return `data ?? []`.
3. **actions.js** `createReviewAction(state, formData)`: read `name, phone, message, rating` from formData; `reviewSchema.safeParse`; on failure map `issue.path[0] -> issue.message` into `errors` and return `{ errors, isSuccess: false }`; on success call `createReview(validation.data)` in try/catch, on throw return `errors.critical = "Could not save your review. Please try again."` (do not leak DB message); then `revalidatePath("/reviews")` and return `{ errors: {}, isSuccess: true }`.
4. **page.js**: `export const dynamic = "force-dynamic"`; metadata `{ title: "Reviews" }`; async server component: `const dict = await getDictionary()`; `const reviews = await getReviews()`; render `<Banner title={dict.reviews.title} />`, a container with `<ReviewForm action={createReviewAction} dict={dict.reviews} />` and `<ReviewList reviews={reviews} dict={dict.reviews} />`. Check how contact page container/ContactSection wraps content and reuse the `container` class.
5. **ReviewForm** (client): `useFormState(action, { errors: {} })`; inputs with `<label htmlFor>` (not placeholder-only): `name` (text, required attr), `phone` (tel), `message` (textarea), rating as `<fieldset><legend>` with five `<input type="radio" name="rating" value="1..5">` each with a visible label ("1".."5" plus star icon, `aria-hidden` on icon). Show per-field error `<span role="alert">`. Use `SubmitButton` with `content={{pending, base}}` from dict. On `state.isSuccess` use `useEffect` to `formRef.current.reset()` and `toast.success`; on `critical` show `<Alert type="danger">`. Use `Toaster` like ContactForm. Do not add `required` to rating radios so server-side validation (AC-6) remains the authority; client `required` on name is fine but server must validate regardless.
6. **ReviewList**: if empty, show `dict.empty`; else `<ul>` of `<li>` with name, rating (stars as icons with `aria-label` like "4 / 5"), formatted date, message. Render all user text as JSX text children only (React escapes). Never use `dangerouslySetInnerHTML`. CSS `white-space: pre-wrap; overflow-wrap: anywhere` on message. Phone is NOT displayed (private data).
7. **Navbar**: build array of items `{key, label, href, icon, active}`: Contact (`dict.contact`, faEnvelope, pathname==="/contact"), Home (faHouse, pathname==="/"), Reviews (`dict.reviews`, faStar, `pathname.startsWith("/reviews")`), Rooms (faBed, existing `includes("rooms")`), Guest Area (faUser, label `dict.guestArea`, existing active rule; when `user` is set render `GuestDropdown` in that slot). Sort by `label.localeCompare(other, locale)` so order is alphabetical per language. Each `Link` renders `<FontAwesomeIcon icon aria-hidden="true" />` followed by the visible text label; same onClick `setHideMenu(true)`. Remove the old hard-coded `<li>`s. Verify the icon names exist in `@fortawesome/free-solid-svg-icons` (faHouse, faStar, faBed, faEnvelope, faUser) — use faHome if faHouse is unavailable in the installed version.
8. **Dictionaries**: en `navbar.reviews: "Reviews"`; it `navbar.reviews: "Recensioni"`. Add top-level `reviews` in both: `title, formTitle, nameLabel, phoneLabel, messageLabel, ratingLabel, ratingStarsSuffix, submit, submitting, success, listTitle, empty, anonymousError`. en e.g. title "Customer Reviews", submit "Submit review", success "Thank you! Your review has been published", empty "No reviews yet. Be the first!". it: "Recensioni dei clienti", "Invia recensione", "Grazie! La tua recensione è stata pubblicata", "Ancora nessuna recensione. Sii il primo!". Keys must be identical in both files; all values non-empty strings.
9. **Tests**: see section 8.
10. PR description must include the SQL of section 5.

## 5. Data model changes
Table `reviews` must be created in the Supabase schema (include in PR description):
```sql
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 64),
  phone text,
  message text not null check (char_length(message) between 1 and 500),
  rating smallint not null check (rating between 1 and 5)
);
create index if not exists reviews_created_at_idx on public.reviews (created_at desc);
```
Access is via the service-role client (as inbox), so RLS may stay enabled with no public policies. If the schema env var differs from `public`, create it in that schema.

## 6. API design
No REST endpoint and no client `fetch`. The form posts through a Next.js server action (`createReviewAction`, bound via `useFormState`), routed automatically by Next to the same app origin; no separate routing config.
Action contract:
- Input FormData: `name="Anna"`, `phone=""`, `message="Lovely stay"`, `rating="5"`.
- Success return: `{ "errors": {}, "isSuccess": true }`.
- Validation failure: `{ "errors": { "name": "Name is required" }, "isSuccess": false }`.
- Auth: none (public).
Page `GET /reviews` returns HTML with reviews ordered by `created_at desc`.

## 7. Error handling
| Case | Result |
|---|---|
| Empty/blank name | `errors.name = "Name is required"`, nothing saved (AC-3) |
| Name > 64 | `errors.name = "Name cannot exceed 64 characters"` |
| Invalid phone (non-empty) | `errors.phone = "Invalid phone number"` |
| Empty message / > 500 | `errors.message` as in schema |
| Rating missing, 0, 6, 3.5, non-numeric | `errors.rating = "Rating must be between 1 and 5"` (AC-6) |
| DB insert fails | `errors.critical = "Could not save your review. Please try again."`; details only logged server-side |
| DB read fails on page load | `getReviews` throws; `app/error.js` boundary shows 500 page |
Schema messages are English constants, matching existing schemas.

## 8. Testing strategy
`app/app/_lib/__tests__/reviewSchema.test.js` (node:test, imports `../zodSchemas.js`):
- valid input with all fields -> success; rating coerced from "5" to 5 (AC-7).
- valid with `phone: ""` and phone omitted -> success, phone undefined (AC-4/AC-7).
- valid phone `"[REDACTED:phone]"` passes; `"abc"` fails.
- name `""`, `"   "`, missing -> fails with issue path `name` (AC-3, AC-7).
- name of 65 chars fails; message empty/501 chars fails.
- rating 0, 6, -1, 3.5, `"abc"`, `""`, `null`, `undefined` -> fails with path `rating` (AC-6, AC-7).
- rating 1 and 5 pass (boundaries).
Existing `i18n.test.js` parity test must still pass (reviews keys in both dictionaries). Tester may add a test asserting `en/it.navbar.reviews` and `reviews.*` exist. Manual/QA: AC-1 (navbar link, active state, alphabetical order, icons), AC-2, AC-4 (new review at top after submit), AC-5 (order).

## 9. Environment variables
No new variables. Existing: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_SCHEMA_ENV` (used by riskySupabaseClient).

## 10. Risks and mitigations
- Stored XSS: render as JSX text only; no raw HTML; length limits.
- Spam (no auth, no captcha): accepted per non-goals; length limits only. Rate limiting is out of scope.
- Phone is personal data: stored but not displayed.
- Guideline vs existing UI: reordering the existing menu changes layout for current items; mitigated by documenting in section 11 and keeping labels/links unchanged.
- Alphabetical order differs per language (computed with `localeCompare(locale)`).
- `reviews` table missing at runtime: page would hit the error boundary; SQL in PR description.
- Guest Area slot becomes a dropdown when logged in; it keeps the `guestArea` label position in the sort.

## 11. Guidelines consulted
- kb-testing (project rule), `index.md` read; `guidelines.md` "Homepage Development Guidelines" read; `overview.txt` read (reference only).
  - G1 Alphabetical menu ordering: applies; Navbar items sorted by visible label per locale (Reviews placed between Home and Rooms in English: Contact Us, Guest Area, Home, Reviews, Rooms).
  - G2 Menu item icons: applies; every item gets a FontAwesome icon (existing items too, so the menu is consistent).
  - G3 Consistent presentation: applies; one shared render path for all items.
  - G4 Clear labels: applies; "Reviews"/"Recensioni".
  - G5 Responsive layout: applies; keep existing hide-menu/toggle behaviour, icons inline; verify at mobile width.
  - G6 Accessibility: applies; links are keyboard reachable, icons `aria-hidden` with visible text label; form uses labels, fieldset/legend, `role="alert"` errors.
  - Note: guidelines target the homepage navigation; they are applied to the shared navbar since it appears on the homepage. This changes the order of pre-existing items (deliberate, flagged for review).
- search_restricted (no domain): "UI guidelines forms accessibility", "security validation error messages testing naming": no results (domain none found).
- Repository conventions applied: contactAction/ContactForm pattern, inbox.js data access, i18n en/it key parity, CSS modules.

## 12. Out of scope
Filtering, sorting controls, editing/deleting/moderation, authentication requirement, pagination, rate limiting/captcha, translating schema validation messages, displaying phone numbers, REST API endpoints.
