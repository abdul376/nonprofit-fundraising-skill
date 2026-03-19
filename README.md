# Nonprofit Digital Fundraising Skill for Claude Code

A Claude Code skill and MCP server bundle that gives nonprofits AI-powered access to their fundraising data across Donorbox, Mailchimp, Instagram, and Matomo — from a single conversational interface.

## What This Does

Instead of logging into four different platforms to understand how a campaign performed, you ask Claude:

> "How did our end-of-year campaign perform across email, social, and donations?"

Claude pulls live data from all your platforms and gives you a unified answer — with the numbers, not just a summary.

### Capabilities

- **Donation analytics** — revenue, donor counts, recurring plans, campaign breakdowns (via Donorbox)
- **Email performance** — open rates, click rates, subscriber growth, automation stats (via Mailchimp)
- **Social media insights** — reach, engagement, post-level analytics (via Instagram/Meta Graph API)
- **Website analytics** — traffic sources, visitor flows, conversion funnels (via Matomo)
- **Cross-platform analysis** — correlate an Instagram post with a donation spike, or an email send with website traffic

### Example Queries

| Question | What happens |
|----------|-------------|
| "How much have we raised this month?" | Pulls Donorbox donation data, sums by date range |
| "Who are our top 10 donors?" | Queries Donorbox donors, ranks by lifetime total |
| "How did last week's email perform?" | Fetches Mailchimp campaign reports |
| "Which Instagram posts drove the most engagement?" | Pulls post-level insights from Meta Graph API |
| "Show me the full funnel for the March campaign" | Combines Instagram reach + email opens + website visits + donation conversions |
| "Active recurring donors vs last quarter" | Compares Donorbox plan data across time periods |

## Architecture

```
┌─────────────────────────────────────────────┐
│         Claude Code + Skill                  │
│    (digitalfundraising SKILL.md)             │
│                                              │
│    Orchestrates all MCP servers into         │
│    unified fundraising workflows             │
├──────────┬──────────┬──────────┬────────────┤
│ Donorbox │ Mailchimp│ Instagram│  Matomo    │
│   MCP    │   MCP    │   MCP    │   MCP     │
│(included)│          │          │           │
└──────────┴──────────┴──────────┴────────────┘
     ↓           ↓          ↓          ↓
  Donorbox   Mailchimp   Meta       Matomo
    API        API      Graph API   API
```

## Quick Start

### 1. Install the Donorbox MCP Server (included)

```bash
cd donorbox-mcp
npm install
```

Add to Claude Code:

```bash
claude mcp add -s user donorbox node /path/to/nonprofit-fundraising-skill/donorbox-mcp/index.js \
  -e DONORBOX_EMAIL=your@email.com \
  -e DONORBOX_API_KEY=your_api_key
```

Get your API key from [Donorbox Settings > API & Zapier Integration](https://donorbox.org/org_admin/api_keys).

### 2. Install the Mailchimp MCP Server

We recommend the [Mailchimp MCP from the Claude MCP directory](https://github.com/anthropics/claude-code/blob/main/docs/mcp.md). Install it as a global MCP server:

```bash
claude mcp add -s user mailchimp -- npx -y @anthropic-ai/mailchimp-mcp \
  -e MAILCHIMP_API_KEY=your_api_key
```

### 3. Install the Instagram/Meta MCP Server (optional)

We use [BilalTariq01/instagram-analytics-mcp](https://github.com/BilalTariq01/instagram-analytics-mcp):

```bash
git clone https://github.com/BilalTariq01/instagram-analytics-mcp.git
cd instagram-analytics-mcp
npm install && npm run build

claude mcp add -s user social-analytics node /path/to/instagram-analytics-mcp/dist/index.js \
  -e INSTAGRAM_ACCESS_TOKEN=your_token \
  -e INSTAGRAM_ACCOUNT_ID=your_ig_account_id \
  -e FACEBOOK_PAGE_ID=your_page_id
```

You'll need a Meta Developer App with `instagram_basic`, `instagram_manage_insights`, and `pages_read_engagement` permissions.

### 4. Install the Matomo MCP Server (optional)

We use [kitconcept/matomo-mcp](https://github.com/kitconcept/matomo-mcp):

```bash
pip install matomo-mcp

claude mcp add -s user matomo -- python -m matomo_mcp \
  -e MATOMO_URL=https://your-matomo-instance.com \
  -e MATOMO_TOKEN=your_api_token
```

### 5. Install the Skill

Copy the `skill/` directory to your Claude Code skills location:

```bash
cp -r skill/ ~/.claude/skills/digitalfundraising/
```

Then invoke it in Claude Code with `/digitalfundraising`.

## What's Included

```
nonprofit-fundraising-skill/
├── README.md
├── LICENSE
├── skill/
│   └── SKILL.md              # The Claude Code skill definition
└── donorbox-mcp/
    ├── index.js               # Donorbox MCP server
    └── package.json
```

### Donorbox MCP Server

The included Donorbox MCP server provides these tools:

| Tool | Description |
|------|-------------|
| `list_campaigns` | Campaigns with goal, total raised, donation count |
| `list_donations` | Donations with rich filtering (donor, campaign, date, amount) |
| `list_donors` | Donors with contact info and lifetime totals |
| `list_plans` | Recurring donation subscriptions with status |
| `list_events` | Fundraising events |
| `list_tickets` | Event tickets |
| `list_purchases` | Ticket purchases |

All tools support pagination (`page`, `per_page`, `order`).

## Customisation

The skill file (`skill/SKILL.md`) is a Markdown document that tells Claude Code how to use the MCP tools. You can customise it for your organisation:

- Add org-specific common queries
- Adjust the cross-platform analysis workflows
- Add additional MCP servers (e.g. Stripe, GoFundMe, HubSpot)
- Remove sections for platforms you don't use

## Requirements

- [Claude Code](https://claude.com/claude-code) with an active subscription
- Node.js 18+
- A Donorbox account with API access
- (Optional) Mailchimp, Instagram Business, and/or Matomo accounts

## Background

This tooling was originally built for [ELSC (European Legal Support Center)](https://elsc.support) to operationalise their digital fundraising infrastructure. It replaced a planned multi-vendor integration stack (DonorBox → Zapier → Dynamics 365) with a simpler, cheaper, AI-powered alternative.

Results from first deployment:
- 104% year-over-year fundraising growth
- Cross-platform campaign analytics in seconds instead of hours
- Quarterly reporting reduced from weeks to hours
- ~90% cost reduction vs planned SaaS integration stack

## License

MIT
