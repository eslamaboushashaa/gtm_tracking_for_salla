# REFERENCE — Meta Conversions API via server GTM on Salla

Apply Master instructions first. Ask the user which event source the store uses before building: the Stape app's events or Salla's own events (Master instructions). Examples with `Order Completed`, `Product Added` or `0.*` are native fixtures only. Replace their source, trigger and all ecommerce accessors together for Stape.

Read the SERVER-SIDE FOUNDATION first. Labels **[seen]**, **[design]** and **[decide]** mean the same here. Parameter keys below were read from a working build on the Stape Facebook Conversion API template (`stape-io/facebook-tag`, partner agent `stape-gtmss-2.1.7`, Graph API v26.0) in December 2026. Read the installed template before relying on a key.

## How Meta scores the result

EMQ measures usable match fields, data quality and actual matching per event. Track these separately from coverage, deduplication and delay. Past store observations do not predict a score. [Meta Dataset Quality API](https://developers.facebook.com/documentation/ads-commerce/conversions-api/dataset-quality-api).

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
  "userDataList": [],
  "autoMapCustomData": false,
  "customDataList": [],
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
- `event_time` uses the original occurrence time in Unix seconds. Preserve it across retries.
- Verify boolean permission separately. Check actual client and server handling before any identity read or forwarding.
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
- For fields automapping does not pick up in the installed version (check `ge`, `db`, `external_id`, `country`, `ct`, `st`, `zp` in server Preview's outgoing request), add a row only with a variable that returns the Event Data value and, when that is empty, the verified same-person value. If it can still be empty, test what the tag does with an empty row for that field before leaving it in.
- Use verified customer address fields only. Normalize non-US state names per [Meta](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/customer-information-parameters). Omit missing optional fields.
- After logout require renewed same-customer evidence independently of cookies. Check Pixel automatic matching too.

### Purchase by webhook

Use the same order ID and Purchase event name. For website events require the real sanitized event_source_url and shopper client_user_agent. Quarantine incomplete mappings. Use genuine shopper IP when available and permitted. Preserve sale time. Never reuse the webhook sender identity or invent fbc. [Meta requirements](https://developers.facebook.com/documentation/ads-commerce/conversions-api/best-practices).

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
