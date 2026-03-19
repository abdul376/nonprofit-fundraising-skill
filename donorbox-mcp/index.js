#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const DONORBOX_EMAIL = process.env.DONORBOX_EMAIL;
const DONORBOX_API_KEY = process.env.DONORBOX_API_KEY;
const BASE_URL = "https://donorbox.org/api/v1";

if (!DONORBOX_EMAIL || !DONORBOX_API_KEY) {
  console.error("DONORBOX_EMAIL and DONORBOX_API_KEY environment variables are required");
  process.exit(1);
}

const authHeader = "Basic " + Buffer.from(`${DONORBOX_EMAIL}:${DONORBOX_API_KEY}`).toString("base64");

async function donorboxFetch(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Donorbox API error ${res.status}: ${text}`);
  }

  return res.json();
}

const server = new McpServer({
  name: "donorbox",
  version: "1.0.0",
});

// Campaigns
server.tool(
  "list_campaigns",
  "List fundraising campaigns. Returns campaign details including goal, total raised, and donation count.",
  {
    id: z.number().optional().describe("Filter by campaign ID"),
    name: z.string().optional().describe("Filter by campaign name"),
    page: z.number().optional().describe("Page number (default 1)"),
    per_page: z.number().optional().describe("Results per page (default 50, max 100)"),
    order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
  },
  async (params) => {
    const data = await donorboxFetch("/campaigns", params);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// Donations
server.tool(
  "list_donations",
  "List donations with filtering by donor, campaign, date range, and amount. Includes donor info, payment details, UTM tracking, and custom questions.",
  {
    id: z.number().optional().describe("Filter by donation ID"),
    email: z.string().optional().describe("Filter by donor email"),
    donor_id: z.number().optional().describe("Filter by donor ID"),
    first_name: z.string().optional().describe("Filter by donor first name"),
    last_name: z.string().optional().describe("Filter by donor last name"),
    campaign_id: z.number().optional().describe("Filter by campaign ID"),
    campaign_name: z.string().optional().describe("Filter by campaign name"),
    date_from: z.string().optional().describe("Start date (YYYY-mm-dd)"),
    date_to: z.string().optional().describe("End date (YYYY-mm-dd)"),
    amount_usd_min: z.number().optional().describe("Minimum donation amount in USD"),
    amount_usd_max: z.number().optional().describe("Maximum donation amount in USD"),
    page: z.number().optional().describe("Page number"),
    per_page: z.number().optional().describe("Results per page (max 100)"),
    order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
  },
  async (params) => {
    const apiParams = { ...params };
    if (apiParams.amount_usd_min !== undefined) {
      apiParams["amount[usd][min]"] = apiParams.amount_usd_min;
      delete apiParams.amount_usd_min;
    }
    if (apiParams.amount_usd_max !== undefined) {
      apiParams["amount[usd][max]"] = apiParams.amount_usd_max;
      delete apiParams.amount_usd_max;
    }
    const data = await donorboxFetch("/donations", apiParams);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// Donors
server.tool(
  "list_donors",
  "List donors with their contact info, total donations by currency, and last donation date.",
  {
    id: z.number().optional().describe("Filter by donor ID"),
    email: z.string().optional().describe("Filter by donor email"),
    first_name: z.string().optional().describe("Filter by first name"),
    last_name: z.string().optional().describe("Filter by last name"),
    donor_name: z.string().optional().describe("Filter by full donor name"),
    page: z.number().optional().describe("Page number"),
    per_page: z.number().optional().describe("Results per page (max 100)"),
    order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
  },
  async (params) => {
    const data = await donorboxFetch("/donors", params);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// Plans (recurring donations)
server.tool(
  "list_plans",
  "List recurring donation plans. Shows donor, campaign, amount, frequency, status, and next donation date.",
  {
    email: z.string().optional().describe("Filter by donor email"),
    donor_id: z.number().optional().describe("Filter by donor ID"),
    first_name: z.string().optional().describe("Filter by donor first name"),
    last_name: z.string().optional().describe("Filter by donor last name"),
    donor_name: z.string().optional().describe("Filter by full donor name"),
    campaign_id: z.number().optional().describe("Filter by campaign ID"),
    campaign_name: z.string().optional().describe("Filter by campaign name"),
    date_from: z.string().optional().describe("Filter plans started after this date (YYYY-mm-dd)"),
    date_to: z.string().optional().describe("Filter plans started before this date (YYYY-mm-dd)"),
    page: z.number().optional().describe("Page number"),
    per_page: z.number().optional().describe("Results per page (max 100)"),
    order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
  },
  async (params) => {
    const data = await donorboxFetch("/plans", params);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// Events
server.tool(
  "list_events",
  "List fundraising events with total raised, donation count, and ticket count.",
  {
    page: z.number().optional().describe("Page number"),
    per_page: z.number().optional().describe("Results per page (max 100)"),
    order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
  },
  async (params) => {
    const data = await donorboxFetch("/events", params);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// Tickets
server.tool(
  "list_tickets",
  "List event tickets with pricing, ticket type, and transaction details.",
  {
    payment_status: z.string().optional().describe("Filter by payment status (e.g. 'refunded')"),
    page: z.number().optional().describe("Page number"),
    per_page: z.number().optional().describe("Results per page (max 100)"),
    order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
  },
  async (params) => {
    const data = await donorboxFetch("/tickets", params);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// Purchases
server.tool(
  "list_purchases",
  "List event ticket purchases with amount, status, and ticket breakdown.",
  {
    payment_status: z.enum(["succeeded", "pending", "failed", "refunded"]).optional().describe("Filter by status (default: succeeded)"),
    page: z.number().optional().describe("Page number"),
    per_page: z.number().optional().describe("Results per page (max 100)"),
    order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
  },
  async (params) => {
    const data = await donorboxFetch("/purchases", params);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  }
);

// Strip keys starting with $ from tool schemas to avoid Anthropic API
// rejecting property keys that don't match ^[a-zA-Z0-9_.-]{1,64}$
function stripDollarKeys(obj) {
  if (typeof obj !== "object" || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(stripDollarKeys);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith("$")) continue;
    out[k] = stripDollarKeys(v);
  }
  return out;
}

// Patch the internal tools/list handler to strip $ keys from schemas
const innerServer = server.server;
const originalHandler = innerServer._requestHandlers.get("tools/list");
innerServer._requestHandlers.set("tools/list", async (request, extra) => {
  const result = await originalHandler(request, extra);
  if (result?.tools) {
    result.tools = result.tools.map((tool) => ({
      ...tool,
      inputSchema: stripDollarKeys(tool.inputSchema),
    }));
  }
  return result;
});

const transport = new StdioServerTransport();
await server.connect(transport);
