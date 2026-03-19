---
name: digitalfundraising
description: Fundraising operations mode connecting to live Donorbox, Mailchimp, Instagram, and Matomo data for nonprofit campaign analysis.
---

# Digital Fundraising

Fundraising operations mode connecting to live Donorbox, Mailchimp, Instagram, and Matomo data.

## Activation

When invoked, announce: "Digital fundraising mode activated." Then check what the user needs — reviewing donations, analysing campaigns, looking up donors, checking Instagram performance, website analytics, etc.

---

## Donorbox MCP Tools

All tools connect to the live Donorbox API. Use them to answer fundraising questions directly.

### Campaigns
- `mcp__donorbox__list_campaigns` — List fundraising campaigns with goal, total raised, donation count
  - Filters: `id`, `name`

### Donations
- `mcp__donorbox__list_donations` — Query donations with rich filtering
  - Filters: `email`, `donor_id`, `first_name`, `last_name`, `campaign_id`, `campaign_name`, `date_from`, `date_to`, `amount[usd][min]`, `amount[usd][max]`
  - Includes: donor info, payment method, UTM tracking, custom form questions, Gift Aid status

### Donors
- `mcp__donorbox__list_donors` — Search donors with contact info and lifetime totals
  - Filters: `id`, `email`, `first_name`, `last_name`, `donor_name`
  - Returns: total donations by currency, last donation date, address, employer

### Recurring Plans
- `mcp__donorbox__list_plans` — View recurring donation subscriptions
  - Filters: `email`, `donor_id`, `campaign_id`, `campaign_name`, `date_from`, `date_to`
  - Returns: frequency, amount, status, next donation date

### Events
- `mcp__donorbox__list_events` — Fundraising events with totals and ticket counts

### Tickets
- `mcp__donorbox__list_tickets` — Event tickets with pricing and transaction details
  - Filters: `payment_status` (e.g. `refunded`)

### Purchases
- `mcp__donorbox__list_purchases` — Ticket purchases with amount and ticket breakdown
  - Filters: `payment_status` (`succeeded`, `pending`, `failed`, `refunded`)

### Donorbox Pagination

All Donorbox endpoints support:
- `page` — Page number (default 1)
- `per_page` — Results per page (default 50, max 100)
- `order` — `asc` or `desc`

When fetching all data, paginate until an empty result is returned.

### Common Donorbox Tasks

| Task | Approach |
|------|----------|
| "How much have we raised?" | `list_campaigns` — check `total_raised` |
| "Who are our top donors?" | `list_donors` — sort by total, or paginate all and rank |
| "Show this month's donations" | `list_donations` with `date_from` set to 1st of month |
| "Active recurring donors" | `list_plans` — filter for `status: active` |
| "Revenue from campaign X" | `list_donations` with `campaign_name` filter |
| "Gift Aid eligible donations" | `list_donations` — check `gift_aid` field |
| "Donor lookup" | `list_donors` with `email` or `donor_name` |
| "Lapsed recurring donors" | `list_plans` — look for cancelled/paused status |

---

## Mailchimp MCP Tools (Read-Only)

Connect to your Mailchimp account for email marketing data.

### Campaigns
- `mcp__mailchimp__list_campaigns` — List email campaigns with stats
- `mcp__mailchimp__get_campaign` — Get campaign details by ID

### Audiences / Lists
- `mcp__mailchimp__list_lists` — List all audiences
- `mcp__mailchimp__get_list` — Get audience details

### Subscribers / Members
- `mcp__mailchimp__list_members` — List subscribers in an audience
- `mcp__mailchimp__get_member` — Get subscriber details (requires list ID + subscriber hash)

### Reports
- `mcp__mailchimp__list_campaign_reports` — Campaign performance reports (opens, clicks, bounces)
- `mcp__mailchimp__get_campaign_report` — Detailed report for a specific campaign

### Automations
- `mcp__mailchimp__list_automations` — List automation workflows
- `mcp__mailchimp__get_automation` — Get automation details

### Segments
- `mcp__mailchimp__list_segments` — View audience segments

### Templates
- `mcp__mailchimp__list_templates` — Email templates

### Common Mailchimp Tasks

| Task | Approach |
|------|----------|
| "How are our emails performing?" | `list_campaign_reports` — check open/click rates |
| "How many subscribers?" | `list_lists` — check member count |
| "Who opened campaign X?" | `get_campaign_report` with campaign ID |
| "Show our automations" | `list_automations` |
| "Segment breakdown" | `list_segments` for a given list |

---

## Instagram / Social Analytics MCP Tools

Connect to your Instagram Business account via the Meta Graph API.

**Recommended MCP Server:** [BilalTariq01/instagram-analytics-mcp](https://github.com/BilalTariq01/instagram-analytics-mcp)

### Instagram Tools
- `instagram_list_accounts` — Discover linked Business accounts
- `instagram_get_profile` — Account profile information
- `instagram_get_account_insights` — Account-level analytics (impressions, reach, profile views, follower count)
  - Requires: `metrics`, `metric_type`, `period`
- `instagram_list_media` — Recent posts
- `instagram_get_media_details` — Specific post details (requires `media_id`)
- `instagram_get_media_insights` — Post-level metrics (requires `media_id`, `metrics`)
- `instagram_get_stories` — Recent stories
- `instagram_get_hashtag_search` — Search hashtag IDs (requires `hashtag`)
- `instagram_get_hashtag_media` — Media for a hashtag (requires `hashtag_id`)
- `instagram_get_content_publishing_limit` — Rate limit status
- `instagram_get_mentioned_media` — Media where account is tagged

### Facebook Page Tools
- `facebook_list_pages` — Accessible pages
- `facebook_get_page_details` — Page information
- `facebook_get_page_insights` — Page analytics (requires `metrics`)
- `facebook_get_post_insights` — Post metrics (requires `post_id`, `metrics`)
- `facebook_list_posts_with_insights` — Posts with inline engagement data
- `facebook_get_page_feed` — Feed with engagement data
- `facebook_list_known_metrics` — Supported metrics reference
- `facebook_validate_token` — Token verification

### Common Instagram Tasks

| Task | Approach |
|------|----------|
| "How's our Instagram doing?" | `instagram_get_account_insights` — reach, impressions, followers |
| "Best performing posts" | `instagram_list_media` then `instagram_get_media_insights` for each |
| "Follower growth" | `instagram_get_account_insights` with follower metrics |
| "Post engagement breakdown" | `instagram_get_media_insights` with likes, comments, shares, saves |
| "Story performance" | `instagram_get_stories` + insights |
| "Hashtag research" | `instagram_get_hashtag_search` + `instagram_get_hashtag_media` |

### Token Management

The Instagram MCP requires a Meta Graph API access token. Tokens are short-lived (~1-2 hours) by default.

**Required permissions:**
- `instagram_basic`
- `instagram_manage_insights`
- `pages_read_engagement`

**To generate a token:**
1. Go to [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
2. Select your Meta App
3. Add required permissions
4. Click "Generate Access Token"
5. In the authorization popup, select your Facebook Page (linked to your Instagram Business account)
6. Copy the token

**To exchange for a long-lived token (60 days):**
```bash
curl -s "https://graph.facebook.com/v25.0/oauth/access_token?grant_type=fb_exchange_token&client_id=YOUR_APP_ID&client_secret=YOUR_APP_SECRET&fb_exchange_token=SHORT_LIVED_TOKEN"
```

---

## Matomo Web Analytics MCP Tools

Connect to your Matomo instance for website traffic and visitor analytics.

**Recommended MCP Server:** [kitconcept/matomo-mcp](https://github.com/kitconcept/matomo-mcp)

### Tools
- `mcp__matomo__get_site_info` — Site name, URLs, timezone, creation date
- `mcp__matomo__get_visits_summary` — Total visits, unique visitors, actions, bounce rate, visit duration
  - Params: `site_id`, `date` (default "today"), `period` (day/week/month/year/range)
- `mcp__matomo__get_page_urls` — Most visited pages with pageviews, unique views, bounce rate, time on page
- `mcp__matomo__get_referrers` — Traffic sources (search engines, websites, social media, direct)
- `mcp__matomo__get_countries` — Visitor geography with visit counts and actions
- `mcp__matomo__get_browsers` — Browser usage statistics
- `mcp__matomo__get_user_settings` — Device types (desktop, mobile, tablet) with usage stats
- `mcp__matomo__query_custom_report` — Execute any Matomo API method for advanced reporting
  - Params: `method` (e.g. "Actions.getPageTitles", "Goals.get"), `site_id`, `date`, `period`, `additional_params` (JSON string)

### Date Formats
- Single date: `"2026-03-01"`, `"today"`, `"yesterday"`
- Relative: `"last7"`, `"last30"`, `"previous30"`
- Range (with `period: "range"`): `"2026-01-01,2026-03-13"`

### Common Matomo Tasks

| Task | Approach |
|------|----------|
| "How much traffic this month?" | `get_visits_summary` with `period: "month"`, `date: "today"` |
| "Top pages" | `get_page_urls` with desired period |
| "Where's our traffic coming from?" | `get_referrers` — shows search, social, direct, referral |
| "Visitor countries" | `get_countries` — geographic breakdown |
| "Mobile vs desktop" | `get_user_settings` — device type split |
| "Campaign landing page performance" | `get_page_urls` filtered to campaign URLs |
| "Custom report" | `query_custom_report` with any Matomo API method |

---

## Cross-Platform Analysis

Combine all platforms for full-funnel fundraising insights:

| Analysis | How |
|----------|-----|
| Social post → donation spike | Compare `instagram_get_media_insights` dates with Donorbox `list_donations` `date_from`/`date_to` |
| Email → donation conversion | Match Mailchimp `list_campaign_reports` send dates with Donorbox donation spikes |
| Social → email → donation funnel | Instagram reach → Mailchimp open rates → Donorbox revenue for same time period |
| Top donor on socials? | Look up Donorbox donor email in Mailchimp `list_members`, cross-ref IG engagement |
| Monthly full report | Pull all platforms: IG reach/engagement, email open/click rates, donation totals, web traffic |
| Campaign attribution | Match UTM params in Donorbox donations with Mailchimp campaign IDs and IG post timing |
| Website → donation funnel | Matomo `get_visits_summary` + `get_page_urls` for donation pages → Donorbox revenue for same period |
| Traffic source ROI | Matomo `get_referrers` to see which channels drive traffic → cross-ref with Donorbox donation dates |
| Email → website → donation | Mailchimp send dates → Matomo traffic spikes → Donorbox donation spikes |
| Social → website traffic | Compare IG post dates with Matomo `get_referrers` (social referrals) and `get_visits_summary` |
