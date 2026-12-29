---
name: tiktok-events-api-sgtm-salla
description: Use when asked to install, set up, improve or audit the TikTok Events API (server-side TikTok events, match quality, deduplication with the TikTok Pixel) for a Salla store through a server Google Tag Manager container on Stape, using a GTM MCP server.
---

# TikTok Events API via server GTM — Salla stores

Read `master.md` first (embedded in a pasted prompt). Its event-source question, matrix and identity rules govern this workflow. Ask the user which event source the store uses before anything else. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

## Before building or auditing

Read `foundation.md` (the SERVER-SIDE FOUNDATION section below if this is a pasted prompt) completely, then `reference.md`. The foundation defines the transport, the identity variable, customer-data persistence, the event ID and the single-source rule. This skill adds only what is specific to TikTok.

For an audit, open Preview on the named workspaces and skip all write steps. For a build, verify the store's actual pushes, consent rules, pixel ID and installed template versions first. Never publish. Mark missing evidence unverified.

## Step 0 — Inputs gate

```
GTM account .................. <name or ID>
Web container ................ <GTM-XXXXXXX>
Server container ............. <GTM-XXXXXXX>
Tagging server URL ........... <https://sst.example.com>
TikTok Pixel ID .............. <from TikTok Events Manager>
Access token ................. the owner pastes it into the Constant in GTM. Never ask for it in chat.
Purchase value basis ......... <net merchandise | paid total>
```

If any is missing: ask for it and **stop**.

## What gets built

One server tag per event on the Stape **TikTok Events API** template, fed by the same web Data Tags every platform uses.

| Server tag | TikTok event | Web Data Tag event name | Browser twin |
|---|---|---|---|
| `EA - TikTok EAPI - Pageview` | only when paired IDs are possible | `PageView` | otherwise browser only |
| `EA - TikTok EAPI - ViewContent` | `ViewContent` | `ViewContent` | `EA - TikTok Pixel - ViewContent` |
| `EA - TikTok EAPI - Search` | `Search` | `Search` | `EA - TikTok Pixel - Search` |
| `EA - TikTok EAPI - AddToWishlist` | `AddToWishlist` | `AddToWishlist` | `EA - TikTok Pixel - AddToWishlist` |
| `EA - TikTok EAPI - AddToCart` | `AddToCart` | `AddToCart` | `EA - TikTok Pixel - AddToCart` |
| `EA - TikTok EAPI - InitiateCheckout` | `InitiateCheckout` | `InitiateCheckout` | `EA - TikTok Pixel - InitiateCheckout` |
| `EA - TikTok EAPI - Purchase` | the same purchase event name the Pixel tag sends | `Purchase` | `EA - TikTok Pixel - CompletePayment` (or the store's purchase tag) |

The client-side TikTok skill must be built first. This skill then changes it as the foundation's section 11 says.

## Workflow

1. Locate both containers. Create a workspace named `EA - TikTok EAPI` in each.
2. Single-source check (foundation section 12). Salla's native TikTok integration shows as a `services::tiktok_pixel.init` push and loads the same pixel: stop and report.
3. Read the installed templates' real tag types: Data Tag and the TikTok Pixel templates (web), TikTok Events API and Data Client (server).
4. Audit both containers. Reuse by path and by purpose.
5. Web: the foundation's identity, storage, event ID and Data Tags. Add the TikTok rows to the Data Tags. Put the event ID and matching data on every TikTok Pixel tag.
6. Server: Event Data variables, location variables, triggers, then the tags (`reference.md`).
7. Verify with the foundation's section 14 and this reference's TikTok checks. Report and stop.

## Hard rules

1. **Never publish and never create a container version.**
2. **Same event name and same event ID** on the Pixel call and the Events API tag. Purchase uses the order ID.
3. **Permitted matching data on each eligible event**: email, phone in E.164, `external_id`, first and last name, plus `ttclid`, `_ttp`, IP and user agent.
4. **`city`, `state` and `country` are sent as plain text.** This template does not hash them; a hash there is garbage.
5. Never fabricate `ttclid`. Never send a guest token as `external_id`.
6. The access token lives only in the server Constant `EA - TikTok EAPI - access_token`, typed by the owner.
7. **Map common event data, page data and user data by hand, automap off** (foundation 9.5). `eventTime`, `ip`, `user_agent`, `ttclid` and `ttp` are then required rows.
8. Reuse before creating; every entity gets a folder and a `notes` value.

## Report

As the Meta server-side skill: containers, templates, created versus reused, single-source findings, open decisions, test results with unverified items named, "nothing is published". Then stop.