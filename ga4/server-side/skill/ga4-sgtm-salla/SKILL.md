---
name: ga4-sgtm-salla
description: Use when asked to route, set up or audit Google Analytics 4 for a Salla store through a server Google Tag Manager container on Stape (server-side GA4, first-party tagging server), using a GTM MCP server.
---

# GA4 through server GTM — Salla stores

Read `master.md` first (embedded in a pasted prompt). Its event-source question, matrix and identity rules govern this workflow. Ask the user which event source the store uses before anything else. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

## Before building or auditing

Read `foundation.md` (the SERVER-SIDE FOUNDATION section below if this is a pasted prompt), then `reference.md`. GA4 does not use the Data Tag transport: the web Google tag sends its hits to the tagging server, a GA4 client claims them, and one server tag forwards them. The foundation still governs identity, the purchase rules, consent and the single-source rule.

The client-side GA4 skill (`ga4-gtm-salla`) defines the events, parameters and revenue rules. Build it first. This skill covers only the server container and the web settings that route to it. Never publish.

## Step 0 — Inputs gate

```
GTM account, web container, server container
Tagging server URL ........... <https://sst.example.com>
GA4 measurement ID ........... <G-XXXXXXXXXX>
```

If any is missing: ask for it and **stop**.

## What gets built

| Where | Entity | Purpose |
|---|---|---|
| Web | Google tag setting `server_container_url` | Sends every GA4 hit to the tagging server |
| Server | Client `GA4` (`gaaw_client`) | Claims the hits, manages the `FPID` cookie |
| Server | Tag `EA - GA4 - Forward` (`sgtmgaaw`) | Forwards every hit to GA4 |
| Server | Transformation `EA - GA4 - Exclude customer and Ads-only data` | Keeps customer data and Ads-only parameters out of GA4 |
| Server | Trigger `EA - Trigger - GA4 - all` | `Client Name` equals `GA4` |

## Hard rules

1. **Never publish and never create a container version.**
2. **One GA4 stream, one route.** The web container, the server tag and Salla's native Google Analytics integration must not send the same events to the same measurement ID twice. A `services::google_analytics.init` push or `store.google_analytics_id` non-null means a native integration: stop and report.
3. **No customer data in GA4.** Email, phone, names, birth date and address never reach GA4 as parameters. `user_id` is the signed-in Salla customer ID only.
4. One purchase per order, with `transaction_id` = the order ID.
5. Reuse before creating; every entity gets a folder and a `notes` value.

## Report

Containers, created versus reused, single-source findings, what the transformation removes, test results with unverified items named, "nothing is published". Then stop.