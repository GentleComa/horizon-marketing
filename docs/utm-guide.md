# UTM Campaign Guide — Startup Anthology / Horizon

This guide covers everything you need to run and track marketing campaigns for
startupanthology.com. It serves as both a personal reference and onboarding
material for anyone managing Horizon marketing.

---

## What are UTM parameters?

UTM parameters are short tags you append to a URL's query string. When a visitor
clicks a tagged link, Horizon's tracking system reads the tags and records where
the traffic came from, what channel drove it, and which campaign it belonged to.
The admin dashboard at `/admin` surfaces this data in the **Traffic Sources** and
**Campaign Performance** panels.

Without UTM parameters, traffic from social posts, email, and ads all looks like
"Direct" in the dashboard. With them, you know exactly which channel and campaign
each visit came from.

---

## How Horizon captures UTM data

On every page visit, the `usePageTracking()` hook reads `utm_source`,
`utm_medium`, `utm_campaign`, `utm_content`, and `utm_term` from the URL query
string. These values are stored alongside the page view in the database.

The admin dashboard surfaces this in two places:

- **Traffic Sources** — shows `utm_source` values (e.g. `linkedin`, `google`).
  Falls back to the referrer domain if no source tag is present (e.g.
  `twitter.com`). Falls back to `Direct` if neither is available.
- **Campaign Performance** — appears only when at least one visit has
  `utm_campaign` set. Shows campaign name, source, medium, and visit count.

Short link click counts are tracked separately on the `/admin/links` page.

---

## The 5 parameters

| Parameter      | Purpose                                    | Required for dashboard?                                  |
| -------------- | ------------------------------------------ | -------------------------------------------------------- |
| `utm_source`   | Where traffic originated (e.g. `linkedin`) | Yes — drives the Traffic Sources panel                   |
| `utm_medium`   | Channel type (e.g. `social`, `email`)      | Yes — shown in Campaign Performance                      |
| `utm_campaign` | Campaign name (e.g. `launch-2026-04`)      | Yes — Campaign Performance only appears when this is set |
| `utm_content`  | Differentiates links within a campaign     | Optional (e.g. `cta-button` vs `hero-image`)             |
| `utm_term`     | Paid search keyword (Google Ads only)      | Optional                                                 |

---

## Naming convention

All values must be **lowercase**, **hyphen-separated**, **no spaces**.

### Sources

| Channel               | `utm_source` value |
| --------------------- | ------------------ |
| LinkedIn              | `linkedin`         |
| Twitter / X           | `twitter`          |
| Google Ads            | `google`           |
| Meta Ads              | `meta`             |
| Email newsletter      | `newsletter`       |
| Direct email outreach | `email`            |
| Partner / referral    | `<partner-name>`   |

### Mediums

| Channel type     | `utm_medium` value |
| ---------------- | ------------------ |
| Social (organic) | `social`           |
| Paid social      | `cpc`              |
| Paid search      | `cpc`              |
| Email            | `email`            |
| Newsletter       | `email`            |
| Banner / display | `display`          |

### Campaign names

Use the format `<topic>-<YYYY-MM>`. Examples:

- `launch-2026-04`
- `forecaster-pro-2026-05`
- `beta-close-2026-06`

Always lowercase. Hyphens only. No underscores or spaces.

---

## Building a UTM URL

**Always use `https://startupanthology.com` as the base domain.** Never use a
subdomain or a redirect service from a third-party domain — these can trigger
spam filters in email clients and social media platforms.

### Formula

```
https://startupanthology.com/<page>?utm_source=<source>&utm_medium=<medium>&utm_campaign=<campaign>
```

### Example (LinkedIn post, April launch campaign)

```
https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04
```

After building the URL, shorten it in the admin dashboard (see below).

---

## Creating a short link

1. Go to `/admin/links`
2. Select the **destination page**, **source**, and **medium** from the dropdowns
3. Enter the **campaign name** (e.g. `launch-2026-04`)
4. Add **content** or **term** if needed (optional)
5. The **slug** is auto-suggested — edit it if you want something shorter or more
   memorable
6. The live preview shows the full UTM URL and the resulting short link
7. Click **Create Link**
8. Use the **copy button** in the links table to copy
   `https://startupanthology.com/go/<slug>` directly to your clipboard

Paste the short link into your post, email, or ad. When someone clicks it, they
are redirected to the full UTM URL, and the click counter increments automatically.

---

## Per-channel playbook

### LinkedIn (organic post)

```
Full:  https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04
Short: https://startupanthology.com/go/linkedin-launch-2026-04
```

### Email newsletter

```
Full:  https://startupanthology.com/pricing?utm_source=newsletter&utm_medium=email&utm_campaign=launch-2026-04
Short: https://startupanthology.com/go/newsletter-launch-2026-04
```

### Google Ads

```
Full:  https://startupanthology.com/?utm_source=google&utm_medium=cpc&utm_campaign=launch-2026-04&utm_term=financial+forecasting
Short: https://startupanthology.com/go/google-launch-2026-04
```

### Meta Ads

```
Full:  https://startupanthology.com/?utm_source=meta&utm_medium=cpc&utm_campaign=launch-2026-04&utm_content=video-ad
Short: https://startupanthology.com/go/meta-launch-2026-04
```

### Twitter / X

```
Full:  https://startupanthology.com/?utm_source=twitter&utm_medium=social&utm_campaign=launch-2026-04
Short: https://startupanthology.com/go/twitter-launch-2026-04
```

### Join Beta (Horizon signup)

The beta signup at `horizon.startupanthology.com` is a supported destination. UTM
params are appended alongside the existing `?plan=beta` query param.

```
Full:  https://horizon.startupanthology.com/auth?plan=beta&utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04
Short: https://startupanthology.com/go/li-beta-apr
```

---

## Reading the dashboard

Go to `/admin` and select a date range (7d, 30d, 90d).

### Traffic Sources panel

Each row is a source that brought visitors in that period. The source name comes
from `utm_source` if present, otherwise the referrer domain, otherwise `Direct`.
Use this to see which channels are driving the most visits overall.

### Campaign Performance table

Only visible when at least one visit in the date range has `utm_campaign` set.
Each row is a unique combination of campaign + source + medium. Use this to
compare campaign performance and spot which campaigns are producing traffic.

### Short link clicks

Click counts are tracked separately on the `/admin/links` page, not in the
Campaign Performance table. A click on a short link is recorded the moment
someone hits `/go/<slug>` — before they land on the page. A page view is
recorded when the full UTM URL loads. These two numbers will be close but not
identical (bot clicks, network drops, etc.).
