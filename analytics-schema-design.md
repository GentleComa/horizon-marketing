 # Analytics & A/B Testing Database Schema Design

## Overview

This schema supports comprehensive analytics tracking and A/B testing capabilities for the Horizon marketing website.

## Tables

### 1. pageViews

Tracks every page view with session and user information.

```typescript
{
  id: serial primary key
  sessionId: varchar(255) // Anonymous session identifier (cookie-based)
  userId: varchar(255) nullable // If user is logged in
  path: varchar(500) // Page path (e.g., "/methodology")
  referrer: varchar(500) nullable // HTTP referrer
  userAgent: text nullable // Browser user agent
  ipAddress: varchar(45) nullable // IP address (for geo tracking)
  experimentId: int nullable // If user is in an A/B test
  variantId: int nullable // Which variant they saw
  viewedAt: timestamp // When the page was viewed
  timeOnPage: int nullable // Seconds spent on page (updated on exit)
}
```

### 2. experiments

Defines A/B tests running on the site.

```typescript
{
  id: serial primary key
  name: varchar(255) // "Homepage Hero CTA Test"
  description: text nullable // What we're testing
  page: varchar(500) // Which page ("/", "/pricing", etc.)
  status: enum('draft', 'running', 'paused', 'completed') // Test status
  trafficAllocation: decimal(5,2) // % of traffic in test (0-100)
  startDate: timestamp nullable // When test started
  endDate: timestamp nullable // When test ended
  createdAt: timestamp
  updatedAt: timestamp
}
```

### 3. experimentVariants

Defines the variations within each experiment.

```typescript
{
  id: serial primary key
  experimentId: int // Foreign key to experiments
  name: varchar(255) // "Control", "Variant A", "Variant B"
  description: text nullable // What's different
  config: json // Variant configuration (e.g., { "ctaText": "Try Free", "ctaColor": "#bb935b" })
  trafficWeight: decimal(5,2) // % of experiment traffic (must sum to 100)
  isControl: boolean // Is this the control variant?
  createdAt: timestamp
}
```

### 4. experimentAssignments

Tracks which users/sessions are assigned to which variants.

```typescript
{
  id: serial primary key
  experimentId: int // Foreign key to experiments
  variantId: int // Foreign key to experimentVariants
  sessionId: varchar(255) // Anonymous session identifier
  userId: varchar(255) nullable // If user is logged in
  assignedAt: timestamp // When assignment happened
  converted: boolean default false // Did they complete the goal?
  convertedAt: timestamp nullable // When conversion happened
}
```

### 5. contactFormSubmissions

Tracks contact form submissions (already exists, may need enhancement).

```typescript
{
  id: serial primary key
  sessionId: varchar(255) nullable // Link to session
  name: varchar(255)
  email: varchar(320)
  message: text
  experimentId: int nullable // If submitted during A/B test
  variantId: int nullable // Which variant they saw
  submittedAt: timestamp
}
```

### 6. pdfDownloads (existing, may need enhancement)

Already exists, add experiment tracking fields.

```typescript
{
  id: serial primary key
  email: varchar(320)
  name: varchar(255) nullable
  company: varchar(255) nullable
  sessionId: varchar(255) nullable // Add: link to session
  experimentId: int nullable // Add: if downloaded during A/B test
  variantId: int nullable // Add: which variant they saw
  downloadedAt: timestamp
}
```

## Indexes

```sql
-- pageViews
CREATE INDEX idx_pageviews_session ON pageViews(sessionId);
CREATE INDEX idx_pageviews_path ON pageViews(path);
CREATE INDEX idx_pageviews_viewed_at ON pageViews(viewedAt);
CREATE INDEX idx_pageviews_experiment ON pageViews(experimentId, variantId);

-- experimentAssignments
CREATE INDEX idx_assignments_session ON experimentAssignments(sessionId);
CREATE INDEX idx_assignments_experiment ON experimentAssignments(experimentId);
CREATE INDEX idx_assignments_converted ON experimentAssignments(converted);

-- contactFormSubmissions
CREATE INDEX idx_contact_submitted_at ON contactFormSubmissions(submittedAt);
CREATE INDEX idx_contact_experiment ON contactFormSubmissions(experimentId, variantId);

-- pdfDownloads
CREATE INDEX idx_pdf_downloaded_at ON pdfDownloads(downloadedAt);
CREATE INDEX idx_pdf_experiment ON pdfDownloads(experimentId, variantId);
```

## Key Metrics Supported

### PDF Download Analytics

- Total downloads over time
- Downloads by day/week/month
- Top referring sources
- Company domain distribution
- Conversion rate from page view to download
- Average time on page before download

### Contact Form Analytics

- Total submissions over time
- Submissions by day/week/month
- Message length distribution
- Conversion rate from page view to submission

### A/B Testing Metrics

- Variant performance comparison
- Conversion rates by variant
- Statistical significance calculation
- Sample size per variant
- Time-series performance

### General Analytics

- Page views by path
- Unique sessions
- Bounce rate
- Average session duration
- Top landing pages
- Top exit pages

## Privacy Considerations

- Session IDs are anonymous, cookie-based identifiers
- IP addresses stored for geo analytics (can be anonymized)
- User IDs only stored if user is authenticated
- Comply with GDPR/CCPA by allowing data deletion
