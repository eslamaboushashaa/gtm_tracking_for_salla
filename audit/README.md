# Ecommerce tracking before publication

Use this file as a read-only agent prompt. Audit the named store, unpublished web and server workspaces and approved destinations. Verify their IDs before inspection. Never publish, create versions, change tags, alter consent configuration or place an unapproved order. Keep findings private. If Preview is unavailable, label static findings separately and stop short of runtime sign-off.

For each enabled platform read the matching implementation reference. Use the current store and catalog to verify sample assumptions.

[chatgpt](../chatgpt/client-side/skill/chatgpt-ads-pixel-gtm-salla/reference.md) · [ga4](../ga4/client-side/skill/ga4-gtm-salla/reference.md) · [google-ads](../google-ads/client-side/skill/google-ads-gtm-salla/reference.md) · [meta](../meta/client-side/skill/meta-pixel-gtm-salla/reference.md) · [snapchat](../snapchat/client-side/skill/snap-pixel-gtm-salla/reference.md) · [tiktok](../tiktok/client-side/skill/tiktok-pixel-gtm-salla/reference.md)

Read [Master instructions](../MASTER.md) first. Record the selected source and suffix per action, plus the installed template versions. Every check starts as untested. Separate configuration, observed traffic and platform receipt.

## Three verdicts

A high match quality score does not show that tracking is correct. A purchase sent twice can score high. Give three separate verdicts and never let one stand in for another.

| Verdict | Question | Decided by |
|---|---|---|
| 1. The event is correct | Right event name, values, types, products and customer data in the form each platform expects | Parameter checks, [customer data checks](#customer-data-plain-to-the-server-hashed-to-the-platform) |
| 2. It arrived once | One logical delivery per intended route. Validate deduplication on paired social channels and one forwarding/conversion route on Google. | Event coverage, fixtures, server checks |
| 3. It matches Salla | Every Salla order that should count is a purchase in each destination, once, and no purchase exists without an order | [Reconcile against Salla orders](#reconcile-against-salla-orders) |

Report each verdict as PASS, FAIL, BLOCKED or UNTESTED per destination. Match quality is recorded beside them, never instead of them.

### Fixed pass limits

These limits are this repo's rule, not a figure published by any platform. They apply to real orders in the reconciliation window.

| Measure | Limit |
|---|---|
| Eligible Salla orders with exactly one purchase on the intended destination route | 95% or more |
| Email carried when available | 95% or more |
| Phone carried when available | 95% or more |
| Orders with more than one purchase on the same route | 0 |
| Purchases with no Salla order | 0 |

Below a limit the verdict is FAIL. Report denominators alongside all exclusions, including unavailable data and withheld permission. A zero denominator is N/A. Never treat withheld permission as permission to improve coverage. Keep order loss, value errors and matching quality separate.

## Choose the routes

| Destination | Expected result for one action | Duplicate checks |
|---|---|---|
| GA4 | Browser Google tag sends the event to the tagging server. Its GA4 client claims the request. One server GA4 tag forwards it to the intended stream. | Check native integrations, automatic page views, hard-coded tags and custom events. Google recommends separate properties for parallel comparisons. Purchase transaction IDs protect purchases, with no general guarantee for cart and page events. |
| Google Ads | One intended conversion per configured action, with the correct conversion ID and label. A browser Google tag and linker can support the server route. | Google recommends removing equivalent browser conversion tags after server validation. Matching transaction IDs deduplicate within the same conversion action. Check whether a GA4 import and a native purchase are both primary for the same goal. |
| Meta | One Pixel event and one CAPI event for each action configured for both. | Same dataset, exactly matching event names and Pixel eventID = CAPI event_id. Use a new ID for each distinct action. Preserve the ID for retries. Check deduplication in Events Manager. |
| Snap | Pair supported actions only. LIST_VIEW and LOGIN are browser-only in this workflow. | Compare client_dedup_id and event_id plus transaction_id and custom_data.order_id for PURCHASE. Verify the validation endpoint. |
| TikTok | Match browser and server event names exactly. An ID-less page stays web-only. | Confirm event_id, content_ids and feed type. Test automatic identify and _gtmeec-tt recovery. |

Google also documents multi-source measurement for eligible setups using separate uploads and transaction IDs. Verify eligibility and the source type before relying on it. Ordinary duplicate web and server tags do not establish that setup.

## Test sequence

1. Confirm the store, web and server workspaces and destination IDs. Record the workspace versions, test time, consent state, starting cart and existing integrations. Preview may still send real hits. Use an approved test order path for purchase.
2. Start server Preview where available and web Preview for the unpublished workspace. Confirm the debug session is receiving the correct hostname and container. Open Network with Preserve log. Start with an idle interval to identify background traffic.
3. Perform one action. Wait at least two seconds without clicking again. Extend the interval for navigation, batching, delayed events or retries. Record the time, action, success state, data layer event, trigger conditions, fired and blocked tags, and network requests. Check whether one action legitimately produced several distinct events.
4. Match the browser request to the server Preview request, claiming client, event data, transformations, tag result, vendor request and response. Count logical events within batched payloads. Separate redirects and consent pings from conversions.
5. Verify JavaScript types at the source and in Preview, then inspect decoded requests and typed JSON where applicable. URL query strings are text on the wire. A visible value of 19.5 in a query alone does not establish its JavaScript type. Watch for quoted numbers, double-encoded arrays, stale fields, undefined values and lost leading zeros in IDs.
6. After the route passes, repeat isolated actions in platform diagnostics. Record any delivery gaps or access limits. Keep screenshots dated, cropped to the relevant evidence and free of personal data and secrets. Avoid storing raw HAR files, cookies, hashes or request URLs with credentials.

## Event coverage

Use the [five-platform matrix](../MASTER.md#event-mapping-matrix). For each configured row test an action that should remain inactive. Repeat a decorated push, an undecorated push and a competing native push for the same order. Only the configured producer may pass. Confirm the actual current message, not stale merged state.

| Action | GA4 if implemented | Meta if implemented | Check |
|---|---|---|---|
| Load page or change route | page_view | PageView | Exactly once per intended view, including history changes |
| View list, then select one item in a separate step | view_item_list, select_item | As configured | Correct displayed products and list context, then selected product only |
| View product | view_item | ViewContent | Variant and product ID match catalog, unit price matches page |
| Search | search or view_search_results | Search | Confirm query field and avoid double counts from automatic tracking |
| Add to wishlist | add_to_wishlist | AddToWishlist | Successful change only |
| Add or remove units | add_to_cart, remove_from_cart | AddToCart on add | Quantity and value reflect the change, including repeated add of the same SKU |
| Open cart | view_cart | As configured | Entire cart including multiple different items |
| Enter checkout | begin_checkout | InitiateCheckout | Correct cart, currency, coupon and unit count. Check failed navigation |
| Apply a coupon in the cart, then a refused code | apply_coupon | — | One event for the accepted code with amount and free shipping. Nothing for the refused code |
| Click a product in a slider on the thank-you page, then the same on a category page | click_on_upselling_product, then none | — | One event with the clicked product's ID and price, not the first product of the slider or of the order |
| Shipping and payment steps inside Salla's checkout page | none | none | A tag for these steps is a FAIL: GTM does not run there. Check `payment_type` and `free_shipping` on purchase instead |
| Complete approved test purchase | purchase | Purchase | One confirmed order, consistent ID, totals, tax and shipping. Check reload and failed checkout |

## Parameter checks

- GA4 ecommerce uses an items array with at least one of item_id or item_name per item. Prefer both as strings. Check numeric price and quantity. Omitted quantity defaults to one. Use the discounted unit price and avoid double subtraction. For standard GA4 value-bearing ecommerce events such as add_to_cart and purchase, verify numeric value equals the sum of price × quantity for the affected items, excluding shipping and tax. Supply event-level ISO 4217 currency with value. For purchase require a unique, nonempty transaction_id string without customer information. Check shipping and tax separately as numbers.
- Google Ads uses a numeric conversion value and a currency code for dynamic monetary conversions. Verify the configured revenue basis against the order. For cart data, validate each Merchant Center ID as a string, unit price as a number, and quantity as an integer. Check items.id for direct Ads and items.item_id for Analytics. Verify transaction ID mapping, conversion label and consent for enhanced conversions.
- Meta Purchase requires numeric value and currency. Check content_ids as an actual array, even for one SKU. Pixel supports strings or integers. Prefer strings matching the catalog exactly. If contents is used, check an array of objects with id and quantity plus numeric item_price when supplied. Check content_type against product or product_group and num_items against units. Required fields vary by event and catalog use.
- For CAPI web events check event_name, event_time in Unix seconds, action_source set to website, event_source_url, client_user_agent and permitted user_data fields. Check normalization and hashing rules for customer fields. Do not hash fbp, fbc, IP address or user agent. Check that prohibited data does not leak into GA4, URLs or event names.
- Illustrative arithmetic test with no tax or shipping in item prices. Two units at 19.50 and one at 7.25 give 46.25 for the cart and 7.25 for the last single-unit add. Removing one 19.50 unit leaves 26.75.

## Customer data: plain to the server, hashed to the platform

Customer data crosses two hops. Check each hop separately, for every event that carries customer data and every enabled ad platform. Rules and formats: [`server-side-core/foundation.md`](../server-side-core/foundation.md) sections 3, 3.2.1 and 6.3.

Use a **synthetic test identity only**: a test account or guest checkout with email `customer@example.com` and mobile `0500000000`. Never compute, compare or record the hash of a real customer's data. For real traffic report field presence and normalization status only.

### Hop 1 — website to the tagging server

Inspect the Data Tag request in the browser Network panel and the incoming request in server Preview.

| Check | Pass |
|---|---|
| Current authorized identity | Verify the fields on the selected transport and the binding to the current customer or guest order. Keep explicit, tested pre-hashed fallbacks separate. |
| Each field is already clean | Email trimmed and lowercase. Phone with country code and no local leading zero: `+966500000000`, never `0500000000`. Names lowercase without punctuation. Country two lowercase letters. |
| Nothing is invented | A field Salla does not have is absent. No empty string, `undefined`, `null` or guest token is sent. |
| Same customer on both routes | The browser pixel's matching fields and the Data Tag rows of the same event describe the same customer. |

Reject a digest in a plain-only field. Allow documented destination-specific pre-hashed input only when its original form, order binding and absence of double hashing are verified.

### Hop 2 — tagging server to the platform

Where hashes are visible, compare the outgoing value with the expected synthetic digest. Encrypted Google Ads transport can hide the final digest. Verify input, configuration and Ads diagnostics separately. Do not fail solely because a digest is unreadable.

| Platform | Form to hash for the test mobile | Expected SHA-256 |
|---|---|---|
| Meta, Snapchat | `966500000000` (digits, country code, no `+`) | `2d20016e4cfb71914209eaac058af566c78fe2f1dba0abac234823f513222df9` |
| TikTok, Google Ads | `+966500000000` (E.164 with `+`) | `220572970df36306b5e1e5321e2a3e8e533f99c9b3e7cfaca7bf9c33c3ae6e98` |
| All four, test email | `customer@example.com` | `e233d4a29013e9d87150c6237c6777bedf379ebf1acdc5d6126fec7e8bb74fb5` |

Compute any other expected value independently, with no trailing newline:

```bash
printf '%s' '+966500000000' | shasum -a 256
```

| Check | Pass |
|---|---|
| The value is hashed | Email, phone and names leave the server as 64-character lowercase hex wherever the platform requires a hash. No plain email or phone is in an ad-platform request. Fields a platform takes unhashed (for example TikTok city, state and country; Google address fields other than names) are plain. |
| The hash equals your own | The request value equals the expected hash for that platform's form. |
| No wrong-form hash | No request carries `cd307e5003fc32a932eaaf8b0d45f66e94da4de7a553eda35194316923d6eed0`, the hash of the local form `0500000000`. No platform receives the other platform's phone hash. |
| Hashed once | The value is not a hash of a hash, and not `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`, the hash of an empty string. |
| Not hashed where forbidden | `fbp`, `fbc`, click IDs, IP address and user agent are sent as they are. |
| GA4 isolation | No advertising match data in Analytics output. Only the currently authenticated user_id is allowed. Send null on logout. |

A platform that hashes inside its own endpoint may show the plain value in the outgoing request. Record which side hashes, and confirm the plain value is in that platform's form.

### Coverage by event, platform and visitor

Fill one table per ad platform from Preview. One row per event, one column group per visitor type. Write the fields that arrived at the platform request.

| Event | Signed-in customer | Signed out, independently confirmed same person | Unconfirmed visitor |
|---|---|---|---|
| PageView | em, ph, fn, ln, external_id, country | em, ph | none |
| ViewContent | | | |
| AddToCart | | | |
| InitiateCheckout | | | |
| Purchase | | | |

The first row is illustrative. Check only eligible fields. A guest order may contain the guest buyer's own current-order data. After logout the stored identity of the same browser keeps matching (foundation section 4); a different signed-in customer replaces it and nothing of the first remains. Recheck grant, withdrawal, account change, expiry and partial profiles in both browser and server. Fail any cross-person field.

## Salla purchase and checkout checks

1. Save the [approved receipt mapping](../ga4/client-side/skill/ga4-gtm-salla/reference.md#reconcile-the-receipt-before-choosing-a-purchase-value) and distinguish amount due from payment collected. Example in SAR with all charges before VAT and no other adjustments. Merchandise 90 + shipping 12 + COD fee 6 + tax 16.20 = total 124.20. Under Google's standard mapping check `value=90` and, where configured, `order_total=124.2`. For an explicit gross exception check `items_subtotal=90` and `value=124.2`. Record the exception and any effect on imported Ads goals. Verify the typed final payload and GA4 DebugView, including payment method, transaction ID and quantities.
2. Exercise a failed submission. A cart may display a quantity the checkout rejects. An HTTP 422 with `cart_error.code=max_qty` or a `cart::submit.failed` message must not trigger begin_checkout, InitiateCheckout or purchase. Reconcile stock and obtain approval for any change to a real test order. Test a separate successful transition.
3. With Network preservation enabled, inspect the actual event name in query parameters or POST form data. A successful automatic `SubscribedButtonClick` is insufficient evidence of InitiateCheckout. Count distinct source requests, match exact event names and IDs across browser and server, and revisit processing status after it settles. Keep missing sources visible even when a server row says Deduplicated. Never infer a transaction count from the raw Test Events row count.
4. Compare the published versions and the preview workspaces. Resolve any sync conflict against the intended live version after comparing local changes and references. Recheck the changes list and compile before trusting a retest. Remove temporary test codes after testing without discarding anyone else's edits.

## Platform evidence

- GA4 DebugView should show the intended device, event and parameters. Check debug mode forwarding and consent before interpreting missing events.
- Google Ads conversion diagnostics and Tag Assistant can verify tagging for the selected conversion action. Separate verification from attribution. A successful HTTP status alone does not establish a counted conversion.
- Meta Test Events should show matching browser and server events. Confirm the server uses the correct temporary test_event_code where needed and check processing errors. Record match quality by event and date separately from delivery. A test event alone cannot establish a match quality trend.

## Official references

- [Google server-side collection and parallel measurement](https://developers.google.com/tag-platform/learn/sst-fundamentals/5-sst-setup-analytics) and [server Preview](https://developers.google.com/tag-platform/tag-manager/server-side/debug)
- [GA4 event reference](https://developers.google.com/analytics/devguides/collection/ga4/reference/events), [ecommerce](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce), [purchase deduplication](https://support.google.com/analytics/answer/12313109), [Data Manager API deduplication](https://developers.google.com/data-manager/api/devguides/events/analytics/recommended-custom-events/send-events), [multi-source purchases](https://support.google.com/analytics/answer/16391665) and [DebugView](https://support.google.com/analytics/answer/7201382)
- [Google Ads dynamic conversion values](https://support.google.com/google-ads/answer/6095947), [Google Ads server tagging](https://developers.google.com/tag-platform/tag-manager/server-side/ads-setup), [transaction IDs](https://support.google.com/google-ads/answer/6386790), [multi-source conversions](https://support.google.com/google-ads/answer/17111689), [cart data](https://support.google.com/google-ads/answer/14943675) and [diagnostics](https://support.google.com/google-ads/answer/10989978)
- [Meta Pixel reference](https://developers.facebook.com/documentation/meta-pixel/reference), [CAPI parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/v25.0), [custom data](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/custom-data) and [deduplication](https://developers.facebook.com/documentation/ads-commerce/conversions-api/deduplicate-pixel-and-server-events)

## Additional destinations

| Platform | Payload and matching | Receipt |
|---|---|---|
| TikTok | Numeric value and price, real contents array. Match event and event_id. Check hashed email and phone only when permitted. | Pixel Helper, Test Events, Diagnostics and catalog coverage |
| Snap | Pixel price vs server value, item_ids vs content_ids, client_dedup_id vs event_id and transaction_id vs order_id | Pixel Helper, Events Manager and CAPI validation results |
| OpenAI | Integer minor units at both levels, matching pixel, event name and event_id. Only verified hashes in init.user. | Event Stream. Test events can affect normal analytics. |

## Required regression fixtures

| Input at 10 per unit | Exactly one expected action unless marked none |
|---|---|
| First single add, then another single add of the same variant | Two add events in total, each quantity 1 and value 10, distinct event IDs |
| Open cart with two units | view_cart, quantity 2, value 20 |
| Change 2 to 4 | add_to_cart, quantity 2, value 20 |
| Change 4 to 3 | remove_from_cart, quantity 1, value 10 |
| Delete the remaining line | remove_from_cart, quantity 3, value 30 |
| Failed mutation, mirror snapshot, reload or purchase reset | No extra add or remove |
| Net total 60.52 across three equal units | Rounded sum 60.52. Three units rounded to 20.17 each fail by 0.01 |
| Two units priced 10 with 4 total merchandise discount | GA4 price 8, discount 2, quantity 2, value 16, tax separate |

Capture a separate result for browser, server and platform for each row. Verify the Google tag precedes the first GA4 event. Inspect GA4 GET and POST for leaked matching fields and custom parameters, Ads Boolean and numeric types after transport, and Meta phone normalization and event_time seconds. Include mixed numbered and unnumbered checkout attempts. Refresh without a new purchase push verifies the page only. Replay the same order in an isolated fixture to test the actual guard.

## Verify Salla cart controls and enrichment

- First confirm the store's dataLayer pushes still carry what this section reads. Salla can delete the top-level keys `data`, `form_data`, `gateway`, `config`, `request` and `headers` from every push ([foundation 2.4](../server-side-core/foundation.md)). If no push on the store shows a `data` key in Preview, every check below that reads `data.cart.items` must use another source, and any variable built on that path is a FAIL.
- Compare the last successful full `cart::details.fetched` snapshot with the successful `cart::item.updated` or `cart::item.deleted` response under `data.cart.items`. Verify this shape on the current store. A `cart::updated` mirror may already contain the **new** state before the success event. Using it as the baseline would hide the change. Match the same cart and stable line ID including options. Avoid precision loss on long IDs.
- Check whether a product-page intent visible in Preview can actually be read by the variable at run time. If unavailable, compare the successful line's post-add quantity with the last confirmed quantity for the same line. Verify two independent single adds and a multi-unit add. Track missing adds as failures even when no duplicates appear.
- For [Stape Enricher](https://stape.io/helpdesk/documentation/enricher-power-up), compare the same browser request, server inbound request and outbound GA4 payload. Check automatic mode, consent and both ordinary and `enricher_` fields. Inspect batched bodies as well as query strings. A GTM exclusion on an unrelated key cannot establish privacy. A power-up change may affect the live server immediately. Get approval before changing it.

## Reconcile web and webhook events

[Stape's Salla integration](https://stape.io/helpdesk/documentation/how-to-set-up-salla-app-for-sgtm) describes purchase and refund. Verify any cancellation source separately. Inspect the claimed path and authenticated sender, signed payload or approved verification mechanism, status, store, time and order key. Redact payloads. A new order may be unpaid.

- Join by store and stable internal order ID. Separate the display reference. Use an approved short-lived store for the pending join. Carry allowed consent and attribution from the web event, confirmed financial state from the backend, and the original timestamp. Never infer consent from a webhook.
- Choose one dispatcher per destination. Test either arrival order, no browser, late delivery, concurrent retries, unauthorized input and duplicate messages. Use durable atomic claims per store, order, action and destination. Allow bounded fallback with a defined retry policy. Do not forward a second purchase to enrich an already dispatched event.
- Distinguish cancellation, refund and partial refund. Only reverse an eligible recorded purchase using the destination's supported workflow. For GA4 refund use the original transaction_id and refunded items and quantities when known. Deduplicate by distinct refund ID. Never synthesize a negative Meta Purchase. Do not cancel a real order for testing without specific permission.

## Reconcile against Salla orders

Preview proves a test order. Only a comparison with the store's real orders proves the build over time. Compare **order by order**, never totals alone: equal totals can hide one missing order and one duplicate.

1. Fix the window and the rules first: date range in the store's time zone, which order statuses count as a sale, and the revenue basis. These are the owner's decisions; record them.
2. From Salla, list every order in the window that counts: order identifier, time, total on the agreed basis, payment method, status. Exclude the audit's own test orders and list them separately.
3. From each destination's route, list the purchase events sent in the same window with their order identifier: the server container's request log for each platform tag, and GA4 `transaction_id`. Use the same identifier the purchase event carries as its event ID.
4. Join the two lists on the order identifier and put every order in one class:

   | Class | Meaning | Verdict |
   |---|---|---|
   | Matched once | The order has one purchase on the route, same value and currency | Pass |
   | Missing | A Salla order with no purchase | Find the cause: thank-you page never loaded, payment redirect, in-app browser, consent, blocked trigger |
   | Duplicate | More than one purchase for one order on the same route | FAIL. Find the second sender or the reload |
   | Extra | A purchase with no Salla order | FAIL. Test order, another store, fabricated or stale ID |
   | Value mismatch | Matched, but value or currency differs | FAIL. Compare with the agreed revenue basis |

5. Report the counts of each class per destination, and the missing orders grouped by payment method and device. Judge them against the [fixed pass limits](#fixed-pass-limits).

**Meta: read Browser and Server separately.** In Events Manager compare the Purchase count received from the browser with the Salla orders, then the count received from the server with the Salla orders. Each is its own check. Do not compare a combined total with the orders unless you have confirmed whether that figure is before or after deduplication. Then read the dataset's deduplication rate for Purchase: browser and server events of one order must be reported as merged.

Platform totals are also filtered by attribution and by the platform's own processing, so a platform's reported conversions are not expected to equal Salla's orders. The order-by-order join on what was sent is the proof; the platform's counts are the second look.

## Server logs as evidence

Preview shows one tester's session. The tagging server's logs show every real request, so they answer what Preview cannot: what happened to real customers, on every device, after release. On Stape, read [Logs](https://stape.io/helpdesk/documentation/logs-feature). Confirm on the current account what is described here; plans and features change.

What the logs hold:

- **Incoming logs**: each request the server received, with client, event name and status code. On by default.
- **Outgoing logs**: each request the server tags sent to a platform, with the platform's response status. Must be switched on, and need the owner's consent because they can contain customer data.
- Retention depends on the plan: a few days on lower plans, about ten on higher ones. Longer history needs log export to a storage bucket, an Enterprise feature. Rows can be downloaded as CSV.
- A request sent by POST may be logged without its body, so the event name or order identifier can be missing from the row. Check a real row before relying on a field. The Stape [Logger tag](https://stape.io/helpdesk/documentation/how-to-configure-logger-tag) can write chosen fields when the standard row lacks them.

Checks:

| Question | How | Fail |
|---|---|---|
| Did every purchase reach the server? | Incoming rows for the Purchase event in the window, joined to Salla orders by order identifier | A Salla order with no incoming row: the browser never sent it |
| Did the server send every purchase it received? | For each incoming purchase, one outgoing row per enabled platform | Incoming without outgoing: a trigger, consent setting or transformation blocked the tag |
| Did the platform accept it? | Outgoing response status per platform | Any 4xx or 5xx. Read the response body for the reason: bad token, invalid parameter, rejected event. A 2xx means received, not counted |
| Was anything sent twice? | Count outgoing rows per order identifier and platform | More than one |
| Are events arriving that this build does not send? | Incoming rows by client, path and event name | An unknown client, path or event name: a second sender, an old tag or a bot |
| Is customer data present on real traffic? | Outgoing rows: share with each customer field present, per event | Below the coverage seen in Preview, or below the [fixed pass limits](#fixed-pass-limits) on Purchase |
| Did volume change after a release? | Rows per event per day, before and after | A drop or jump with no traffic reason |

This gives the reconciliation its two missing links: where a missing order was lost (before the server, inside it, or rejected by the platform), and whether a duplicate came from the browser or from a second server tag.

Rules:

- Logs contain customer data. Read them inside the hosting account, export only what the check needs, and never paste rows, hashes or tokens into a report, a chat or this repository. Report counts and statuses.
- Switching outgoing logs on, or adding a Logger tag, is a change to a live server. Get the owner's approval first.
- Because retention is short, run the log checks inside the retention period after release, and again on the dates set for monitoring.
- After release, set alerts on the same signals where the plan includes [Monitoring](https://stape.io/blog/guide-to-debugging-and-monitoring-server-side-tracking-configuration): purchases sent to each platform falling below the store's normal daily level, and any rise in error responses.

## Salla regression cases

- Test each actual trigger and exception, including custom events outside the table. Confirm All Pages and initialization ordering. Test quick add, product detail, bought-together, wishlist failure, repeated search pushes, guest vs authorized signed-in checkout and separate checkout domains where available.
- Challenge a stale push by viewing A then adding B. Compare the current push against merged key 0. Test quantity two, two different variants, leading zeros, fractional price, a coupon, zero-price items and a missing field in a safe fixture. Do not inject fake events into production.
- Check Order Completed against purchase and mobile::order.placed. One order must yield one intended conversion per destination after deduplication. Use a verified current cart for begin_checkout. Record missing items instead of borrowing the last product.
- Verify denied, granted and withdrawn consent. Inspect automatic matching, enhanced measurement, client and server transformations, click IDs and the actual vendor request. For real customers report only field presence and normalization status; exact hash comparison is done with the synthetic test identity only. Check redirects, titles, referrers and query strings for leaks.
- Compare two separate intentional adds and a retry. Each add needs its own ID and each retry retains the original. Verify duplicate suppression after refresh separately from cross-channel matching.

## Catch false positives before sign-off

1. Record the last draft edit and restart both Previews after changes. Verify a distinctive resolved value or trigger in the new build. Keep historical orders separate from the refreshed run.
2. Check a successful checkout alongside a failed attempt. If the store leaves the tagged domain, preserve Network and compare cart::submitted, checkout::started and the actual navigation. A generic automatic button event is not evidence of checkout. Inspect each condition under Tags Not Fired. Compare raw and merged success, transition target and event ID types without saving customer data.
3. Check browser callbacks and server requests together. A conversion linker firing alone does not prove an Ads conversion. A callback, redirect and measurement request can belong to a single conversion. For GA4 check final event parameters and item lines after server transformations.
4. Compare match-field availability at the purchase event and after customer initialization. Exclude empty strings, hashes of empty inputs and stale users. Test the approved guest fallback, payment statuses and cross-channel ID reuse. Verify the cart and wishlist are restored after the test.
5. Test both valid and malformed fixtures locally, then repeat against the actual draft. Mark unit-only coverage as unverified in Preview.

## Required audit output

Record environment, time zone, test window, verified IDs, workspace versions and consent state in a private report. Use one row per trigger and destination. Attach only sanitized evidence. Keep order or event references pseudonymous.

| Action and time | Trigger and control | Expected vs actual value and type | Browser and server counts | Outbound response | Platform receipt and dedup | Verdict and evidence |
|---|---|---|---|---|---|---|
| Example only, add two units | Product Added, idle control | 39 number, observed pending | pending | pending | pending | UNTESTED |

Use PASS only for verified applicable stages. Use FAIL for a mismatch, BLOCKED for missing access or unsafe tests, UNTESTED for pending work and N/A only with a reason. A successful compilation, a fired tag and an HTTP 200 are different observations. None alone proves processing or attribution.

State the [three verdicts](#three-verdicts) per destination at the top of the report, and attach the customer data coverage table per ad platform and the order reconciliation counts. Verdict 3 needs real orders: before release it is UNTESTED beyond the approved test order, and it is completed after release.

Recommend HOLD when verdict 1 or 2 is FAIL, BLOCKED or UNTESTED for a key event, and for wrong destinations, identity leakage, consent violations, missing or duplicated key events, incorrect totals or unresolved required checks. For every issue give the reproduction, affected parameter and stage, likely cause, suggested fix and exact retest. Record per-event match quality with capture date separately from accuracy. List remaining monitoring after release and stop without publishing.

## Server-side builds

When the store has a server container, also run the verification list in [`server-side-core/foundation.md`](../server-side-core/foundation.md) (section 14) and the platform checks in each server-side `reference.md`: [meta](../meta/server-side/skill/meta-capi-sgtm-salla/reference.md) · [tiktok](../tiktok/server-side/skill/tiktok-events-api-sgtm-salla/reference.md) · [snapchat](../snapchat/server-side/skill/snap-capi-sgtm-salla/reference.md) · [ga4](../ga4/server-side/skill/ga4-sgtm-salla/reference.md) · [google-ads](../google-ads/server-side/skill/google-ads-sgtm-salla/reference.md). The four results that decide whether a server build is correct:

1. **Identity**. Test A signed in, A signed out (stored identity still sent), a never-identified guest (no identity), a guest purchase and B signing in on the same browser. No A fields once B is signed in. Inspect automatic reads and server cookies. GA4 clears user_id at logout.
2. **Event IDs**. Verify matching names and IDs on paired social destinations. Verify Analytics forwarding and Ads transaction IDs independently.
3. **One source**. Map one producer per action, suffix and route. Confirm all active app, theme, gateway and GTM integrations with actual traffic.
4. **Purchase**. Reconcile every eligible order per destination. Test simultaneous web and webhook delivery, timeout after send, retry after failure, a delayed payment and no thank-you page.

Also required before sign-off: the browser checks of foundation section 14 (Safari on iOS, the Instagram, TikTok and Snapchat in-app browsers, an ad blocker), and a named owner and schedule for the monitoring of foundation section 15. An audit that stops at publication has not checked that the build keeps working.

## Post-release monitoring

Record release time, previous versions, source flags, destination set and revenue basis. Start each comparison at a known boundary in the store time zone. Keep operational evidence private. Use only aggregate counts in this report.

| When | Evidence | Decision |
|---|---|---|
| First verified transactions | Order join, payment status, channel ownership, store and currency, amount and item IDs | Escalate wrong accounts, wrong people or unintended deliveries immediately. Prepare rollback to the last verified versions. Never roll back or publish automatically. |
| Daily for two weeks, then weekly | Per action and route compare received, accepted, rejected, pending, unique and missing orders, total amounts and new diagnostics. Compare like weekdays and split by source and payment method. | Investigate zero or doubled volume, two senders, timeouts and retry backlogs. Distinguish attribution from delivery. |
| Weekly and after a template, app or theme change | Run the local suite and the full synthetic journey. Check match keys for eligible purchases, EMQ, deduplication, latency and receipt evidence separately. | Reopen any unverified verdict. Report changes, affected scope, owner and next check. Never promise a score. |
