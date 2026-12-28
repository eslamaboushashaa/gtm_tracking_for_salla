# REFERENCE — TikTok Events API via server GTM on Salla

Read the SERVER-SIDE FOUNDATION first. Parameter keys below were read from a working hand-built container on the Stape TikTok Events API template (`stape-io/tiktok-tag`, `stape_2_0_1`, Events API v1.3). Read the installed template before relying on a key.

## How TikTok scores the result

TikTok's Event Match Quality is a weighted view of how many events carry each match key: email, phone, `external_id`, `ttclid`, `_ttp`, IP address and user agent. Browser and server events are merged when they share the event name and the event ID inside TikTok's deduplication window. The levers are the same as for Meta: contact data on every event, a real `ttclid` kept from the landing page, and a correct pair of IDs.

## Web container

**TikTok Pixel tags.** The event template calls `ttq.identify({email, phone_number, external_id})` and then `ttq.track(event, params, {event_id, pixel_code})`. On every event tag set:

| Template field | Value |
|---|---|
| `event_id` (De-duplication Configurations) | `{{EA - Core - event_id}}`; on the purchase tag `{{EA - Core - salla_order_id}}` |
| `hash` | `hashed` |
| `sha256_email` | `{{EA - TikTok - sha256_email}}` |
| `sha256_phone` | `{{EA - TikTok - sha256_phone}}` |
| `sha256_external_id` | `{{EA - TikTok - sha256_external_id}}` |

The template takes one mode per tag (hashed or not). Because a stored identity is already hashed (foundation 4.2), use the hashed mode always and give it variables that return a SHA-256 in both cases: the stored hash when that is what the identity variable returned, otherwise the SHA-256 of the plain value. TikTok hashes the lowercase email and the phone in E.164 with the `+` — use the `phone_e164` value and the `id_ph_e164` stored hash, not the digits form.

**Page view.** The TikTok base template calls `ttq.page()` with no event ID. A server `Pageview` with an ID then has no browser twin to merge with. Choose one [decide]:

- send `Pageview` from the browser only, or
- replace the base page call with one that passes the ID and verify in TikTok Events Manager that the pair merges.

Never send a server `Pageview` alongside an ID-less browser page view.

**Purchase event name.** The widely used TikTok Pixel event template offers `CompletePayment` and `PlaceAnOrder` and no `Purchase`. The Events API template offers all three. Use the **same** name on both sides. `PlaceAnOrder` is not a completed purchase; a purchase tag sending it under-reports purchases and cannot pair with a server `CompletePayment`.

**Data Tag rows used by the TikTok tags**, in addition to the common rows:

| Row | Value |
|---|---|
| `tt_contents` | array of `{content_id, content_type: "product", content_name, quantity, price}` — unit price, quantity under the key `quantity` |
| `value`, `currency` | as for every platform |
| `transaction_id` | the order ID, Purchase only |
| `search_string` | Search only |

## Server container

### Constants

`EA - TikTok EAPI - pixel_id`, and `EA - TikTok EAPI - access_token` created with a placeholder for the owner to replace.

### Tag parameters

```
eventType        = standard
eventName        = <TikTok event>            # Pageview, ViewContent, Search, AddToWishlist, AddToCart, InitiateCheckout, CompletePayment
eventSource      = web
pixelId          = {{EA - TikTok EAPI - pixel_id}}
accessToken      = {{EA - TikTok EAPI - access_token}}
generateTtp      = true
eventId          = {{EA - ED - event_id}}
eventTime        = {{EA - ED - event_time}}
pageLocation     = {{EA - ED - page_location}}
pageReferrer     = {{EA - ED - page_referrer}}
limitedDataUse   = false
adStorageConsent = optional                   # required when the store's policy says so [decide]
useOptimisticScenario = false
userDataList:
  email       = {{EA - ED - email_address}}
  phone       = {{EA - ED - phone_number}}     # E.164 with "+"
  external_id = {{EA - ED - user_id}}
  first_name  = {{EA - ED - first_name}}
  last_name   = {{EA - ED - last_name}}
  city        = {{EA - Loc - city}}            # plain text
  state       = {{EA - Loc - region}}          # plain text
  country     = {{EA - Loc - country}}         # plain text
  zip_code    = {{EA - Loc - postal_code}}
customDataList:                                # per event
  currency     = {{EA - ED - currency}}
  value        = {{EA - ED - value}}
  contents     = {{EA - ED - tt_contents}}
  content_type = product
  order_id     = {{EA - ED - transaction_id}}  # Purchase only
  query        = {{EA - ED - search_string}}   # Search only
```

| Tag | `customDataList` |
|---|---|
| Pageview | none |
| ViewContent, AddToCart, InitiateCheckout | `currency`, `value`, `contents`, `content_type` |
| AddToWishlist | none (Salla's push has no product) |
| Search | `query` |
| Purchase | `currency`, `value`, `contents`, `content_type`, `order_id` |

`order_id` goes on the purchase tag only. On any other event the variable is empty and a text converter turns it into the string "undefined".

### What the template does by itself [template code]

| Topic | Behaviour |
|---|---|
| Hashing | Hashes `external_id`, `phone`, `email`, `first_name`, `last_name`, `zip_code`: trim, lowercase, SHA-256. A 64-hex value is kept. |
| Not hashed | `city`, `state`, `country` are sent exactly as given. |
| Phone | No normalisation beyond trim and lowercase. Give it E.164. |
| `ttclid` | A `ttclid` in the URL wins, then the `ttclid` cookie, `common_cookie.ttclid`, Event Data. Sets the `ttclid` cookie for 30 days. |
| `_ttp` | Cookie, `common_cookie._ttp`, Event Data, else generated when `generateTtp` is on. Sets `_ttp` for about 13 months. |
| Table rows | Applied only when the value is not empty. An empty row does not erase the automatic value, so explicit rows are safe here. |
| Automatic data | Reads email, phone, names, city, region, country, `user_id`, IP, user agent, items, value and currency from Event Data without rows. |
| Event ID | `eventId`, else Event Data `event_id`, else `transaction_id`. |
| Event time | `eventTime`, else `event_time`, else now, in seconds. |
| Persistence | None. Returning-customer identity comes from the foundation's storage layers A and B. |

`ttclid`, `ttp`, `ip` and `user_agent` need no rows: the tag reads the cookies and Event Data. Do not map them from variables that read the wrong key.

## TikTok checks (in addition to foundation section 14)

| Check | Where | Pass |
|---|---|---|
| Pair per event | TikTok Events Manager → Test events | One browser and one server event per action, same event name, same event ID, shown as deduplicated |
| Purchase name | Both requests | Identical on both sides and it is the completed-purchase event |
| Phone | Outgoing server request | Hash of `+9665XXXXXXXX`, verified against an independently computed hash of a synthetic number |
| Location | Outgoing server request | `city`, `state`, `country` readable text |
| `ttclid` | Land with a test `ttclid` | First server event carries it; cookie set for 30 days |
| One source | dataLayer and network | No `services::tiktok_pixel.init` native integration on the same pixel; one pixel load |
| Match quality | Events Manager, three or more days later | Record per-event key coverage before and after |

## Common mistakes

| Mistake | What actually happens |
|---|---|
| Hashing city, state or country | Sent as hashes where text is expected. |
| A hasher variable without trim and lowercase, passed to the tag | Wrong hash; the tag keeps any 64-hex value. Pass plain values. |
| Phone without `+` and country code | Hash matches nothing. |
| Server Pageview with an ID, browser `ttq.page()` without | Counted twice. |
| Purchase tag sends `PlaceAnOrder` | Purchases under-reported and unpaired. |
| Checkout tag on a cart page view | InitiateCheckout fires for everyone who opens the cart. Use the accepted-checkout trigger. |
| `contents` items with `num_items` instead of `quantity` | Quantity is ignored. |
| Price divided by quantity when Salla's price is already per unit | Wrong unit price. |

TikTok Events API documentation (TikTok Business API portal) · [Stape TikTok tag](https://github.com/stape-io/tiktok-tag)
