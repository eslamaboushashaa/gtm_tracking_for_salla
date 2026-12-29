---
name: google-ads-sgtm-salla
description: Use when asked to install, set up or audit Google Ads conversion tracking and enhanced conversions for a Salla store through a server Google Tag Manager container on Stape, using a GTM MCP server.
---

# Google Ads through server GTM — Salla stores

Read `master.md` first (embedded in a pasted prompt). Its event-source question, matrix and identity rules govern this workflow. Ask the user which event source the store uses before anything else. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

## Before building or auditing

Read `foundation.md` (the SERVER-SIDE FOUNDATION section below if this is a pasted prompt), then `reference.md`. Google Ads server tags run from the GA4 hits the server container already receives; build the GA4 server-side skill first. The client-side Google Ads skill (`google-ads-gtm-salla`) defines the conversion actions and the revenue policy. This skill covers the server tags and enhanced conversions. Never publish.

## Step 0 — Inputs gate

```
GTM account, web container, server container
Tagging server URL ........... <https://sst.example.com>
Google Ads conversion ID ..... <digits>
Conversion label per action .. <purchase, and any secondary actions>
GA4 measurement ID ........... <G-XXXXXXXXXX>
Purchase value basis ......... <net merchandise | paid total>
Enhanced conversions ......... optional, only for an eligible approved account
```

Resolve required inputs first. Missing EC approval disables only EC. The base conversion can proceed if eligible.

## What gets built

| Server entity | Type | Fires on |
|---|---|---|
| `EA - Google Ads - Conversion Linker` | Conversion Linker | each permitted hit for the selected GA4 stream |
| `EA - Google Ads - Purchase` | Google Ads Conversion Tracking | GA4 `purchase` |
| optional secondary actions (`BeginCheckout`, `ViewItem`) | Google Ads Conversion Tracking | their GA4 events |

## Hard rules

1. **Never publish and never create a container version.**
2. **One purchase conversion per order.** One conversion action is primary. The web container has no second Ads purchase tag, and Salla's native Google Ads integration (`services::adwords.init`) must not fire the same label.
3. **Every label belongs to the conversion ID it is used with.** A label copied from another account silently sends conversions elsewhere.
4. **The order ID travels with the purchase** so Google can deduplicate.
5. **User-provided data goes to Google Ads only**, never to GA4. Address fields other than names are never hashed.
6. Reuse before creating; every entity gets a folder and a `notes` value.

## Report

Containers, created versus reused, single-source findings, which action is primary, test results with unverified items named, "nothing is published". Then stop.