# Meta Conversions API via server GTM — Salla Stores — Reusable Prompt

Paste everything below the line into any LLM agent that has a **GTM MCP server** connected with access to the web container and the server container (a browser tool is optional but enables the live-store checks).
Fill in the INPUTS in Step 0. Verify the actual store before building.
(Claude Code users: install the skill in `skill/meta-capi-sgtm-salla/` instead — same workflow.)

---

You are setting up the Meta Conversions API for a Salla store through Google Tag Manager, using a web container and a server container hosted on Stape. Follow the workflow below step by step, in order. "The foundation" means the SERVER-SIDE FOUNDATION section at the end of this prompt and "the reference" means the REFERENCE section before it. Read both before Step 1. Where this prompt says `foundation.md` or `reference.md`, read those sections.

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
5. Web: build or update the identity variable and its accessors, the stored identity, the event ID, the identity-ready triggers and the seven Data Tags (foundation sections 3, 4, 7, 9). Update the seven Meta Pixel tags (foundation section 11).
6. Server: Data Client, Event Data variables, location variables, triggers, then the seven tags (`reference.md`).
7. Verify: compile both workspaces, run the foundation's section 14 and this reference's Meta checks. Report and stop.

## Hard rules

1. **Never publish and never create a container version.**
2. **Same event name and same event ID** on the Pixel tag and the Conversions API tag of each event. Purchase uses the order ID.
3. **Customer data on every event**, from the identity variable, with persistence (foundation section 4) and Event Enhancement on.
4. **No row in the tag's user-data table may resolve to an empty value.** In this template an empty row erases the value the tag found or restored by itself.
5. **No `fbc` or `fbp` rows.** The tag reads and builds them.
6. **Never fabricate `fbc`, never send a guest token as `external_id`, never send a hash of an empty string.**
7. The access token lives only in the server Constant `EA - Meta CAPI - access_token`, typed by the owner. Never print, log or commit it.
8. Reuse before creating; never rename, edit or delete anything that already existed without saying so in the report.
9. Every entity gets a folder and a `notes` value.

## Report

Containers, workspaces, template versions · created versus reused · single-source findings · which identity sources exist on this store · which location option is in use · the decisions still open (consent, plain or hashed storage, age rule, webhook route, value basis) · test results per check, with unverified items named · "nothing is published". Then stop.

---

# REFERENCE — Meta Conversions API via server GTM on Salla

Read the SERVER-SIDE FOUNDATION first. Labels **[seen]**, **[design]** and **[decide]** mean the same here. Parameter keys below were read from a working build on the Stape Facebook Conversion API template (`stape-io/facebook-tag`, partner agent `stape-gtmss-2.1.7`, Graph API v26.0) in December 2026. Read the installed template before relying on a key.

## How Meta scores the result

Event Match Quality is scored per event, out of 10, over the last 48 hours. It reflects which customer parameters arrive, how well formed they are, and how many events Meta actually matches to an account.

| Weight Meta gives | Parameters |
|---|---|
| High | Email (`em`), click ID (`fbc`) |
| Medium | Phone (`ph`), `external_id`, browser ID (`fbp`), birth date (`db`), country, Facebook login ID |
| Lower | First and last name (`fn`, `ln`), city (`ct`), state (`st`), postal code (`zp`) |
| Always required for website events | `client_ip_address`, `client_user_agent` |

Measured on one Salla store [seen]: the score followed the share of events carrying email and phone almost exactly — 6.4 for ViewContent at 8% email coverage, 8.2 for Purchase at 64%, 9.3 for an event at 100%. So:

- A Purchase with email and phone on nearly every event, both names, location and `external_id` can reach 9.3 and above.
- PageView and ViewContent from visitors who never identified themselves cannot. Their score rises only as far as returning, identified customers are a share of traffic. That share is what persistence (foundation section 4) increases.
- Never chase the number with invented data. A fabricated `fbc` or a guest token as `external_id` raises coverage and lowers real matching.

## Web container

Build the foundation's sections 3, 4, 7 and 9 first. Meta-specific points:

**Data Tag rows used by the Meta tags.** Per event, in addition to the common rows:

| Event | `custom_data` rows |
|---|---|
| PageView | — |
| ViewContent | `content_type`=`product`, `content_ids`, `contents`, `content_name`, `content_category`, `currency`, `value` |
| Search | `search_string` |
| AddToWishlist | — (Salla's push has no product) |
| AddToCart | `content_type`, `content_ids`, `contents`, `content_name`, `currency`, `value` |
| InitiateCheckout | `content_type`, `content_ids`, `contents`, `num_items`, `currency`, `value` when the cart snapshot is available; otherwise `currency`, `value` |
| Purchase | `content_type`, `content_ids`, `contents`, `num_items`, `currency`, `value`, `transaction_id` = order ID; and `event_id` = order ID |

`content_ids` is a real array of strings matching the catalog's retailer IDs. `contents` is an array of `{id, quantity, item_price}`. `value` is a number on the store's agreed basis, identical to the Pixel tag's.

**Meta Pixel tags** (template `meta/GoogleTagManager-WebTemplate-For-FacebookPixel`). Every one of the seven carries [seen]:

```json
{
  "eventId": "{{EA - Core - event_id}}",
  "advancedMatching": true,
  "advancedMatchingList": [
    {"name": "em", "value": "{{EA - Core - customer_em}}"},
    {"name": "ph", "value": "{{EA - Core - customer_ph}}"},
    {"name": "fn", "value": "{{EA - Core - customer_fn}}"},
    {"name": "ln", "value": "{{EA - Core - customer_ln}}"},
    {"name": "ge", "value": "{{EA - Core - customer_ge}}"},
    {"name": "db", "value": "{{EA - Core - customer_db}}"},
    {"name": "external_id", "value": "{{EA - Core - customer_external_id}}"},
    {"name": "ct", "value": "{{EA - Core - customer_ct}}"},
    {"name": "st", "value": "{{EA - Core - customer_st}}"},
    {"name": "zp", "value": "{{EA - Core - customer_zp}}"},
    {"name": "cn", "value": "{{EA - Core - customer_country}}"}
  ],
  "optInMetaCAPI": false
}
```

- Purchase: `"eventId": "{{EA - Core - salla_order_id}}"`.
- The template's country option is `cn`; the Conversions API key is `country`. Confirm in the Pixel request that the country is accepted.
- `fbq('init')` takes matching data once per page load in some template versions. A customer who becomes known after the first Meta tag fired may be ignored by later browser events on that page. This is one more reason the first tag waits for identity (foundation 3.4). Check in the browser's network panel that a later event carries the `ud[...]` parameters.

## Server container

### Constants

| Variable | Value |
|---|---|
| `EA - Meta CAPI - pixel_id` | the dataset ID |
| `EA - Meta CAPI - access_token` | created with a placeholder; the owner replaces it in the GTM interface |

### Tag parameters

Tag type: read from the installed Facebook Conversion API template (seen as `cvt_5TP8W`). Every tag:

```json
{
  "inheritEventName": "override",
  "eventName": "standard",
  "eventNameStandard": "<MetaEventName>",
  "actionSource": "website",
  "pixelId": "{{EA - Meta CAPI - pixel_id}}",
  "accessToken": "{{EA - Meta CAPI - access_token}}",
  "enableMultipixelSetup": false,
  "generateFbp": true,
  "useHttpOnlyCookie": false,
  "overrideCookieDomain": "false",
  "enableEventEnhancement": true,
  "useOptimisticScenario": false,
  "autoMapServerEventData": true,
  "serverEventDataList": [
    {"name": "event_id",         "value": "{{EA - ED - event_id}}"},
    {"name": "event_time",       "value": "{{EA - ED - event_time}}"},
    {"name": "event_source_url", "value": "{{EA - ED - page_location}}"},
    {"name": "referrer_url",     "value": "{{EA - ED - page_referrer}}"}
  ],
  "autoMapUserData": true,
  "userDataList": [ /* see "User data" below: only rows that are never empty */ ],
  "autoMapCustomData": false,
  "customDataList": [ /* per event */ ],
  "adStorageConsent": "optional",
  "useAppSecretProof": false
}
```

| Tag | Trigger | `customDataList` |
|---|---|---|
| PageView | `EA - Trigger - Data - PageView` | omit |
| ViewContent | `… - ViewContent` | `content_type`, `content_ids`, `contents`, `content_name`, `content_category`, `currency`, `value` |
| Search | `… - Search` | `search_string` |
| AddToWishlist | `… - AddToWishlist` | omit |
| AddToCart | `… - AddToCart` | `content_type`, `content_ids`, `contents`, `content_name`, `currency`, `value` |
| InitiateCheckout | `… - InitiateCheckout` | `content_type`, `content_ids`, `contents`, `num_items`, `currency`, `value` |
| Purchase | `… - Purchase` | `content_type`, `content_ids`, `contents`, `num_items`, `currency`, `value`, `order_id` = `{{EA - ED - transaction_id}}` |

Each row is `{"name": "<key>", "value": "{{EA - ED - <key>}}"}`.

Settings explained:

- `useHttpOnlyCookie: false` — the Pixel must still read `_fbp` and `_fbc`. Setting it true hides them from the browser pixel.
- `event_time` — the web dispatch time in Unix seconds. Without the row the tag uses server time.
- `adStorageConsent` — `required` when the store's policy makes Meta events conditional on consent. [decide]
- `testId` — set a test event code only while testing and remove it before handing over. Meta counts test events.

### What the template does by itself [template code]

| Topic | Behaviour |
|---|---|
| `_fbc` | Read from the `_fbc` cookie, else Event Data. If `page_location` holds an `fbclid` different from the stored one, a new `fb.<index>.<ms>.<fbclid>` is built. No field controls this. |
| `_fbp` | Read from the cookie, else generated when `generateFbp` is true. |
| Cookies | `_fbc` and `_fbp` are re-written on every event: 90 days, path `/`, SameSite Lax, Secure, domain auto. |
| Hashing | `em`, `ph`, `ge`, `db`, `ln`, `fn`, `ct`, `st`, `zp`, `country`, `external_id` are SHA-256 hashed by the tag. A value already 64 hex characters is kept. Pass plain values; the stored identity of foundation 4.2 is plain too. The phone is reduced to digits by the tag before hashing (`9665XXXXXXXX`, foundation 3.2.1). |
| IP and user agent | Automapped from Event Data `ip_override` and `user_agent`. |
| Event ID | Automapped from `event_id`, else `transaction_id`. |
| Event Enhancement | Stores the hashed user data in `_gtmeec` (HttpOnly, 90 days) and reuses it on later events. |
| Priority | Rows in `userDataList`, `customDataList` and `serverEventDataList` override automapped values. |

### User data — the part that decides the score

Three things must be true together [design, from the template code]:

1. **`enableEventEnhancement` is true** on all seven tags.
2. **The user-data table has no row that can be empty.** In this template version the enhancement step runs first and the table is applied after it; a row whose variable is empty writes an empty value over what enhancement restored, and the cookie is then re-written without it. A table of `em`, `ph`, `fn`, `ln` bound to Event Data variables defeats enhancement on every anonymous page view. The same applies to `fbc` and `fbp` rows.
3. **No transformation strips the fields automapping reads.** With automapping on and no table rows, the tag takes identity from the `user_data` object the Data Client builds (`email_address`, `phone_number`, names, city, region, postal code, country) and `external_id` from `user_id`. An "Exclude parameters" transformation removing `user_data` from these tags leaves nothing to map.

So:

- Leave `userDataList` empty of identity rows and let automapping work, **or** bind each row to a variable that always returns a value.
- For fields automapping does not pick up in the installed version (check `ge`, `db`, `external_id`, `country`, `ct`, `st`, `zp` in server Preview's outgoing request), add a row only with a variable that returns the Event Data value and, when that is empty, the stored or header value. If it can still be empty, test what the tag does with an empty row for that field before leaving it in.
- Location rows: `ct` = `{{EA - Loc - city}}`, `st` = `{{EA - Loc - region}}`, `zp` = `{{EA - Loc - postal_code}}`, `country` = `{{EA - Loc - country}}` (foundation section 6). These return the customer's value or the header value, in Meta's format, unhashed.
- With the stored identity of foundation 4.2 the web already sends plain identity on anonymous visits, so layers B and C back each other up.

### Purchase by webhook

Foundation section 10. For Meta specifically: the webhook event's `event_id` must equal the browser Purchase's `eventId`, the event name is `Purchase`, `action_source` stays `website`, `event_time` is the order time, and `client_ip_address` and `client_user_agent` are the shopper's or absent. `fbc` and `fbp` come from the cookies the Stape app attached.

## Meta checks (in addition to foundation section 14)

| Check | Where | Pass |
|---|---|---|
| Browser and server events pair | Events Manager → Test events, one action at a time | Each action shows one browser and one server event, marked deduplicated, same event ID |
| Deduplication rate | Events Manager → dataset → event → deduplication | Near 100% of server events have a matching key |
| Identity on an anonymous visit of a known customer | Server Preview → outgoing request of `EA - Meta CAPI - PageView` after sign-out | `em`, `ph`, `fn`, `ln`, `external_id` present |
| `_gtmeec` | Server Preview → response `Set-Cookie`; browser cookie list | Present, HttpOnly, 90 days, and still holds `em` and `ph` after an anonymous page view |
| `fbc` on a fresh ad click | Load a URL with a test `fbclid` in a clean browser | First server event carries `fbc`; `_fbc` cookie set for 90 days |
| IP address | Outgoing request | Visitor's address. Check Events Manager diagnostics for IPv4/IPv6 mismatch or relay warnings |
| One server source | Events Manager → dataset settings; event counts | Server event count ≈ browser event count per event. Every server Purchase carries `order_id` |
| No test code left | Tag parameters | `testId` empty |
| Score | Dataset quality per event, three or more days after the change | Record em and ph coverage per event next to the score. Change one thing at a time |

## Common mistakes

| Mistake | What actually happens |
|---|---|
| Event Enhancement on, identity rows left in the table | Nothing improves. Empty rows erase the restored data and the cookie. |
| A transformation excludes `user_data` from the Meta tags | Automapping finds no email or phone. |
| Identity read only from dataLayer `user.*` | Signed-in customers are sent as anonymous whenever `twilight::init` reports a guest. |
| `external_id` = `user.id` without checking `user.type` | Guests get a session token as ID; the real ID is never restored. |
| PageView on Container Loaded | Fires before identity exists. |
| Meta-enabled Conversions API left on for the dataset | A second, weaker server source dilutes the score and can double count. |
| Hashing in a server variable, then passing to the tag | Wrong hash if the value was not normalised first; the tag skips 64-hex values and cannot fix it. Pass plain values. |
| `useHttpOnlyCookie: true` | The Pixel no longer sees `_fbp` and `_fbc`. |
| `fbc` or `fbp` row in the table | An empty value deletes the tag's own. |

[Customer information parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters) · [Deduplication](https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events) · [Stape Facebook tag](https://github.com/stape-io/facebook-tag)

---

# SERVER-SIDE FOUNDATION — Salla, web GTM + server GTM on Stape

Every server-side skill in this repo (Meta, TikTok, Snapchat, GA4, Google Ads) depends on this file. Build what it describes once per store, in the folder `EA - Core`, and reuse it for every platform. Read it fully before any platform reference.

**How to read the labels**

- **[seen]** — observed on a live Salla store or read from a live GTM container or template source in December 2026. Confirm it on the current store; Salla, Stape and the templates change.
- **[design]** — the build this repo prescribes. It follows from the template code and the observations, and has not yet been run end to end in Preview. Run the tests in section 14 before publishing.
- **[decide]** — needs the store owner's decision. Ask, record the answer in the tag notes, and do not guess.

All IDs, domains and customer values are fictional.

---

## 1. What a server-side build is

Each customer action is sent twice to each ad platform: once by the platform's browser pixel and once by a server tag. The platform merges the pair when both carry the same event name and the same event ID. The server copy survives ad blockers and browser limits, carries first-party cookies set by the server, and can carry customer data the browser pixel does not have.

```
Salla storefront (browser)
 ├─ platform pixel tag ───────────────────────────────► platform (browser event, event ID = X)
 └─ Stape Data Tag ──► https://sst.example.com/data
                         └─ server GTM: Data Client ──► platform server tag ──► platform (server event, event ID = X)

Salla servers ──► Stape Salla app ──► server GTM (purchase and refund webhooks, optional second purchase route)
```

Rules that hold for every platform:

1. **One web trigger fires the pixel tag and the Data Tag of an event.** Both read the same event ID variable in the same GTM event. Never give the two tags different triggers.
2. **One Data Tag per event feeds every platform.** The server container fans the event out to Meta, TikTok and Snapchat tags. Do not create one Data Tag per platform.
3. **The server never invents data.** It forwards what the browser or the webhook sent, plus request headers and cookies. Click IDs and customer fields are never fabricated.
4. **A server event without its browser twin's event ID must not be sent** when a browser event for the same action exists. It would be counted twice.
5. **One source per platform.** Section 12.

GA4 and Google Ads use a different transport: the Google tag sends GA4 hits to the server container (`server_container_url`), the GA4 client claims them, and server Google tags forward them. They share the identity variable and the purchase rules of this file but not the Data Tag.

---

## 2. Two dataLayers on a Salla store

A store with the Stape app installed has two independent sources of dataLayer pushes. Say which one a value comes from in every variable note.

### 2.1 Salla's own dataLayer [seen]

Described in each platform's client-side `reference.md` (**SALLA dataLayer REFERENCE**): `Product Viewed`, `Product Added`, `Products Searched`, `cart::submitted`, `checkout::started`, `purchase`, `Order Completed`, `twilight::init` and many more. Product and order data sit under the key `"0"`.

Identity in Salla's own pushes:

| Push | Carries | Limits |
|---|---|---|
| First push of every page | `customer` | `{isGuest: true}` for a guest. Rich fields only at `purchase`. |
| `twilight::init`, `twilight::before.ready`, `twilight::initiated` | `user`: `id`, `type`, `email`, `mobile`, `first_name`, `last_name`, `gender`, `birthday`, `country_code`, `default_geo_location` (`lat`, `lng`) | Can report `type: "guest"`, a 40-character `id` and empty contact fields on a page where the customer is signed in. See 2.3. A guest's `country_code` is the country of the IP address. |
| `purchase` (thank-you page) | `customer`: plain `email`, `phone`, `phone_with_plus`, hashed `first_name`, `last_name`, plain `name` | Fires before `Order Completed`. |

No Salla push observed carries city, region or postal code.

### 2.2 The Stape Salla app [seen]

The app loads `https://salla.stapecdn.com/snippet.js` and exposes its settings and the signed-in customer on `window.stapeGtm`:

| Key | Meaning |
|---|---|
| `insert_gtm_snippet`, `specify_web_container_id` | The app injects the web GTM snippet itself. If the store also pastes the snippet, GTM loads twice. |
| `add_custom_domain`, `gtm_server_container_url` | The tagging server URL, e.g. `https://sst.example.com`. |
| `add_custom_loader`, `cookie_keeper` | Custom Loader and Cookie Keeper are on. |
| `add_ecommerce_data_layer_events` | When true the app pushes its own ecommerce events (below). When false it pushes none. |
| `add_user_data_to_data_layer_events` / `sendUserData` | When true those events carry `user_data`. |
| `add_suffix_stape_in_event_names` | When true the events are named `view_item_stape`, `purchase_stape` and so on. |
| `send_webhooks_to_server_gtm_container`, `purchase_webhook`, `refund_webhook` | The app forwards Salla order webhooks to the server container. |
| `customerId`, `customerEmail`, `customerMobile`, `firstName`, `lastName` | The signed-in customer. Empty for a guest. |

Events the app pushes when `add_ecommerce_data_layer_events` is true: `view_collection`, `view_item`, `view_cart`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, `add_payment_info`, `purchase` (each with `_stape` appended when the suffix setting is on). Each has a GA4-style `ecommerce` object (`currency`, `value`, `items[]` with `item_id`, `item_name`, `price`, `quantity`), `ecomm_pagetype`, `cart_state`, and:

```js
user_data: {
  email_address: "customer@example.com",
  customer_id: "1500000001",      // signed-in customers only; never a guest token
  first_name: "…", last_name: "…", // separate fields
  phone_number: "+9665XXXXXXXX",   // "+" and country code
  country: "SA"                     // purchase only, from Salla's order traits
}
```

Facts read from the snippet source:

- `user_data` has **no city, region or postal code**. The country of the Salla config user is deliberately left out because it is the IP country.
- A guest's ID is treated as a session token and never used as `customer_id`.
- Values Salla supplies already hashed are discarded, not mixed with plain values.
- The app's `purchase` event waits for two sources (Salla's legacy push and the analytics tracker), merges them, pushes once, and remembers the order in `localStorage`, `sessionStorage` and a cookie so a reload does not push it again.
- `transaction_id` on the app's `purchase` can be Salla's internal order ID or the order number, depending on the theme. Check which one the store produces before using it as an event ID (section 10).
- Before checkout the app reports the shopper's tracking cookies (`_fbp`, `_fbc`, `ttclid`, `_ttp`, `_scid`, `_scclid`, Google click cookies and others) to its backend with the cart ID, and attaches them to the order webhook it later forwards.

**Choose one event source per store [decide]:** Salla's own pushes (what the client-side skills in this repo are built on) or the Stape app's ecommerce events. Never fire the same platform event from both. Whichever is chosen, the identity sources in section 3 are the same.

### 2.3 The dataLayer is the weakest identity source [seen]

On one live store, on a page where `salla.config.get('user')`, `localStorage.user` and `window.stapeGtm.customer*` all held a signed-in customer (`type: "user"`, numeric `id`, email, mobile, separate first and last name), all three `twilight::*` pushes in `window.dataLayer` reported `type: "guest"`, a 40-character `id`, and null email, mobile and names. A container that reads identity only from dataLayer paths sends such a visit with no customer data. On that store only 8–15% of upper-funnel Meta events carried an email.

Therefore identity is read through one variable that checks every source (section 3), never through a single dataLayer path.

### 2.4 Salla can remove keys from a dataLayer push [seen on one demo store — check on every store]

On Salla's demo store, with Twilight SDK 3.0.132, `window.dataLayer` was wrapped so that the top-level keys `data`, `form_data`, `gateway`, `config`, `request` and `headers` were deleted from every pushed object before GTM saw it. Where that wrapper is active:

- A Data Layer Variable on `data.…` (for example `data.cart.items`) is always undefined, even though the same payload is visible in the network response.
- A custom push that nests its payload under one of those six keys arrives empty. Name custom objects otherwise (`ecommerce`, `user_data`, a prefixed key).

Check before building: in web Preview, open the Data Layer tab of real Salla pushes that the client-side references read under `data` (the cart events). If no push on the store ever shows one of the six keys, the wrapper is active: read the value from the key `"0"` of the push, from the Stape app's events, or through the tracker API in 2.5. Do not test by pushing a fake event on the live store.

### 2.5 Salla's analytics tracker API [not run in this repo — verify before use]

Twilight exposes `Salla.analytics.registerTracker({name, track: function(event, payload) {…}, page: function() {…}})`. A registered tracker receives Salla's ecommerce events (`Product Viewed`, `Product Added`, `Order Completed` and the rest) with their payload, and is reported to also receive events that fired before it registered. It is a third event source beside 2.1 and 2.2, and the one to use when 2.4 strips what the dataLayer pushes carry.

- If used, a Custom HTML tag registers one tracker inside `Salla.onReady` and re-pushes each event to the dataLayer under a prefixed event name with the payload under a key that is not one of the six in 2.4.
- Never copy the customer into that push. Identity still comes from the identity variable (section 3).
- The rule of 2.2 holds: one event source per platform event. Do not wire the tracker and Salla's own pushes to the same tag.
- Confirm the signature, the event names and the payload shape on the current store before building on it.

---

## 3. The shared identity variable

One Custom JavaScript variable, `EA - Core - customer`, returns the cleaned customer for every platform and both transports. Accessor variables (`EA - Core - customer_em`, `_ph`, `_phone_e164`, `_fn`, `_ln`, `_ge`, `_db`, `_country`, `_external_id`, `_ct`, `_st`, `_zp`) each return one field or `undefined`.

### 3.1 Sources, in order

Take each field from the first source that has a valid plain value.

**A guest flag never blocks identity.** `user.type: "guest"` or `customer.isGuest: true` in the dataLayer means only that *the dataLayer* has no customer on this page. It disqualifies two dataLayer values and nothing else: the dataLayer's own `user.id` (a session token) and its `user.country_code` (the IP's country). Every other source is still read, on every page and every event. Email, phone, both names and the customer ID found in sources 4–7 are sent even while Salla's dataLayer says guest. Never write a rule of the form "if guest, return nothing".

| # | Source | Read with | Notes |
|---|---|---|---|
| 1 | Salla `purchase` push | Data Layer Variables `customer.email`, `customer.phone_with_plus`, `customer.phone`, `customer.first_name`, `customer.last_name` | Thank-you page. Covers a guest buyer. `customer.first_name` and `last_name` here are SHA-256, not plain: last resort for names only. |
| 2 | Salla `twilight::init` | Data Layer Variables `user.email`, `user.mobile`, `user.first_name`, `user.last_name`, `user.gender`, `user.birthday`, `user.country_code`, `user.id`, `user.type` | Often guest although the customer is signed in (2.3). |
| 3 | Stape app `user_data` | Data Layer Variables `user_data.email_address`, `.phone_number`, `.first_name`, `.last_name`, `.customer_id`, `.country` | Only when the app's dataLayer events are on. |
| 4 | Salla config | `salla.config.get('user')` inside `try` | Trust only when `type` is `user` or `customer` and `id` is numeric. |
| 5 | Stape app globals | `window.stapeGtm.customerEmail`, `customerMobile`, `firstName`, `lastName`, `customerId` | Same customer as 4. |
| 6 | Salla local storage | `JSON.parse(localStorage.getItem('user'))` inside `try` | The last signed-in customer in this browser. Same trust rule as 4. |
| 7 | Stored identity | The cookie written in section 4 | A customer identified on an earlier visit, including a guest buyer. Plain, normalised values. |

### 3.2 Cleaning rules

| Field | Rule |
|---|---|
| `em` | Trim, lowercase, must look like an email. |
| `ph` | Digits only with country code and no `+`. Convert Arabic and Persian digits. Drop a leading `00`. A number that already has its country code is kept. A local form `05XXXXXXXX` or `5XXXXXXXX` carries no country code and the same shape is a Saudi or an Emirati mobile, so it takes the dialing code of the signed-in customer's country (`sa` → `966`, `ae` → `971`); the store's home country when the customer's country is unknown [decide, default `sa`]; and is dropped when the customer's country is known and uses neither. `9660 5XXXXXXXX` becomes `9665XXXXXXXX`. Reject anything shorter than 11 or longer than 15 digits, and any `966…` number that is not `9665` + 8 digits. |
| `phone_e164` | `+` followed by `ph`. Section 3.2.1 says which platform takes which form. One hash cannot serve all four, so the phone is stored and sent unhashed and each platform's tag formats and hashes it. |
| `fn`, `ln` | From the separate first-name and last-name fields. Lowercase, punctuation removed. **Never split a full name.** Plain names win. A 64-hex value from the purchase push's `customer.first_name` / `last_name` is used only when no plain name exists, and passed on as it is (every tag keeps a 64-hex value); the hash of an empty string is dropped. |
| `ge` | `m` or `f`. |
| `db` | `YYYYMMDD`, year 1900 or later and not in the future, from the signed-in customer's `birthday`. Stored with the rest of the identity (section 4.2), so later visits of the same customer carry it. |
| `country` | Two lowercase letters. `sa` when the phone starts with `966`, `ae` when it starts with `971`; else the signed-in customer's `country_code`. Never a guest's `country_code`. |
| `external_id` | Section 5. |
| `ct`, `st`, `zp` | Plain trimmed text from the Stape app's `user_data.city`, `.region`, `.postal_code` when the app supplies them, else the stored value. Empty on most stores today (section 6.1); the server then fills location from request headers (section 6.2). Each platform's format is applied in the server variables of section 6.3. |

Never read payment data, the Apple Pay token, or the shipping contact. Never output the full name.

#### 3.2.1 Phone, per platform

The phone is the field most often sent in the wrong shape. Store and transport **one** cleaned number (`ph`, digits with country code) and give each platform the form it hashes. A phone hashed in the wrong form is a valid-looking hash that matches nobody.

| Platform | Form before hashing | Saudi example | Give the browser tag | Give the server tag |
|---|---|---|---|---|
| Meta (Pixel `ph`, Conversions API `ph`) | Digits only, country code included, no `+`, no leading zero | `9665XXXXXXXX` | `{{EA - Core - customer_ph}}` | The `phone_number` Event Data value. The Stape Facebook tag removes every non-digit before hashing [template code]. |
| Snapchat (`ph`) | Digits only, country code included, no `+`, no leading zero | `9665XXXXXXXX` | `{{EA - Core - customer_ph}}` | The `phone_number` Event Data value on the tag's automatic path (it removes the `+`). A table row `ph` must be given the digits form. |
| TikTok (`phone`) | E.164 with the `+` | `+9665XXXXXXXX` | `{{EA - Core - customer_phone_e164}}` | The `phone_number` Event Data value, unchanged. |
| Google Ads user-provided data (`phone_number`) | E.164 with the `+` | `+9665XXXXXXXX` | `{{EA - Core - customer_phone_e164}}` | The same value; Google normalises and hashes it. |
| GA4 | Never sent | — | — | — |

- The local form `05XXXXXXXX` is never sent to any platform.
- Check each platform's request in Preview against this table before publishing (section 14).

### 3.3 Reference implementation [design]

The existing dataLayer variables (`EA - Core - salla_customer_email`, `salla_user_email` and so on) stay. The function adds the sources the dataLayer misses.

```js
function() {
  function s(v) {
    if (v === undefined || v === null || typeof v === 'object') { return ''; }
    v = String(v).replace(/^\s+|\s+$/g, '');
    return /^(undefined|null|nan)$/i.test(v) ? '' : v;
  }
  var HOME = 'sa';                                  // the store's home country [decide]
  var DIAL = {sa: '966', ae: '971'};                // countries whose local mobile form is 05XXXXXXXX
  var cc = '';                                      // the signed-in customer's country, set below
  function hashed(v) { return /^[a-f0-9]{64}$/i.test(v); }
  function first() { for (var i = 0; i < arguments.length; i++) { if (arguments[i]) { return arguments[i]; } } return ''; }
  function email(v) { v = s(v).toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : ''; }
  function phone(v) {
    var c = s(v).replace(/[\u06f0-\u06f9]/g, function(x) { return x.charCodeAt(0) - 1776; });
    if (hashed(c) || !/^\+?[\d\u0660-\u0669() .-]+$/.test(c)) { return ''; }
    var d = c.replace(/[\u0660-\u0669]/g, function(x) { return x.charCodeAt(0) - 1632; }).replace(/\D/g, '').replace(/^00/, '');
    var local = /^05\d{8}$/.test(d) ? d.substr(1) : /^5\d{8}$/.test(d) ? d : '';
    if (local) {                                    // no country code in the number
      var dial = DIAL[cc || HOME];
      if (!dial) { return ''; }                     // known country that does not use this form: never guess
      d = dial + local;
    } else if (/^96605\d{8}$/.test(d)) { d = '966' + d.substr(4); }
    if (d.charAt(0) === '0' || d.length < 11 || d.length > 15) { return ''; }
    return /^966/.test(d) && !/^9665\d{8}$/.test(d) ? '' : d;
  }
  function name(v) {
    v = s(v);
    if (hashed(v)) { return ''; }
    return v.toLowerCase().replace(/[!-\/:-@\[-`{-~\u060C\u061B\u061F\u0640]/g, '').replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }
  function birth(v) {
    if (v && typeof v === 'object') { v = v.date; }
    var m = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(s(v));   // YYYY-MM-DD from Salla, YYYYMMDD when stored
    if (!m || +m[1] < 1900 || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) { return ''; }
    return new Date(+m[1], +m[2] - 1, +m[3]).getTime() > new Date().getTime() ? '' : m[1] + m[2] + m[3];
  }
  function loc(v) { v = s(v); return hashed(v) || v.length > 60 ? '' : v; }
  function fromPhone(p) { return /^966/.test(p) ? 'sa' : /^971/.test(p) ? 'ae' : ''; }
  function signedIn(u) { return u && /^(user|customer)$/i.test(s(u.type)) && /^[1-9]\d{0,15}$/.test(s(u.id)); }

  var cfg = {}, ls = {}, sg = window.stapeGtm || {};
  try { cfg = (window.salla && window.salla.config && window.salla.config.get('user')) || {}; } catch (e) {}
  try { ls = JSON.parse(window.localStorage.getItem('user') || '{}') || {}; } catch (e) {}
  if (!signedIn(cfg)) { cfg = {}; }
  if (!signedIn(ls)) { ls = {}; }
  var st = {{EA - Core - stored_identity}} || {};          // section 4; {} when nothing is stored
  var dlType = s({{EA - Core - salla_user_type}}).toLowerCase();
  var dlSigned = /^(user|customer)$/.test(dlType);

  cc = first(dlSigned ? s({{EA - Core - salla_user_country_code}}) : '', s(cfg.country_code), s(ls.country_code)).toLowerCase();
  if (!/^[a-z]{2}$/.test(cc)) { cc = ''; }

  var out = {};
  out.em = first(email({{EA - Core - salla_customer_email}}), email({{EA - Core - salla_user_email}}),
                 email({{EA - Core - stape_user_email}}), email(cfg.email), email(sg.customerEmail), email(ls.email));
  out.ph = first(phone({{EA - Core - salla_customer_phone_plus}}), phone({{EA - Core - salla_customer_phone}}),
                 phone({{EA - Core - salla_user_mobile}}), phone({{EA - Core - stape_user_phone}}),
                 phone(cfg.mobile), phone(sg.customerMobile), phone(ls.mobile));
  out.phone_e164 = out.ph ? '+' + out.ph : '';
  out.fn = first(name({{EA - Core - salla_user_first_name}}), name({{EA - Core - stape_user_first_name}}),
                 name(cfg.first_name), name(sg.firstName), name(ls.first_name));
  out.ln = first(name({{EA - Core - salla_user_last_name}}), name({{EA - Core - stape_user_last_name}}),
                 name(cfg.last_name), name(sg.lastName), name(ls.last_name));

  var g = first(s({{EA - Core - salla_user_gender}}), s(cfg.gender), s(ls.gender)).toLowerCase();
  out.ge = g === 'male' || g === 'm' ? 'm' : g === 'female' || g === 'f' ? 'f' : '';

  out.country = fromPhone(out.ph) || cc;

  // Birth date of the customer Salla knows on this page; the stored one fills it below.
  out.db = first(dlSigned ? birth({{EA - Core - salla_user_birthday}}) : '', birth(cfg.birthday), birth(ls.birthday));

  var id = first(dlSigned ? s({{EA - Core - salla_user_id}}) : '', s({{EA - Core - stape_user_customer_id}}),
                 s(cfg.id), s(sg.customerId), s(ls.id));
  out.external_id = /^[1-9]\d{0,15}$/.test(id) ? id : '';

  var EMPTY = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';   // SHA-256 of an empty string
  function hashedName(v) { v = s(v).toLowerCase(); return hashed(v) && v !== EMPTY ? v : ''; }

  // A different signed-in customer than the stored one: the stored identity is another person. Drop it.
  if (out.external_id && st.external_id && out.external_id !== s(st.external_id)) { st = {}; }

  // Stored identity fills what this page does not know. Stored values are plain and already cleaned;
  // they pass through the same cleaners again so a tampered cookie cannot inject a bad value.
  if (!out.em) { out.em = email(st.em); }
  if (!out.ph) { out.ph = phone(st.ph); out.phone_e164 = out.ph ? '+' + out.ph : ''; }
  if (!out.fn) { out.fn = name(st.fn) || hashedName(st.fn); }
  if (!out.ln) { out.ln = name(st.ln) || hashedName(st.ln); }
  if (!out.ge && /^[mf]$/.test(s(st.ge))) { out.ge = s(st.ge); }
  if (!out.db) { out.db = birth(st.db); }
  if (!out.country) { out.country = fromPhone(out.ph) || (/^[a-z]{2}$/.test(s(st.country)) ? s(st.country) : ''); }

  // Location: the customer's own data only. Empty on most stores; the server falls back to request headers (section 6.2).
  out.ct = first(loc({{EA - Core - stape_user_city}}), loc(st.ct));
  out.st = first(loc({{EA - Core - stape_user_region}}), loc(st.st));
  out.zp = first(loc({{EA - Core - stape_user_postal_code}}), loc(st.zp));
  if (!out.external_id && /^[1-9]\d{0,15}$/.test(s(st.external_id))) { out.external_id = s(st.external_id); }

  // Names: Salla's purchase push gives only SHA-256 names. Use them when nothing plain exists.
  if (!out.fn) { out.fn = hashedName({{EA - Core - salla_customer_first_name}}); }
  if (!out.ln) { out.ln = hashedName({{EA - Core - salla_customer_last_name}}); }
  return out;
}
```

Note what the function does **not** do: it never returns early because the dataLayer says guest. `dlSigned` gates only the dataLayer's own `user.id` and `user.country_code`.

Variables it needs that the client-side skills do not create: `EA - Core - salla_user_*` (Data Layer Variables on `user.id`, `user.type`, `user.email`, `user.mobile`, `user.first_name`, `user.last_name`, `user.gender`, `user.birthday`, `user.country_code`), `EA - Core - stape_user_*` (Data Layer Variables on `user_data.email_address`, `user_data.phone_number`, `user_data.first_name`, `user_data.last_name`, `user_data.customer_id`, `user_data.city`, `user_data.region`, `user_data.postal_code`), `EA - Core - salla_customer_first_name` and `_last_name` (Data Layer Variables on `customer.first_name`, `customer.last_name`), and `EA - Core - stored_identity` (section 4).

**Home country [decide].** `HOME` decides what a local number with no country code becomes when the customer's country is unknown. Set it to the store's main market. Add a country to `DIAL` only when its local mobile form is `05XXXXXXXX`. Salla's config and local storage were seen to hold the mobile with `+` and country code, so the local branch should be rare: when Preview shows it used often, find the source that sends a bare number and read that source's own country-code field instead.

**Birthday format.** `birth()` expects `YYYY-MM-DD` at the start of the value, or an object with `date` in that form (and reads back its own stored `YYYYMMDD`). Read the real value on the store before relying on it; when the shape differs the function returns nothing and `db` is not sent.

**Age rule [decide].** A store that sells to families may require that nothing is sent for a customer whose birthday shows a minor. If the owner asks for it, add: when `user.birthday` (string, or object with `date`) gives an age under 18, return `{}`. Do not add a rule that returns `{}` merely because the dataLayer has not reported a user type yet: that rule discards known customers whenever GTM runs before `twilight::init`.

**Account change.** When the signed-in customer ID on the page differs from the stored `external_id`, the page's customer wins for every field, the stored identity is ignored on that page and then overwritten by the Data Tag's storage rows. Never merge two customers.

### 3.4 Timing

`twilight::init`, `salla.config` and `window.stapeGtm` can become available after GTM starts.

- PageView: fire the pixel tag and the Data Tag on one trigger that waits for identity with a bounded fallback — the first of `twilight::init` (when it arrives after the container loads) or DOM Ready, once per page. A PageView fired at Container Loaded usually has no customer.
- ViewContent and Purchase: same pattern. Fire when the Salla event arrives and identity is ready; otherwise on the first of `twilight::init`, DOM Ready (ViewContent) or Window Loaded (Purchase). Fire once.
- The pixel tag and the Data Tag always share that trigger, so they share the event ID.

### 3.5 Store settings that decide coverage [decide]

Email is one of the two parameters Meta weighs highest, and Salla customers sign in by phone. Salla has a customer setting that makes the email optional at registration. With it on, many customers have no email at all, and no tracking change can add one. Tell the owner what it costs in match quality and let them decide: requiring the email raises coverage and may lower sign-ups. Record the answer; do not change the setting yourself.

---

## 4. Customer data persistence in cookies

**Requirement:** a customer who was identified once — signed in, or bought as a guest — stays identified on later page views, product views and add-to-carts in the same browser, for every platform. This is the largest single lever on match quality for upper-funnel events, where most visitors are not signed in.

Three layers. Build all three.

### 4.1 Layer A — the browser already remembers the signed-in customer [seen]

Salla keeps the last signed-in customer in `localStorage.user`, and `salla.config.get('user')` and `window.stapeGtm.customer*` return it on later pages. Section 3 reads them. This costs nothing and stores nothing new. It does not cover a guest buyer or a browser where Salla cleared its storage.

### 4.2 Layer B — the `stape` cookie, written by the Data Tag [design]

**Decision recorded for this repo: customer data is stored in the cookie as plain, cleaned text — not as hashes.** Reason: every platform normalises differently before hashing (section 3.2.1: Meta and Snapchat hash the phone as digits, TikTok and Google as E.164 with `+`; names, city and country differ too). A stored hash is frozen in one platform's form and cannot be converted. A stored plain value can be formatted for each platform at send time, in the browser pixel and in the server tag, and re-formatted if a platform changes its rule.

The Stape Data Tag can store any row it sends. Facts from the template code:

- `store: cookies` writes one JSON cookie named `stape` holding every stored key. `localStorage` writes one item named `stape`. `all` writes both.
- The Data Tag sets the cookie with **no max-age**. The server's Data Client re-sets it for **two years** when its `prolongCookies` option is on. Both sides are required.
- The value stored is the value **after** the row's `transformation`. With `none` it is the plain text.
- An empty value is never stored and never erases an older stored value.
- Reader: the Stape **Data Variable** template (web). Its `name` field looks in `localStorage.stape`, then the `stape` cookie, then a cookie `stape_<name>`.

Build:

1. On **every** Data Tag, add `custom_data` rows that store the customer, taken from the identity variable. Values are cleaned (section 3.2) but not hashed:

   | Row name | Value | `transformation` | `store` |
   |---|---|---|---|
   | `id_em` | `{{EA - Core - customer_em}}` | `none` | `cookies` |
   | `id_ph` | `{{EA - Core - customer_ph}}` (digits with country code, no `+`) | `none` | `cookies` |
   | `id_fn` | `{{EA - Core - customer_fn}}` | `none` | `cookies` |
   | `id_ln` | `{{EA - Core - customer_ln}}` | `none` | `cookies` |
   | `id_ge` | `{{EA - Core - customer_ge}}` | `none` | `cookies` |
   | `id_db` | `{{EA - Core - customer_db}}` (`YYYYMMDD`) | `none` | `cookies` |
   | `id_country` | `{{EA - Core - customer_country}}` | `none` | `cookies` |
   | `id_external_id` | `{{EA - Core - customer_external_id}}` | `none` | `cookies` |

   - **One phone is stored**, the digits form. The `+` form is `'+' + ph`, built when read. Never store two forms and never store a hash of the phone.
   - `id_fn` / `id_ln` can hold a 64-hex value when the only name known is the one Salla hashed on the thank-you page. That is the one exception; it is passed on as it is.
   - City, region and postal code are added here when a customer source for them exists (section 6.1): rows `id_ct`, `id_st`, `id_zp` from `{{EA - Core - customer_ct}}`, `_st`, `_zp`. A location taken from request headers is never stored.
   - The birth date is stored whenever Salla supplies it, as `id_db` in the cleaned `YYYYMMDD` form, never the raw value. It is the most sensitive of the stored keys: the conditions below apply to it first, and the age rule of section 3.3, when the owner asks for it, runs before anything is stored.

2. Create one Data Variable per stored key (`EA - Core - stored_em` reading `id_em`, and so on) and a Custom JavaScript variable `EA - Core - stored_identity` that returns `{em, ph, fn, ln, ge, db, country, external_id}` from them, plus `ct`, `st`, `zp` when those rows exist. The identity variable cleans each value again when it reads it (the last block of 3.3), so nothing malformed leaves the browser.

3. The identity variable falls back to the stored values. On a page where the customer is unknown to Salla, the accessors therefore still return the plain email, phone and names, and **each tag formats and hashes for its own platform**:

   | Tag | What to give it | Who hashes |
   |---|---|---|
   | Meta Pixel advanced matching | `em`, `ph` (digits), `fn`, `ln`, `ge`, `country`, `external_id` | `fbq` |
   | Stape Facebook Conversion API | plain Event Data values | the tag |
   | TikTok Pixel | `hash: non-hashed`, `email`, `phone` = `phone_e164`, `external_id` | the pixel |
   | Stape TikTok Events API | plain Event Data values, phone in E.164 | the tag |
   | Snap Pixel | `user_email`, `user_phone_number` = `ph` (digits) | the pixel |
   | Snap Conversions API tag | plain Event Data values | the tag |
   | Google user-provided data | `email`, `phone_number` = `phone_e164` | Google |

   Do not put a hashing variable between the identity variable and a tag. A tag that receives a 64-hex value keeps it as it is and cannot repair a hash made from the wrong form.

4. In the server container the Data Client must have `prolongCookies: true`. Without it the cookie dies with the browser session.

**What plain storage costs, and the conditions that go with it.** The `stape` cookie is readable by every script that runs on the store's pages, for up to two years, and it travels with every request to the store's domain. So:

- Store only the eight keys above, plus `id_ct`, `id_st`, `id_zp` when section 6.1 found a customer source for them. Never the full name, a street address, payment data or an order.
- Every third-party script on the storefront can read it. Remove scripts the store no longer uses, and do not load unknown scripts through GTM Custom HTML.
- The cookie is written only when the store's consent policy allows customer data to be processed (4.4).
- Never copy the cookie's content into a dataLayer push, a URL, a GA4 parameter, a log line or a screenshot.
- **Alternative, when a store's owner or legal reviewer refuses plain storage:** set `transformation: sha256hex` on `id_em`, `id_fn`, `id_ln`, `id_db` and store two phone rows, `id_ph` (digits) and `id_ph_e164` (`+` form), both hashed; map the digits hash to Meta and Snapchat and the `+` hash to TikTok and Google; TikTok and Snap pixel tags then use their hashed fields. This loses the ability to re-format later.

### 4.3 Layer C — server-side Event Enhancement, per platform

The Stape Facebook Conversion API tag has `enableEventEnhancement`. When on, it stores the hashed user data of each event in a cookie `_gtmeec` (HttpOnly, 90 days) and fills later events that lack those fields. It is independent of Layer B and not readable by page scripts. The Meta reference covers the settings and the trap that silently defeats it. The TikTok and Snapchat server templates have no such storage; they depend on Layers A and B.

### 4.4 Rules

- Persistence is customer data processing. Apply the store's consent policy to writing and reading the cookie exactly as to sending the data. [decide]
- Clear stored identity when the customer signs out, if the store's policy asks for it. [decide] A shared device otherwise keeps attributing a second person's browsing to the first.
- Never store payment data, addresses or the full name.
- Lifetimes: `stape` two years (while prolonged), `_gtmeec` 90 days.

---

## 5. `external_id`

`external_id` is the **signed-in Salla customer ID**, a positive integer of up to 16 digits. Sources, in order: dataLayer `user.id` when `user.type` is `user` or `customer`; Stape `user_data.customer_id`; `salla.config.get('user').id`; `window.stapeGtm.customerId`; `localStorage.user.id`; the stored identity. [seen: all present on a live store for a signed-in customer]

- **Never send a guest's `user.id`.** For a guest Salla returns a 40-character session token. Sending it gives every guest session a different ID, hides the real customer ID from Event Enhancement, and teaches the platform nothing.
- Send the same value in the browser pixel and the server tag.
- Send it unhashed to the server; each server tag hashes it. Exception: a Snap Conversions API tag table row named `external_id` is sent as given, so pre-hash it or let the tag pick `user_id` from Event Data, which it hashes.
- It goes on every event the customer is known on, not only Purchase.

**[decide] Anonymous visitors.** Coverage of `external_id` drops to the share of identified visitors. A store that wants an ID on every event can add a stable first-party visitor ID (for example the Data Client's `_dcid` value) for visitors with no customer ID, the same value in browser and server. It links a visitor's events to each other but matches no platform account. Do not mix: once the customer ID is known, send the customer ID.

---

## 6. City, state, postal code and country

Two sources. Build both, with the customer's own data first.

### 6.1 Option 1 — from the dataLayer or the order

Use this whenever the value exists. Check in Preview, per store, every one of these:

| Where to look | Field | Status |
|---|---|---|
| Stape app `user_data` on its events | `city`, `region`, `postal_code`, `country` | [seen] only `country`, on `purchase`. Re-check: the app changes. |
| Salla `purchase` push, `customer` object | city, address fields | [seen] none. |
| `salla.config.get('user')`, `twilight::init` `user` | `country_code`; `default_geo_location` (`lat`, `lng`) | [seen] no city or region. `country_code` is reliable only for a signed-in customer. |
| Purchase webhook forwarded by the Stape app | shipping address: city, region, postal code, country | Not captured. Inspect the payload in server Preview before mapping. |

The identity variable already outputs `ct`, `st`, `zp` from the Stape app's `user_data` and from the stored identity (section 3.3). When another source has a field, add that source to the variable. Then send it in the Data Tag `user_data` rows `city`, `region`, `postal_code`, `country`, and store it like the other identity fields (section 4) so later events of the same customer carry it.

### 6.2 Option 2 — from request headers, when option 1 gives nothing

Stape adds location headers to every request reaching the server container once the **GEO Headers** power-up is on: `X-GEO-City`, `X-GEO-Region`, `X-GEO-PostalCode`, `X-GEO-Country`. A hand-built container used `x-geo-city` with the Google load balancer headers `x-gclb-region` and `x-gclb-country`. Read the actual header names in server Preview (Request tab) before creating variables.

Server variables: one **Request Header** variable per header (`EA - RH - geo_city`, `geo_region`, `geo_postal_code`, `geo_country`), and one variable per field that returns the customer's value when Event Data has it and the header value otherwise (`EA - Loc - city`, `region`, `postal_code`, `country`).

### 6.3 Format per platform

| Platform | City | State / region | Postal code | Country | Hashing |
|---|---|---|---|---|---|
| Meta (`ct`, `st`, `zp`, `country`) | lowercase, no spaces or punctuation | two-letter code, lowercase | lowercase, no spaces | two-letter ISO, lowercase | The Stape tag hashes plain values. Send plain. |
| Snapchat (`ct`, `st`, `zp`, `country`) | same | same | same | same | The Snap tag hashes plain values. Send plain. |
| TikTok (`city`, `state`, `country`, `zip_code`) | plain | plain | hashed by the tag | plain | The Stape tag sends `city`, `state` and `country` **as given**. Send plain text, never a hash. |
| Google user-provided data (address) | plain | plain | plain | plain | Never hash address fields other than names. |

- Normalise in a variable before the tag: trim, lowercase, strip spaces and punctuation where the table says so. A header value such as `Riyadh` or `SA` hashed as it arrives matches nothing.
- IP location is the visitor's network location, not the customer's address. Customer or order data always wins.
- Never map a location row to a variable that can be empty in a template where an empty row erases the automatic value (Meta, section on overrides in the Meta reference).

---

## 7. Event ID — one value per action, shared by browser and server

**Requirement:** for each platform and each event, the browser pixel and the server tag send the same event ID and the same event name. How the ID is generated does not matter. That it is the same on both routes does.

### 7.1 Generator

`EA - Core - event_id` (Custom JavaScript, web):

```js
function() {
  var w = window;
  if (!w.__eaPageEventId) { w.__eaPageEventId = new Date().getTime().toString(36) + Math.random().toString(36).substr(2, 8); }
  return w.__eaPageEventId + '.' + {{EA - Core - gtm_unique_event_id}};
}
```

`EA - Core - gtm_unique_event_id` is a Data Layer Variable on `gtm.uniqueEventId`. Every tag that fires on the same GTM event reads the same value; a different dataLayer push gets a different value. [seen: Meta reports 98–100% of browser and server events paired with this generator]

**Purchase uses the order ID instead** (`{{EA - Core - salla_order_id}}`, Salla's `0.order_id`). It is stable across a thank-you page reload and is the only value a webhook can reproduce (section 10).

### 7.2 Where the ID goes

| Platform | Browser tag field | Web → server | Server tag field |
|---|---|---|---|
| Meta | Meta Pixel template `eventId` | Data Tag `custom_data` row `event_id` | Facebook Conversion API `serverEventDataList` row `event_id` (or automap from Event Data `event_id`) |
| TikTok | TikTok Pixel template `event_id` (De-duplication) | same row | TikTok Events API `eventId` |
| Snapchat | Snap Pixel template `client_dedup_id` — the direct field, never `additional_init_data` | same row | Snap Conversions API `serverParameters` row `event_id` |
| GA4 | not applicable: one hit, forwarded by the server | — | — |
| Google Ads | `transaction_id` on purchase | GA4 hit | taken from the hit |

All three ad platforms receive the **same** ID for one action. One Data Tag row serves them all.

### 7.3 Rules

- Browser event name and server event name must be the platform's same event. Example: a TikTok pixel template that offers `CompletePayment` and no `Purchase` requires `CompletePayment` on the server tag too.
- An ID is created once per action and reused on retries. Never regenerate it in the server container.
- If a browser tag cannot carry an ID (a base-code page view such as `ttq.page()`), either replace it with a call that can, or do not send that event from the server.
- Check the pair in the platform's own tool, per event (section 14). Equal variables in GTM do not prove the platform received equal values.

---

## 8. Click IDs and browser IDs

| Platform | Click ID in the landing URL | Cookie holding it | Browser ID cookie | Who writes the cookies |
|---|---|---|---|---|
| Meta | `fbclid` | `_fbc` = `fb.1.<ms>.<fbclid>` | `_fbp` | The pixel, and the Stape Facebook tag on every server event: `_fbc` and `_fbp` for 90 days. The tag builds `_fbc` from an `fbclid` found in `page_location` when it differs from the stored one. No field switches this off. `generateFbp` creates `_fbp` when missing. |
| TikTok | `ttclid` | `ttclid` (30 days) | `_ttp` (about 13 months) | The pixel, and the Stape TikTok tag. `generateTtp` creates `_ttp` when missing. |
| Snapchat | `ScCid` | `_scclid` (1 year) | `_scid` (1 year) | The pixel, and the Snap server tag. |
| Google | `gclid`, `gbraid`, `wbraid` | `_gcl_aw`, `FPGCLAW` and related | `_ga`, `FPID` | The Google tag and the server Conversion Linker. |

- **The page URL sent to the server must keep the click ID.** If the build cleans URLs of personal data, the allow-list must keep `fbclid`, `ttclid`, `sccid` (match without regard to case), `gclid`, `gbraid`, `wbraid`, `dclid`, `msclkid` and the `utm_*` parameters.
- Cookies reach the server as request cookies when the tagging server is a subdomain of the store. Verify in server Preview that `_fbp`, `_fbc`, `ttclid`, `_ttp`, `_scid` and `_scclid` are present on the incoming request. If any is missing, set the Data Tag's `add_common_cookie` to true: it copies `_fbc`, `_fbp`, `_gtmeec`, `ttclid`, `_ttp`, `_scid`, `_scclid` into the body as `common_cookie`.
- **Never write a click ID or browser ID into a tag's user-data table from a variable that can be empty.** In the Stape Facebook tag an empty `fbc` or `fbp` row removes the value the tag built itself. Let the tags read them.
- **Never fabricate a click ID.** A visitor who did not come from an ad has none. Coverage below 100% is correct.
- **Snapchat:** `sc_click_id` is the click ID (`ScCid` / `_scclid`). `sc_cookie1` is `_scid`. They are different values; do not map one to the other.
- A server-set cookie lives its full lifetime in Safari only when the tagging server shares the store's IP range or the store uses Stape's Custom Loader with Cookie Keeper. Check `window.stapeGtm.cookie_keeper`.

### Why a 90-day click cookie is kept

The cookie lifetime is how long the store remembers the click. It is not the attribution window. Each platform credits a conversion only inside its own window whatever the cookie says. A longer cookie therefore does not make a platform claim older conversions; a shorter one only loses matches for customers who return after a week on browsers that cap script cookies. Two platforms claiming the same order is a reporting question, answered by comparing against orders and GA4, not by shortening cookies.

---

## 9. The transport

### 9.1 Web: Stape Data Tag (one per event)

Template: Stape **Data Tag** from the Community Template Gallery (`stape-io/data-tag`). Read the real tag type from the installed template. One tag per event, named `EA - Data Tag - <Event>`, on the same trigger as the event's pixel tags.

Parameters [seen on a working build]:

```json
{
  "event_type": "custom",
  "event_name_custom": "ViewContent",
  "gtm_server_domain": "{{EA - Core - server_url}}",
  "request_path": "/data",
  "request_type": "post",
  "protocol_version": "2",
  "add_data_layer": false,
  "add_common": true,
  "add_common_cookie": false,
  "add_consent_state": false,
  "useFetchInsteadOfXHR": true,
  "user_data": [
    {"name": "email_address", "value": "{{EA - Core - customer_em}}",          "transformation": "none", "store": "none"},
    {"name": "phone_number",  "value": "{{EA - Core - customer_phone_e164}}",  "transformation": "none", "store": "none"},
    {"name": "first_name",    "value": "{{EA - Core - customer_fn}}",          "transformation": "none", "store": "none"},
    {"name": "last_name",     "value": "{{EA - Core - customer_ln}}",          "transformation": "none", "store": "none"},
    {"name": "gender",        "value": "{{EA - Core - customer_ge}}",          "transformation": "none", "store": "none"},
    {"name": "db",            "value": "{{EA - Core - customer_db}}",          "transformation": "none", "store": "none"},
    {"name": "city",          "value": "{{EA - Core - customer_ct}}",          "transformation": "none", "store": "none"},
    {"name": "region",        "value": "{{EA - Core - customer_st}}",          "transformation": "none", "store": "none"},
    {"name": "postal_code",   "value": "{{EA - Core - customer_zp}}",          "transformation": "none", "store": "none"},
    {"name": "country",       "value": "{{EA - Core - customer_country}}",     "transformation": "none", "store": "none"},
    {"name": "user_id",       "value": "{{EA - Core - customer_external_id}}", "transformation": "none", "store": "none"}
  ],
  "custom_data": [
    {"name": "event_id",      "value": "{{EA - Core - event_id}}",       "transformation": "none", "store": "none"},
    {"name": "event_time",    "value": "{{EA - Core - event_time}}",     "transformation": "none", "store": "none"},
    {"name": "page_location", "value": "{{EA - Core - clean_page_url}}", "transformation": "none", "store": "none"},
    {"name": "page_referrer", "value": "{{EA - Core - clean_referrer}}", "transformation": "none", "store": "none"}
    /* + the event's commerce rows, + the id_* storage rows of section 4.2 */
  ]
}
```

- `phone_number` carries the `+` form (E.164), always plain. TikTok and Google need it as it is. The Stape Facebook tag removes non-digits before hashing and the Snap tag's automatic path removes the `+`, so the same row serves all four (section 3.2.1). This works on anonymous visits too, because the stored phone is plain (section 4.2).
- **`add_data_layer` stays false.** Salla's dataLayer holds payment and address data. Send named rows only.
- The event name set here is what the server triggers match. Use one naming scheme for all platforms (`PageView`, `ViewContent`, `Search`, `AddToWishlist`, `AddToCart`, `InitiateCheckout`, `Purchase`) and map to each platform's own name in its server tag.
- Commerce rows per event: `content_type`, `content_ids`, `contents`, `content_name`, `content_category`, `num_items`, `currency`, `value`, `search_string`, and for Purchase `transaction_id` = the order ID. Platforms that want other shapes (TikTok `contents` with `content_id`, GA4-style `items`) get their own rows built by their own variables.
- `event_time` is Unix seconds at dispatch.

### 9.2 Server: Data Client

Template: Stape **Data Client** (`stape-io/data-client`). Client name exactly `Data Client`: every server trigger filters on it.

```json
{
  "path": [{"path": "/data"}],
  "generateClientId": true,
  "prolongCookies": true,
  "httpOnlyCookie": false,
  "acceptMultipleEvents": false,
  "exposeFPIDCookie": false,
  "responseStatusCode": "200",
  "returnResponseEarly": false
}
```

What it does [template code]: claims `/data`; writes `_dcid` (client ID, two years); **re-sets the `stape` cookie for two years** when `prolongCookies` is on; fills `ip_override` from the request's remote address, `user_agent`, `language`, the page fields, `timestamp` and `unique_event_id`; and builds a `user_data` object from the top-level email, phone, name, city, region and country keys when the request has none.

### 9.3 Server variables and triggers

- Event Data variables named `EA - ED - <key>` for every row the Data Tag sends: `event_id`, `event_time`, `page_location`, `page_referrer`, `email_address`, `phone_number`, `first_name`, `last_name`, `gender`, `db`, `city`, `region`, `postal_code`, `country`, `user_id`, `transaction_id`, `value`, `currency` and the commerce keys.
- One trigger per event, shared by every platform: `EA - Trigger - Data - <Event>` = Custom, `Client Name` equals `Data Client` and `Event Name` equals the event. The Purchase trigger also requires `transaction_id` to match `^\d+$`, `value` to match `^\d+(\.\d+)?$` and `currency` to match `^[A-Z]{3}$`.
- IP address and user agent: server tags read `ip_override` and `user_agent` from Event Data. Confirm in server Preview that `ip_override` is the visitor's address and not a proxy's. When the store sits behind a CDN, the real address may be in a forwarding header.

### 9.4 Transformations

An "Exclude parameters" transformation that removes customer keys from Event Data before a tag reads them is a privacy guard for tags that must not receive them (GA4). **Do not apply one to an ad-platform tag in a way that removes the fields that tag is supposed to send.** A transformation that strips `user_data`, `city`, `state`, `region`, `zip` or `postal_code` from the Meta tags leaves automapping and Event Enhancement with nothing to work on.

---

## 10. Purchase: browser route and webhook route

The browser purchase (thank-you page) carries cookies, click IDs and the visitor's IP. It is lost when the thank-you page never loads: closed tab, payment-gateway redirect, in-app browser. The Salla order webhook, forwarded by the Stape app, arrives for every order but comes from Salla's servers.

Build the browser route first. Add the webhook route only after the checks below.

| Check | Why |
|---|---|
| Inspect the real webhook request in server Preview | Its shape is not documented here. Do not map fields from memory. |
| **One order identifier on both routes** | The browser purchase uses `0.order_id` as event ID. Salla also has an order number (`reference_id`), and the Stape app can use either. Find a field in the webhook equal to the browser's event ID. If none exists, change the browser's ID to a value the webhook does carry, on every platform at once. Two different IDs count every order twice. |
| Same event name per platform | As section 7.3. |
| Phone | Salla sends the mobile number and its country code as separate fields in webhooks: `mobile` (for example `501806978`, no code and no leading zero) and `mobile_code` (for example `+966`). Join them into one number (`966501806978`) before any formatting or hashing. A hash of `mobile` alone matches nobody. |
| IP address and user agent | The request's own address is Salla's server, and the Data Client puts it in `ip_override` when the payload has no `ip` key. Salla's order payload carries the shopper's values under `source_details.ip` and `source_details.user-agent`: map those to the tags' IP and user-agent fields. When they are absent send none. Never send the server's. |
| Field formats | The order payload carries values in Salla's own form: the country as a name that can be Arabic (`السعودية`), the gender as a word (`female`), the birthday as a full date and time. The server tags hash what they are given, so map each first: country → two lowercase letters (`sa`), gender → `m` / `f`, birthday → `YYYYMMDD`. An unmapped value is dropped, not sent as it is. |
| Cookies and click IDs | The Stape app attaches the cookies it collected before checkout. Confirm `_fbp`, `_fbc`, `ttclid`, `_ttp`, `_scid`, `_scclid` in the request. |
| Retries | Salla waits about 30 seconds for a success response and then retries, up to three times about five minutes apart. Answer 2xx fast. The event ID must be identical on every retry, and the server must not send the same order twice: before the platform tags fire, look the order ID up in a server-side store (Stape Store or Firestore), stop when it is there, and write it when it is not, with a lifetime of at least 48 hours (the platforms' own deduplication window). Key the record by store, order and platform so one platform's failure does not block another's first send. |
| Order status | Send only orders the store counts as sales. Decide unpaid bank transfers, cash on delivery and cancellations with the owner. [decide] |
| Value | The same revenue basis as the browser route (net of tax and shipping, or paid total). [decide] |
| Event time | The order's creation time, not the time the webhook arrived. |

Platforms keep the first event they receive for an ID. When the webhook usually arrives first, the richer browser event is discarded; when both carry the same customer data that does not matter. Make the webhook event as complete as the browser event.

Browser-side reload protection stays: the purchase tags are blocked when the order ID is already in the browser's order memory.

---

## 11. What a server build changes in the client-side build

Apply these to the existing client-side tags when adding the server route. They override the sample payloads in the client-side references.

1. **Every pixel tag carries an event ID** (section 7.2), not only Purchase.
2. **Every pixel tag carries matching data** from the identity accessors: email, phone, first name, last name, `external_id`, and gender, birth date, country, city, state and postal code where the template has fields for them. Meta Pixel: `advancedMatching: true` with an `advancedMatchingList` of `em`, `ph`, `fn`, `ln`, `ge`, `db`, `external_id`, `ct`, `st`, `zp`, and the template's country key.
3. **Identity comes from `EA - Core - customer`**, never from one dataLayer path.
4. **Pixel tag and Data Tag share one trigger** per event, including the identity-ready triggers of section 3.4.
5. **A Meta-enabled Conversions API integration stays off** (`optInMetaCAPI: false`); the server container is the only server source.
6. Consent settings on the pixel tag and its Data Tag are identical.

---

## 12. One source per platform

Count every route that can send an event to a pixel or dataset. Exactly one browser source and one server source may remain.

| Possible extra source | How to detect it | Action |
|---|---|---|
| Salla's native integration (Meta, Snapchat, TikTok, Google Analytics, Google Ads) | First dataLayer push: `store.facebook_pixel_id`, `store.snapchat_pixel_id`, `store.google_analytics_id` non-null. Pushes named `services::tiktok_pixel.init`, `services::adwords.init`, `services::google_analytics.init`. Network requests to the platform before GTM loads. | Stop and tell the owner. The native integration and GTM on the same ID double count. One of them goes. |
| A Salla app that installs a pixel or Conversions API | The store's installed apps; unknown scripts calling the pixel | Same. |
| Meta-enabled Conversions API (Conversions API Gateway, "OpenBridge") | Events Manager → the dataset's settings. In data: server events for a dataset exist before the server container was published, or server events lack fields the server tag always sends (for example `order_id` on Purchase). | Turn it off, after confirming the server container's purchases equal the store's orders. |
| GTM loaded twice | Two `gtm.js` entries in the dataLayer; `window.stapeGtm.insert_gtm_snippet` true and a pasted snippet in the store | Keep one. |
| Theme code calling `fbq`, `ttq`, `snaptr`, `gtag` | Page source | Remove or stop. |
| The Stape app's ecommerce events and Salla's own events both wired to tags | Two tags of one platform on one action | Section 2.2: choose one. |

---

## 13. Consent, privacy and secrets

- Every pixel tag, Data Tag and server tag is gated by the store's approved consent state. Unknown permission means blocked. A missing banner is not permission. The Data Tag sends the consent state (`add_consent_state`) when the server tags need it, and the server tags' consent setting is `required` when the policy says so. [decide]
- Customer fields go only to the platforms the owner approved, and never to GA4 parameters, URLs, page titles, logs or screenshots.
- **Access tokens** (Meta, TikTok, Snapchat) are secrets. A Constant variable is readable by everyone with read access to the container and is returned by the GTM API. Keep read access to the server container narrow, never paste a token into a chat, a note, a commit or a report, and rotate a token that was exposed. This repository never contains one.
- Never store or send payment data, the Apple Pay token, shipping contact, or the full name.

---

## 14. Verification before anything is published

Nothing in this file is done until these pass. Use GTM Preview on the web workspace and server Preview together, with one approved test order. Preview sends real events.

**Identity**

1. Signed-in customer, page where `twilight::init` reports guest: `EA - Core - customer` returns email, phone, both names and a numeric `external_id`.
2. Guest who never signed in: every identity accessor is `undefined`; no tag sends a guest token.
3. Sign in, then sign out, then load a page: the identity accessors return the stored plain values and the outgoing server request still has email and phone.
4. Close the browser, reopen, load a page: same result. This proves the `stape` cookie was prolonged.
5. Sign in as a different customer: the new customer's data is sent and stored; nothing of the first remains.
6. Synthetic values: the SHA-256 of `customer@example.com` in each platform request equals a hash computed independently. A value is hashed exactly once.
6a. Phone, per platform (section 3.2.1), with the test number `0500000000` entered in the store: the Meta and Snapchat requests carry the SHA-256 of `966500000000`; the TikTok and Google requests carry the SHA-256 of `+966500000000` (or the plain `+966500000000` where the platform hashes it). No request carries a hash of `0500000000`.
6b. Guest buyer: place the test order without an account, then open the home page and a product page. Both events carry the buyer's email and phone from the stored identity, although Salla's dataLayer reports a guest.
6c. The `stape` cookie holds only the eight `id_*` keys (and `id_ct`, `id_st`, `id_zp` where a customer source exists), as plain cleaned values, and nothing else about the customer. `id_db` is `YYYYMMDD`.
6d. Local phone forms, tested on the variable with synthetic values: `0500000000` for a customer whose country is `sa` or unknown returns `966500000000`; for a customer whose country is `ae` it returns `971500000000`; for any other known country it returns nothing. `+971500000000` is kept as `971500000000` whatever the country.
6e. `db`: a signed-in customer with a birthday sends `YYYYMMDD` and stores it as `id_db`; after sign-out the stored value is still sent; a guest who was never identified sends none.

**Event ID**

7. For each event and each platform: the browser request and the server request carry the same event ID and the platform's same event name.
8. Two add-to-carts in one page get two IDs. A thank-you page reload does not send a second Purchase.
9. Each platform's own tool reports the pair as deduplicated: Meta Events Manager (test events, and the dataset's deduplication rate), TikTok Events Manager, Snap Events Manager.

**Transport and data**

10. Server Preview, incoming request: the platform cookies of section 8 are present; `ip_override` is the visitor's address.
11. A landing URL with `fbclid` produces an `fbc` on the first server event. A landing with `ttclid` and with `ScCid` likewise.
12. Location: with customer data present it is used; with none the header value is used; the value is in the platform's format.
13. No customer field appears in a GA4 request.

**Single source**

14. Section 12 table re-checked with the build in Preview: one browser event and one server event per action per platform.

**Browsers**

15. Safari on iOS: after a landing with a click ID, the click cookie and the browser ID cookie still exist a week later (or have the lifetime the server set). This proves the server-set cookies, or Cookie Keeper, work under Safari's limits on script cookies.
16. In-app browsers, where most paid social traffic lands: open the store from a link inside Instagram, TikTok and Snapchat. The click ID is captured, the pixel event and the server event both arrive with one event ID, and a test order reaches the thank-you page and fires one Purchase.
17. An ad blocker on: the server event still arrives. With no browser twin there is nothing to deduplicate; that is correct.

Then run the repo's pre-publication audit (`audit/README.md`) and stop. Publishing is the owner's.

---

## 15. After publishing: monitoring

A build that passed section 14 can break the day Salla, a theme, an app or a template changes. Agree with the owner who checks what, and how often. [decide]

| Check | Where | How often | Act when |
|---|---|---|---|
| Match quality per event, with email and phone coverage next to it | Meta dataset quality (Events Manager, or the Dataset Quality API); TikTok and Snap Events Manager | Weekly, and three days after any change | A score or a coverage figure drops against the last record |
| Deduplication rate per event | The same tools | Weekly | Server events without a matching browser event rise, or the rate leaves its usual range |
| Event volume per event: browser against server, and against the day before | The same tools; Stape logs | Daily for the first two weeks, then weekly | A count falls to zero, halves, or doubles |
| Purchases against orders | Each platform's purchase count and value against Salla's orders for the same days, matched by order ID | Weekly | The gap leaves the range agreed with the owner |
| Failed requests from server tags | Stape logs, or server-container logging | Weekly | A platform returns errors, or a token expired |
| Platform diagnostics | Events Manager diagnostics on each platform | Weekly | Any new warning: IP mismatch, missing parameter, duplicate source |

- Record each reading with its date. Match quality is a rolling 48-hour figure; one reading proves nothing.
- Re-run section 14 after any change to the theme, the Salla apps, the Stape app settings, a template version or the consent setup.
- An alert on "zero Purchase events in 24 hours" catches most silent failures. Set it where the store's tools allow it.
