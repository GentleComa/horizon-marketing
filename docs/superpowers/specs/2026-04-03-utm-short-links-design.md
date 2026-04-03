# UTM Guide & Short Link Manager — Design Spec

**Date:** 2026-04-03
**Status:** Approved

---

## Overview

Two deliverables:

1. **`docs/utm-guide.md`** — A reference doc and onboarding guide explaining UTM parameters, the naming convention for Horizon campaigns, how to build and shorten UTM URLs, and how to read the admin dashboard.
2. **Short Link Manager** — A new admin feature at `/admin/links` for creating, managing, and tracking UTM-tagged short links in the format `startupanthology.com/go/<slug>`.

Both are designed for Jeremy as the primary user and any future marketing collaborator.

---

## Part 1 — UTM Guide Document

### File

`docs/utm-guide.md` (checked into the repo)

### Sections

1. **What are UTM parameters?** — Plain English explanation. UTM params are query string tags appended to URLs that tell analytics tools where traffic came from, what channel drove it, and which campaign it belonged to.

2. **How Horizon captures them** — On every page visit, `usePageTracking()` reads `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, and `utm_term` from the URL query string and stores them in the `pageViews` table. The admin dashboard surfaces this data in two places: Traffic Sources and Campaign Performance.

3. **The 5 parameters** — Table:

   | Parameter      | Purpose                                                      | Required for dashboard                                   |
   | -------------- | ------------------------------------------------------------ | -------------------------------------------------------- |
   | `utm_source`   | Where the traffic originated (e.g. `linkedin`)               | Yes — drives Traffic Sources panel                       |
   | `utm_medium`   | The channel type (e.g. `social`, `email`)                    | Yes — shown in Campaign Performance                      |
   | `utm_campaign` | The campaign name (e.g. `spring-2026-launch`)                | Yes — Campaign Performance only appears when this is set |
   | `utm_content`  | Differentiates links within one campaign (e.g. `cta-button`) | Optional                                                 |
   | `utm_term`     | Paid search keyword (Google Ads only)                        | Optional                                                 |

4. **Naming Convention** — Agreed standard values. All values must be lowercase, hyphen-separated, no spaces.

   **Sources:**
   | Channel | `utm_source` value |
   |----------------|---------------------|
   | LinkedIn | `linkedin` |
   | Twitter / X | `twitter` |
   | Google Ads | `google` |
   | Meta Ads | `meta` |
   | Email newsletter | `newsletter` |
   | Direct email outreach | `email` |
   | Partner / referral | `<partner-name>` |

   **Mediums:**
   | Channel type | `utm_medium` value |
   |----------------|--------------------|
   | Social (organic) | `social` |
   | Paid social | `cpc` |
   | Paid search | `cpc` |
   | Email | `email` |
   | Newsletter | `email` |
   | Banner/display | `display` |

   **Campaign names:** `<topic>-<YYYY-MM>` format. Examples: `launch-2026-04`, `forecaster-pro-2026-05`, `beta-close-2026-06`. Always lowercase, hyphens only.

5. **Building a UTM URL** — Always start from `https://startupanthology.com`. Never use a subdomain or path that could trigger spam filters.

   Formula:

   ```
   https://startupanthology.com/<page>?utm_source=<source>&utm_medium=<medium>&utm_campaign=<campaign>
   ```

   Example (LinkedIn post promoting the beta):

   ```
   https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04
   ```

   Then shorten it in the admin dashboard (see Part 2).

6. **Creating a short link** — Go to `/admin/links`. Fill in the destination page, UTM fields, and a short slug. The admin UI auto-builds the full URL and stores it. The resulting short link is:

   ```
   https://startupanthology.com/go/<slug>
   ```

   Example: `https://startupanthology.com/go/li-launch-apr`

   Use the copy button to get the short link. Paste it directly into your post, email, or ad.

7. **Per-channel playbook** — One example per channel showing the full flow:
   - **LinkedIn (organic post):**
     Full URL: `https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04`
     Short: `https://startupanthology.com/go/li-launch-apr`

   - **Email newsletter:**
     Full URL: `https://startupanthology.com/pricing?utm_source=newsletter&utm_medium=email&utm_campaign=launch-2026-04`
     Short: `https://startupanthology.com/go/nl-pricing-apr`

   - **Google Ads:**
     Full URL: `https://startupanthology.com/?utm_source=google&utm_medium=cpc&utm_campaign=launch-2026-04&utm_term=financial+forecasting`
     Short: `https://startupanthology.com/go/gads-launch-apr`

   - **Meta Ads:**
     Full URL: `https://startupanthology.com/?utm_source=meta&utm_medium=cpc&utm_campaign=launch-2026-04&utm_content=video-ad`
     Short: `https://startupanthology.com/go/meta-launch-apr`

   - **Twitter / X:**
     Full URL: `https://startupanthology.com/?utm_source=twitter&utm_medium=social&utm_campaign=launch-2026-04`
     Short: `https://startupanthology.com/go/tw-launch-apr`

8. **Reading the dashboard** — In the admin dashboard at `/admin`:
   - **Traffic Sources** — Shows `utm_source` values (e.g. `linkedin`, `google`) if present. Falls back to the referrer domain (e.g. `twitter.com`). Falls back to `Direct` if no source or referrer. Use this to see which channels drive the most visits.
   - **Campaign Performance** — Only appears when at least one visit has `utm_campaign` set. Shows campaign name, source, medium, and visit count. Use this to compare campaign effectiveness.
   - **Short link clicks** — Tracked separately on the `/admin/links` page via the `clicks` counter on each slug.

---

## Part 2 — Short Link Manager (App Feature)

### Goal

Allow Jeremy to create `startupanthology.com/go/<slug>` short links from UTM URLs inside the admin dashboard, and track how many times each link has been clicked.

### Database

New table: `shortLinks`

| Column        | Type        | Notes                                                              |
| ------------- | ----------- | ------------------------------------------------------------------ |
| `id`          | serial PK   |                                                                    |
| `slug`        | text unique | e.g. `li-launch-apr` — URL-safe, lowercase                         |
| `destination` | text        | Full UTM URL (e.g. `https://startupanthology.com/?utm_source=...`) |
| `utmSource`   | text null   | Denormalized for display in table                                  |
| `utmMedium`   | text null   |                                                                    |
| `utmCampaign` | text null   |                                                                    |
| `utmContent`  | text null   |                                                                    |
| `utmTerm`     | text null   |                                                                    |
| `clicks`      | integer     | Default 0, incremented on each redirect                            |
| `createdAt`   | timestamp   | Default now()                                                      |

### Server

**Public redirect route** — `GET /go/:slug` on Express (added before tRPC middleware):

- Look up slug in `shortLinks`
- If not found: 404
- Increment `clicks` counter (fire-and-forget, non-blocking)
- `302` redirect to `destination`

**tRPC procedures** (under `adminProcedure`):

- `links.list` — returns all short links ordered by `createdAt` desc
- `links.create` — validates slug (lowercase, alphanumeric + hyphens, max 50 chars), inserts row, returns created link
- `links.delete` — deletes by id

### Admin UI

Route: `/admin/links`

**Create form (top of page):**

- Destination page dropdown or text input (pre-filled with `https://startupanthology.com/`)
- UTM fields: source (dropdown with standard values), medium (dropdown), campaign (text), content (text, optional), term (text, optional)
- Slug field (auto-suggested from campaign + source, editable)
- Live preview: shows the full UTM URL being built, and the resulting short link
- Submit → creates link, clears form

**Links table (below form):**
| Slug | Short URL | Campaign | Source | Medium | Clicks | Created | Actions |

- Copy button on Short URL copies `https://startupanthology.com/go/<slug>` to clipboard
- Delete button (with confirm) removes the link

### Navigation

Add "Links" to the admin sidebar alongside Blog, Changelog, etc.

### Error handling

- Duplicate slug → show inline error "Slug already taken"
- Invalid slug characters → validate client-side before submit
- DB errors → sanitized tRPC error, never raw SQL

### Testing

- Unit test: `GET /go/:slug` returns 302 with correct Location header
- Unit test: `GET /go/nonexistent` returns 404
- Unit test: `links.create` rejects invalid slug formats

---

## Out of Scope

- Link expiry / TTL
- QR code generation
- A/B split links
- Analytics beyond click count (geo, device, etc.)
