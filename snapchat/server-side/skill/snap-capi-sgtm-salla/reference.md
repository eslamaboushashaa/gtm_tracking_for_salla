# REFERENCE — Snapchat Conversions API via server GTM on Salla

Apply Master instructions first. Ask the user which event source the store uses before building: the Stape app's events or Salla's own events (Master instructions). Examples with `Order Completed`, `Product Added` or `0.*` are native fixtures only. Replace their source, trigger and all ecommerce accessors together for Stape. Verify quantity totals and catalog IDs. Run synthetic server tests on the [Snap validation endpoint](https://developers.snap.com/marketing-api/Conversions-API/VerifySetUp) and confirm the actual outgoing path before relying on isolation.

Read the SERVER-SIDE FOUNDATION first. Parameter keys below were read from a working hand-built container in December 2026. Read the installed template before relying on a key.

## How Snapchat scores the result

Snap's Events Manager rates match quality per event from the share of events carrying usable keys: email, phone, IP address with user agent, click ID (`sc_click_id`), browser ID (`sc_cookie1`), and `external_id`. Browser and server events are merged when the Pixel's `client_dedup_id` equals the server `event_id` for the same event; purchases are additionally merged on the transaction ID. The levers are the same as for Meta.

## Two server templates

| Template | Source | Notes |
|---|---|---|
| **Snapchat Conversion API** | Stape, `stape-io/snapchat-tag` | Reads `ScCid` from the URL with its case kept, then the `_scclid` cookie, then `common_cookie._scclid`; `_scid` also falls back to `common_cookie._scid`. Sets both cookies for one year unless `notSetClickIdCookie` / `notSetBrowserIdCookie`. Has consent, logging and HttpOnly options. Hashes its user-data fields itself. **Prefer this one for a new build.** |
| **Snap ConversionsAPI Tag** | Snapchat, `Snapchat/capi-google-tag-manager-serverside-tag` | Endpoint `tr.snapchat.com/v3/{pixelId}/events`. Lowercases the URL before reading `sccid`, so the click ID is lowercased. Does not read `common_cookie._scclid`. No consent or logging fields. |

Use whichever is installed; do not install a second one beside it.

## Web container

**Snap Pixel tags.** The template calls `snaptr("init", pixel_id, {user fields + additional_init_data})` and then `snaptr("track", pixel_id, event_type, {fields})`. On every event tag set:

| Template field | Value |
|---|---|
| `client_dedup_id` | `{{EA - Core - event_id}}`; on PURCHASE `{{EA - Core - salla_order_id}}` |
| `transaction_id` | `{{EA - Core - salla_order_id}}`, PURCHASE only |
| `user_email` | `{{EA - Core - customer_em}}` — plain; the pixel hashes it. Leave `user_hashed_email` empty |
| `user_phone_number` | `{{EA - Core - customer_ph}}` — digits with country code, no `+` (`9665XXXXXXXX`, foundation 3.2.1). Leave `user_hashed_phone_number` empty |
| `firstname`, `lastname` | `{{EA - Core - customer_fn}}`, `{{EA - Core - customer_ln}}` when the template has the fields |

A template version without the `client_dedup_id` field cannot deduplicate: update the template. Rows placed in `additional_init_data` reach only the init call, so a dedup ID there never reaches the event.

**Data Tag rows used by the Snapchat tags**, in addition to the common rows: `content_ids`, `contents`, `content_category`, `content_name`, `num_items`, `currency`, `value`, `search_string`, and `transaction_id` on Purchase. A GA4-style `items` array lets the Snap template build contents by itself.

## Server container

### Constants

`EA - Snap CAPI - pixel_id`, and `EA - Snap CAPI - access_token` created with a placeholder for the owner to replace.

### Tag parameters — Stape template (`stape-io/snapchat-tag`)

```
eventType            = standard
eventNameStandard    = <SNAP_EVENT>             # PAGE_VIEW, VIEW_CONTENT, SEARCH, ADD_TO_WISHLIST, ADD_CART, START_CHECKOUT, PURCHASE
eventConversionType  = WEB
pixelId              = {{EA - Snap CAPI - pixel_id}}
accessToken          = {{EA - Snap CAPI - access_token}}
useHttpOnlyCookie    = false                     # the Pixel must still read _scid and _scclid
notSetClickIdCookie  = false
notSetBrowserIdCookie= false
validate             = false                     # test mode: on only while testing
adStorageConsent     = optional                  # required when the store's policy says so [decide]
autoMapServerData    = false                     # manual mapping, foundation 9.5
serverDataList:
  event_id         = {{EA - ED - event_id}}
  event_time       = {{EA - Field - event_time}}
  event_source_url = {{EA - Field - event_source_url}}
autoMapUserData      = false
userDataList:
  em          = {{EA - ED - email_address}}
  ph          = {{EA - ED - phone_digits}}  # verified international digits, strip + before manual mapping
  fn          = {{EA - ED - first_name}}
  ln          = {{EA - ED - last_name}}
  ct          = {{EA - Loc - city}}
  st          = {{EA - Loc - region}}
  zp          = {{EA - Loc - postal_code}}
  country     = {{EA - Loc - country}}
  external_id = {{EA - ED - user_id}}
  client_ip_address = {{EA - Field - client_ip}}
  client_user_agent = {{EA - ED - user_agent}}
  sc_click_id = {{EA - Field - sc_click_id}}
  sc_cookie1  = {{EA - Field - sc_cookie1}}
customDataList:                                  # per event
  currency, value, content_ids, contents, content_category, num_items, search_string
```

### Tag parameters — Snapchat's own template

```
inheritEventName   = override
eventName          = standard
eventNameStandard  = <SNAP_EVENT>
actionSource       = WEB
pixelId            = {{EA - Snap CAPI - pixel_id}}
apiAccessToken     = {{EA - Snap CAPI - access_token}}
serverParameters:      event_id, event_time, event_source_url   # test_event_code only while testing
userDataParameters:    em, ph, fn, ln, ct, st, zp, country
customDataParameters:  as above
```

| Tag | Custom data |
|---|---|
| PAGE_VIEW | none |
| VIEW_CONTENT | `content_ids`, `contents`, `content_category`, `content_type`, `currency`, `value`, `num_items` = 1 |
| SEARCH | `search_string` |
| ADD_TO_WISHLIST | none (Salla's push has no product) |
| ADD_CART | `content_ids`, `contents`, `content_type`, `currency`, `value`, `num_items` |
| START_CHECKOUT | `content_ids`, `contents`, `currency`, `value`, `num_items` |
| PURCHASE | `content_ids`, `contents`, `content_type`, `currency`, `value`, `num_items`; the order ID is taken from Event Data `transaction_id` |

### What the templates do by themselves [template code]

| Topic | Behaviour |
|---|---|
| Hashing | `em`, `ph`, `fn`, `ln`, `ge`, `ct`, `st`, `zp`, `country` are trimmed, lowercased and SHA-256 hashed. A 64-hex value is kept. Pass plain values (the stored identity is plain too, foundation 4.2). |
| `external_id` | Snapchat's own template hashes it only when it takes `user_id` from Event Data automatically. A table row named `external_id` is sent as given. With that template, **leave the row out** and let it read `user_id`, or pre-hash the value. |
| Gender | The Stape template's user-data table has no gender option, so with manual mapping gender is not sent. |
| Event time | In the Stape template, with automapping off and no `event_time` row, the event has no time. |
| Phone | The automatic path removes the first `+`, hyphens, spaces and brackets. A table row `ph` is not cleaned: give it digits with country code. |
| Click ID | Read from the page URL, then the `_scclid` cookie; written to `_scclid` for one year. |
| `_scid` | Read from the cookie; generated and set for one year when missing. |
| Table rows | Applied only when the value is not empty. A wrong but non-empty row beats the automatic value. |
| Order ID | `custom_data.order_id` from Event Data `transaction_id`, else `order_id`. |
| Persistence | The template stores nothing. Returning-customer identity comes from the foundation's storage layers A and B (section 4). |

**`sc_click_id` and `sc_cookie1` rows.** With automapping off in the Stape template both rows are required, bound to `EA - Field - sc_click_id` (the `ScCid` URL parameter, else the `_scclid` cookie) and `EA - Field - sc_cookie1` (the `_scid` cookie). With Snapchat's own template leave them out unless Preview shows the tag failed to find them. Never bind one to the other's source. A hand-built container that mapped `sc_click_id` to `common_cookie._scid` sent the browser ID as the click ID on every event and overrode the correct value the template had found.

## Snapchat checks (in addition to foundation section 14)

| Check | Where | Pass |
|---|---|---|
| Pair per event | Snap Events Manager → Test events | One browser and one server event per action, deduplicated |
| Dedup ID reaches the event | Browser network panel, the Pixel's track request | Carries the same ID as the server `event_id` (not only the init request) |
| Purchase | Both requests | Same transaction ID = order ID |
| Click ID | Land with a test `ScCid` | First server event's `sc_click_id` equals it, with its case as the tag kept it; `_scclid` set for one year |
| `sc_cookie1` | Outgoing server request | Equals the `_scid` cookie and differs from `sc_click_id` |
| Phone | Outgoing server request | Hash of `9665XXXXXXXX`, verified against an independently computed hash of a synthetic number |
| One source | Salla's first push | `store.snapchat_pixel_id` is null; one pixel load |

## Common mistakes

| Mistake | What actually happens |
|---|---|
| `client_dedup_id` inside `additional_init_data` | The event has no dedup ID; browser and server events are both counted. |
| Automapping switched off, event time, IP, user agent, `sc_click_id` or `sc_cookie1` row forgotten | The field is missing from every event; nothing fills it in. |
| `sc_click_id` mapped to `_scid` | Click attribution is lost on every event. |
| Plain and hashed email both filled from different sources | Conflicting identities on one event. |
| A hasher variable without trim and lowercase, passed to the tag | Wrong hash; the tag keeps any 64-hex value. |
| Checkout tag on a cart page view | START_CHECKOUT fires for everyone who opens the cart. |
| Add-to-cart price read from the product-view price | Wrong or empty value. |
| Purchase on Salla's legacy `purchase` push with no reload guard | Repeat purchases on reload, and bank transfers counted as paid. |

[Stape Snapchat tag](https://github.com/stape-io/snapchat-tag) · [Snapchat server tag](https://github.com/Snapchat/capi-google-tag-manager-serverside-tag)
