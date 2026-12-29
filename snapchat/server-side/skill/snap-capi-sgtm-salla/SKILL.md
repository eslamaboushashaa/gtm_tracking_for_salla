---
name: snap-capi-sgtm-salla
description: Use when asked to install, set up, improve or audit the Snapchat Conversions API (server-side Snap events, match quality, deduplication with the Snap Pixel) for a Salla store through a server Google Tag Manager container on Stape, using a GTM MCP server.
---

# Snapchat Conversions API via server GTM — Salla stores

Read `master.md` first (embedded in a pasted prompt). Its event-source question, matrix and identity rules govern this workflow. Ask the user which event source the store uses before anything else. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

## Before building or auditing

Read `foundation.md` (the SERVER-SIDE FOUNDATION section below if this is a pasted prompt) completely, then `reference.md`. The foundation defines the transport, the identity variable, customer-data persistence, the event ID and the single-source rule. This skill adds only what is specific to Snapchat.

For an audit, open Preview on the named workspaces and skip all write steps. For a build, verify the store's actual pushes, consent rules, pixel ID and installed template versions first. Never publish. Mark missing evidence unverified.

## Step 0 — Inputs gate

```
GTM account .................. <name or ID>
Web container ................ <GTM-XXXXXXX>
Server container ............. <GTM-XXXXXXX>
Tagging server URL ........... <https://sst.example.com>
Snap Pixel ID ................ <UUID from Snap Events Manager>
Access token ................. the owner pastes it into the Constant in GTM. Never ask for it in chat.
Purchase value basis ......... <net merchandise | paid total>
```

If any is missing: ask for it and **stop**.

## What gets built

One server tag per event on a Snapchat Conversions API template, fed by the same web Data Tags every platform uses.

| Server tag | Snap event | Web Data Tag event name | Browser twin |
|---|---|---|---|
| `EA - Snap CAPI - PAGE_VIEW` | `PAGE_VIEW` | `PageView` | `EA - Snap Pixel - PAGE_VIEW` |
| `EA - Snap CAPI - VIEW_CONTENT` | `VIEW_CONTENT` | `ViewContent` | `EA - Snap Pixel - VIEW_CONTENT` |
| `EA - Snap CAPI - SEARCH` | `SEARCH` | `Search` | `EA - Snap Pixel - SEARCH` |
| `EA - Snap CAPI - ADD_TO_WISHLIST` | `ADD_TO_WISHLIST` | `AddToWishlist` | `EA - Snap Pixel - ADD_TO_WISHLIST` |
| `EA - Snap CAPI - ADD_CART` | `ADD_CART` | `AddToCart` | `EA - Snap Pixel - ADD_CART` |
| `EA - Snap CAPI - START_CHECKOUT` | `START_CHECKOUT` | `InitiateCheckout` | `EA - Snap Pixel - START_CHECKOUT` |
| `EA - Snap CAPI - PURCHASE` | `PURCHASE` | `Purchase` | `EA - Snap Pixel - PURCHASE` |

The client-side Snapchat skill must be built first. This skill then changes it as the foundation's section 11 says.

## Workflow

1. Locate both containers. Create a workspace named `EA - Snap CAPI` in each.
2. Single-source check (foundation section 12). `store.snapchat_pixel_id` non-null in Salla's first push means a native integration: stop and report.
3. Read the installed templates' real tag types: Data Tag and Snap Pixel (web), the Snapchat Conversions API template and Data Client (server).
4. Audit both containers. Reuse by path and by purpose.
5. Web: the foundation's identity, storage, event ID and Data Tags. Put the dedup ID and matching data on every Snap Pixel tag.
6. Server: Event Data variables, location variables, triggers, then the tags (`reference.md`).
7. Verify with the foundation's section 14 and this reference's Snapchat checks. Report and stop.

## Hard rules

1. **Never publish and never create a container version.**
2. **Same event and same ID**: the Pixel's `client_dedup_id` equals the server `event_id`. Purchase uses the order ID, and both sides also send it as the transaction ID.
3. **`client_dedup_id` goes in the Pixel template's own field**, never in `additional_init_data`, which reaches only the init call.
4. **`sc_click_id` is the click ID (`ScCid` / `_scclid`). `sc_cookie1` is `_scid`.** Never map one to the other.
5. **Permitted matching data on each eligible event**: email, phone, first and last name, `external_id`, location, IP and user agent.
6. Never fabricate a click ID. Never send a guest token as `external_id`.
7. The access token lives only in the server Constant `EA - Snap CAPI - access_token`, typed by the owner.
8. **Stape template: map server data and user data by hand, automap off** (foundation 9.5). Event time, IP, user agent, `sc_click_id` and `sc_cookie1` are then required rows.
9. Reuse before creating; every entity gets a folder and a `notes` value.

## Report

As the Meta server-side skill: containers, templates, created versus reused, single-source findings, open decisions, test results with unverified items named, "nothing is published". Then stop.