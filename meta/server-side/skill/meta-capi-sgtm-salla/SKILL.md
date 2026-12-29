---
name: meta-capi-sgtm-salla
description: Use when asked to install, set up, improve or audit the Meta Conversions API (server-side Meta events, CAPI, Event Match Quality) for a Salla store through a server Google Tag Manager container on Stape, using a GTM MCP server.
---

# Meta Conversions API via server GTM — Salla stores

Read `master.md` first (embedded in a pasted prompt). Its event-source question, matrix and identity rules govern this workflow. Ask the user which event source the store uses before anything else. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

## Before building or auditing

Read `foundation.md` (the SERVER-SIDE FOUNDATION section below if this is a pasted prompt) completely, then `reference.md`. The foundation defines the transport, the identity variable, customer-data persistence, the event ID and the single-source rule. This skill adds only what is specific to Meta.

For an audit, open Preview on the named workspaces and skip all write steps. For a build, verify the store's actual pushes, consent rules, dataset ID and installed template versions first. Treat the examples as fixtures. Never publish. Mark missing evidence unverified.

## Step 0 — Inputs gate

```
GTM account .................. <name or ID>
Web container ................ <GTM-XXXXXXX>
Server container ............. <GTM-XXXXXXX>
Tagging server URL ........... <https://sst.example.com>
Meta dataset (Pixel) ID ...... <15–16 digits>
Access token ................. the owner pastes it into the Constant in GTM. Never ask for it in chat.
Purchase value basis ......... <net merchandise | paid total>
```

If any is missing: ask for it and **stop**. No GTM reads, no browsing.

## What gets built

One server tag per event on the Stape **Facebook Conversion API** template, each fed by the web Data Tag that fires on the same trigger as the matching `EA - Meta Pixel - <Event>` tag.

| Server tag | Meta event | Web Data Tag event name | Browser twin |
|---|---|---|---|
| `EA - Meta CAPI - PageView` | PageView | `PageView` | `EA - Meta Pixel - PageView` |
| `EA - Meta CAPI - ViewContent` | ViewContent | `ViewContent` | `EA - Meta Pixel - ViewContent` |
| `EA - Meta CAPI - Search` | Search | `Search` | `EA - Meta Pixel - Search` |
| `EA - Meta CAPI - AddToWishlist` | AddToWishlist | `AddToWishlist` | `EA - Meta Pixel - AddToWishlist` |
| `EA - Meta CAPI - AddToCart` | AddToCart | `AddToCart` | `EA - Meta Pixel - AddToCart` |
| `EA - Meta CAPI - InitiateCheckout` | InitiateCheckout | `InitiateCheckout` | `EA - Meta Pixel - InitiateCheckout` |
| `EA - Meta CAPI - Purchase` | Purchase | `Purchase` | `EA - Meta Pixel - Purchase` |

The client-side Meta skill must be built first. This skill then changes it as the foundation's section 11 says.

## Workflow

1. Locate both containers. Create a workspace named `EA - Meta CAPI` in each.
2. Single-source check (foundation section 12). A native Salla Meta integration, a theme `fbq`, a second GTM load or a Meta-enabled Conversions API on the dataset means double counting: stop and report.
3. Read the installed templates' real tag types: Data Tag and Meta Pixel (web), Facebook Conversion API and Data Client (server). Ask the owner to install any that is missing.
4. Audit existing triggers, variables, tags, clients and transformations in both containers. Reuse by path and by purpose.
5. Web: use the shared identity variable, event IDs and shared triggers. Build the Data Tags for the actions of the chosen event source, with the identity storage rows of foundation section 4.
6. Server: Data Client, Event Data variables, location variables, triggers, then the seven tags (`reference.md`).
7. Verify: compile both workspaces, run the foundation's section 14 and this reference's Meta checks. Report and stop.

## Hard rules

1. **Never publish and never create a container version.**
2. **Same event name and same event ID** on the Pixel tag and the Conversions API tag of each event. Purchase uses the order ID.
3. **Matching is on by default** on every event. Stored identity and Event Enhancement stay on (foundation section 4).
4. **Map server event data and user data by hand, automap off, and never bind an identity row to a variable that ignores the stored value.** In this template an empty row erases what Event Enhancement restored. Use the `EA - Meta User - *` and `EA - Field - *` variables (reference; foundation 9.5).
5. **`fbc` and `fbp` rows use `EA - Field - fbc` and `EA - Field - fbp` only.** With automap off they are required; bound to a plain cookie variable they erase the value on a first visit.
6. **Never fabricate `fbc`, never send a guest token as `external_id`, never send a hash of an empty string.**
7. The access token lives only in the server Constant `EA - Meta CAPI - access_token`, typed by the owner. Never print, log or commit it.
8. Reuse before creating; never rename, edit or delete anything that already existed without saying so in the report.
9. Every entity gets a folder and a `notes` value.

## Report

Containers, workspaces, template versions · created versus reused · single-source findings · which identity sources exist on this store · which location option is in use · the decisions still open (consent, plain or hashed storage, age rule, webhook route, value basis) · test results per check, with unverified items named · "nothing is published". Then stop.