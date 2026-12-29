# Meta (Facebook) Pixel via GTM — Salla

Read [Master instructions](../MASTER.md) first. Ask the user which event source the store uses: the Stape app's events or Salla's own events. Native Salla names and paths below apply only to the native adapter. Verify the actual store before creating any trigger.

| Route | Folder | What it builds |
|---|---|---|
| Client-side (web GTM) | [`client-side/`](client-side/) | Meta Pixel in the browser |
| Server-side (server GTM on Stape) | [`server-side/`](server-side/) | Meta Conversions API, sharing one event ID and the same customer data with the browser tags |

Build client-side first, then server-side. The rest of this page describes the client-side build.

A workflow that lets an LLM agent install the Meta (Facebook) Pixel and its conversion events on **any Salla store** through Google Tag Manager.

Verify this sample workflow against the current store. The agent finds the container, reuses the triggers and variables it already has, builds the tags in a separate GTM workspace, verifies them, and stops. It never publishes.

| Meta Pixel event | Native adapter event |
|---|---|
| PageView | every page load |
| ViewContent | `Product Viewed` |
| Search | `Products Searched` |
| AddToWishlist | `Product Added to Wishlist` |
| AddToCart | `Product Added` |
| InitiateCheckout | `checkout::started` |
| Purchase | `Order Completed` |

## What is here

| Path | Use it when |
|---|---|
| [`meta-pixel-gtm-salla-prompt.md`](client-side/meta-pixel-gtm-salla-prompt.md) | You use any LLM agent. One self-contained file: paste it in and fill the inputs. |
| [`skill/meta-pixel-gtm-salla/`](client-side/skill/meta-pixel-gtm-salla/) | You use Claude Code. `SKILL.md` is the workflow, `reference.md` holds the Salla dataLayer, the shared foundation and every GTM payload. |

Both contain the same workflow. The prompt is the two skill files joined together.

## Requirements

- A GTM MCP server connected to the agent, with edit access to the container.
- GTM already installed on the Salla store.
- The facebook "Meta Pixel" template installed in the container from the Community Template Gallery. The agent stops and asks if it is missing.
- Optional: a browser tool. With one, the agent also checks the live store for a custom dataLayer name, a pixel Salla or the theme already loads, search behaviour and the bought-together widget.

## Inputs the agent asks for

1. GTM account (name or ID)
2. GTM container (name or `GTM-…` ID)
3. Meta Pixel ID (Events Manager)

## Install the skill (Claude Code)

```bash
cp -r client-side/skill/meta-pixel-gtm-salla ~/.claude/skills/
```

Then ask Claude Code to set up the Meta Pixel for a Salla store.

## What the workflow gets right

- On the native adapter purchases fire only on `Order Completed` — never also on Salla's `purchase` or `mobile::order.placed` pushes, which describe the same order.
- The sample ad reporting policy uses the paid amount including shipping (`0.prices.total`).
- Add-to-cart value is price × quantity, because Salla leaves a stale `value` in the dataLayer.
- Wishlist events are sent without product data, because Salla's push has none — never with a guessed product.
- Nothing reads the customer's name or the Apple Pay payment token.
- Native sample without a verified payment-info event: Salla only signals it for Apple Pay, so it would count a fraction of payments.
- Matching data goes on every event, not only Purchase, once the store's consent policy allows it: email, phone, first name, last name and `external_id` from the shared identity variable in `server-side-core/foundation.md`. Follow the reference checks.
- `optInMetaCAPI` is always off, so Meta is never authorised to set up a Conversions API integration on the client's behalf.
- Purchase carries `eventId` = order ID for later Conversions API deduplication.
- Names follow `EA - Meta Pixel - <event>`; the Pixel ID lives only in the constant `EA - Meta Pixel - pixel_id`.
- Work happens in a workspace named `EA - Meta Pixel`. Publishing is always left to you.

## After the agent finishes

1. Open GTM Preview on the `EA - Meta Pixel` workspace.
2. Walk through a search, a wishlist heart, product page → add to cart → checkout → one approved test order.
3. Work through the post-publish checklist at the end of `reference.md`, then publish yourself.

## Before release

Check the [payload types, matching data and consent rules](client-side/skill/meta-pixel-gtm-salla/reference.md#payload-and-privacy-checks), then run the [read-only audit](../audit/README.md). Use an approved test checkout. Preview can send real events.
