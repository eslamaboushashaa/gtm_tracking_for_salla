# REFERENCE — GA4 ecommerce for Salla

Apply Master instructions first. Ask the user which event source the store uses before building: the Stape app's events or Salla's own events (Master instructions). Examples with `Order Completed`, `Product Added` or `0.*` are native fixtures only. Replace their source, trigger and all ecommerce accessors together for Stape.

## Quantity per successful action

This section governs every add example below. Create `EA - Core - action_quantity` before building dependent variables. Keep raw `salla_product_quantity` available for diagnostics. A Salla push can report the quantity of the whole line after the action.

1. Inspect the raw messages for two separate single-unit adds of the same line. Some themes expose the requested quantity in `cart::before.add.item` under `payload.data` as pairs of key and value. Match the product, options and operation to the corresponding successful `Product Added`. Never fire on the intent alone. Discard on failure or stale/mismatched intent.
2. Alternatively compare two confirmed full snapshots for the same cart, keyed by line ID including options. Calculate `after - before`. Positive means add, negative means remove its absolute value, zero means skip. Keep one owner for each mutation. Suppress mirror events from other pushes. Do not treat an initial snapshot, reload, reset after checkout, missing lines in a partial payload or a failed request as a mutation.
3. On add, return the confirmed **increment** as a positive integer. Only use raw quantity directly when the repeated-add test proves it represents the increment. For product views retain the verified view quantity. If the change cannot be determined, return undefined and block the add tags. Never default an ambiguous add to one.
4. Use the same units for item quantities, counts and monetary value across transports. At 10 per unit, two separate adds of one send 10 and 10 with distinct action IDs. A single add of two sends 20 once. The full cart is worth 20 in both cases. Follow each destination's currency and unit rules.

## GA4 checks before enabling events

- Configure one Google tag for the intended stream on Initialization, once per page, after consent defaults. Verify the first ecommerce event on a cold page and a late-loaded container. Avoid a second automatic page view. Priorities alone cannot order different GTM events.
- Use the full current cart for `view_cart` and `begin_checkout`. A Cart Viewed product's price may be a line total. Two units showing 40 on that line must contribute 40, not 80. Confirm the price basis against the cart. Use the signed change rule above for cart controls. Full deletion uses the previous line's remaining units.
- On hosted checkout, verify a successful `cart::submitted` and next step checkout for the same attempt. Prefer an exact event ID. Raw pushes can lack GTM's ID. Test interleaved failed and successful attempts. Keep one checkout source.
- Send actual numeric purchase tax and shipping separately. Exclude tax, shipping and COD fees from merchandise value. For a 10 unit sold for 8 use numeric price 8 and unit discount 2. Allocate a confirmed order discount once across eligible lines. Keep precision until the end and reconcile the rounded sum of price times quantity to the merchandise amount. Omit unknown discount. Coupon codes are strings.
- Send the payment method as an allowlisted `payment_type` parameter on purchase and register an event-scoped custom dimension. Never manufacture a payment step or send card details.
- Check the actual GA4 GET query and POST body for db, gender, raw identifiers and contact fields. Check inherited parameters, page and referrer URLs even when server Event Data looks clean. Keep advertising data out of GA4. Investigate any intentional User-ID separately.

[GA4 event reference](https://developers.google.com/analytics/devguides/collection/ga4/reference/events) · [Analytics privacy](https://support.google.com/analytics/answer/6366371)

## Verify Salla cart controls and enrichment

- First confirm the store's dataLayer pushes still carry what this section reads. Salla can delete the top-level keys `data`, `form_data`, `gateway`, `config`, `request` and `headers` from every push (`server-side-core/foundation.md` section 2.4). If no push on the store shows a `data` key in Preview, every check below that reads `data.cart.items` must use another source, and any variable built on that path is a FAIL.
- Compare the last successful full `cart::details.fetched` snapshot with the successful `cart::item.updated` or `cart::item.deleted` response under `data.cart.items`. Verify this shape on the current store. A `cart::updated` mirror may already contain the **new** state before the success event. Using it as the baseline would hide the change. Match the same cart and stable line ID including options. Avoid precision loss on long IDs.
- Check whether a product-page intent visible in Preview can actually be read by the variable at run time. If unavailable, compare the successful line's post-add quantity with the last confirmed quantity for the same line. Verify two independent single adds and a multi-unit add. Track missing adds as failures even when no duplicates appear.
- For [Stape Enricher](https://stape.io/helpdesk/documentation/enricher-power-up), compare the same browser request, server inbound request and outbound GA4 payload. Check automatic mode, consent and both ordinary and `enricher_` fields. Inspect batched bodies as well as query strings. A GTM exclusion on an unrelated key cannot establish privacy. A power-up change may affect the live server immediately. Get approval before changing it.

## Delivery

1. Match property, web stream, measurement ID, domain, web container and, when applicable, tagging URL and server container. Inventory native Salla integrations, Google tag destinations, enhanced measurement and duplicate GTM snippets. Confirm the active dataLayer name. Compare the actual event sequence to the samples.
2. Reuse one Google tag for the stream. For server delivery set its configuration parameter `server_container_url` to the verified HTTPS tagging URL. Ensure configuration runs before event tags. Choose automatic page_view or a controlled manual send. Check route changes and checkout domains for page duplication, referrer, session and client continuity.
3. In web GTM create GA4 Event tags with explicit parameter mappings below. Avoid sending the entire Salla ecommerce object. Read the current event in Preview. A version 2 Data Layer Variable can retain old nested values. Reuse variables only after checking semantics and type. For a custom ecommerce object clear old ecommerce state before a new push. Never overwrite the store's own dataLayer.
4. In server GTM verify a GA4 client claims the request. Scope the forwarding GA4 tag to that client and the intended stream. Preserve the allowed events including session and engagement signals. Use transformations to remove advertising-only fields before GA4 dispatch. Never add a parallel direct copy to the same stream for reliability. For a migration comparison Google describes separate properties. Treat deliberate Data Manager uploads as a separate integration.
5. Verify one logical hit in browser Network, server Preview and GA4 DebugView. Check debug_mode is active only for debugging. A successful HTTP response does not prove that ecommerce fields populated. Reconcile item and transaction totals with the approved order later.

## Event map

| Current Salla signal | GA4 event | Build from the current action |
|---|---|---|
| Page or verified route change | page_view | Sanitized page_location, page_title and page_referrer strings |
| impressions | view_item_list | Verified ecommerce.impressions mapped to items, list name or ID if known |
| Product Viewed | view_item | One item from 0.id, 0.name, 0.price and verified currency |
| Products Searched | search | Sanitized search_term string. Check automatic view_search_results separately. |
| Product Added | add_to_cart | Verified unit price × action_quantity. Ignore stale 0.value and legacy addToCart. Verify widget duplicate pushes. |
| Product Added to Wishlist | add_to_wishlist | Require a successful change and the actual item. Skip if the push lacks products and there is no reliable correlation. |
| Confirmed cart removal | remove_from_cart | Removed units, never remaining stock or a zero remaining quantity |
| Cart opened | view_cart | Current cart snapshot with all lines |
| checkout::started | begin_checkout | Join only to a verified fresh cart. The sample push has value and currency only. Flag missing items as incomplete. |
| Coupon Applied, success true | apply_coupon | Code, type, amount, value after discount, free shipping and unit count. No items. See *Discounts, coupons and free shipping*. |
| Product Clicked on the thank-you page | click_on_upselling_product | Flat product parameters of the clicked product. See *Product clicks on the receipt page*. |
| Shipping or payment step | not built | The step is inside Salla's checkout page, where GTM does not run. No add_shipping_info and no add_payment_info. |
| Order Completed | purchase | 0.order_id, 0.products, currency, tax and shipping. Exclude duplicate purchase and mobile::order.placed pushes. |
| Confirmed refund if in scope | refund | Original transaction_id and actual refunded lines and units for partial refunds. Keep separate partial refunds distinct. |

## Payload and privacy checks

### Reconcile the receipt before choosing a purchase value

Use the [GA4 purchase definition](https://developers.google.com/analytics/devguides/collection/ga4/reference/events#purchase) by default. Send net merchandise in `value`. Send the full amount due in `order_total` if the merchant needs it. A COD order can be accepted while payment is still outstanding.

| Receipt component | Candidate field on the current Order Completed push | Example in SAR |
|---|---|---:|
| Merchandise after discounts | Reconciled sum of discounted item prices times quantities | 90.00 |
| Shipping after shipping discount | `0.prices.shipping_cost` less any separately verified shipping discount | 12.00 |
| COD fee before tax | `0.prices.cod_cost` | 6.00 |
| Actual tax amount | `0.prices.tax_value` | 16.20 |
| Amount due | `0.prices.total` | 124.20 |

- Verify field meanings with the invoice for this theme. On some stores `0.total` represents merchandise and `0.subtotal` matches the full amount. Only use a fallback after demonstrating its meaning. Convert decimal strings or an object's verified amount to finite nonnegative numbers. Preserve real zero. Flag missing mandatory values instead of manufacturing zeros.
- Default example uses `value=90`, `order_total=124.2`, `shipping=12`, `cod_fee=6`, `tax=16.2`, `currency="SAR"`. Confirm whether fees and item prices already include tax before adding components. Apply a discount once. Reconcile in minor units after retaining sufficient unit-price precision.
- Keep the paid total in `order_total`. Do not replace standard GA4 merchandise value with the gross total. Keep charges separate.
- Apply the choice only to purchase. Leave cart actions and checkout on their own verified merchandise basis. In Preview check zero shipping, prepaid and COD orders, discounted orders, missing totals and receipt reloads. Verify the actual GET or POST at the GA4 destination and expand the transaction and both item rows in DebugView. Register custom metrics separately only if authorized and needed for reporting.

### Discounts, coupons and free shipping

Send these with every purchase, on both event sources. Money is on the same basis as the purchase `value`.

| Parameter | Source | GA4 definition (event scope) |
|---|---|---|
| `coupon` | Stape `ecommerce.coupon`, native `0.coupon` | built in for purchase; custom dimension to report it on `apply_coupon` |
| `order_discount` | Stape `ecommerce.discount_amount`, native reconciled discount | custom metric, currency |
| `coupon_discount`, `offer_discount` | `discounts[]` of Salla's `Order Completed`. The line whose name holds the coupon code is the coupon (else `type: "normal"`); the rest are automatic offers | custom metrics, currency |
| `offer_names` | names of those offers, joined, at most 100 characters | custom dimension |
| `discount_rate` | order discount ÷ price before discount × 100 | custom metric, standard |
| `free_shipping` | `yes` when shipping is 0 on an order that ships (`requires_shipping` is not false), else `no` | custom dimension |
| `payment_type` | `payment_method` of `Order Completed`, allowlisted | custom dimension |
| `items_quantity` | sum of units | custom metric, standard |

GA4 shows a parameter in reports only after it is registered, and only from that day on. Registering is a change to the property: ask the owner first.

On the Stape source `Order Completed` still arrives. Use it only to read details of the same order: match `reference_id` or `order_id` to `ecommerce.transaction_id`, and never fire a tag on it.

**`apply_coupon`** fires on `Coupon Applied` with boolean `success: true`. Read the current raw push: `data.applied_coupon` (`code`, `type`, `amount`, `free_shipping`) and `data.cart` (`sub_total`, `total_discount`, `items[]`). `value` = `sub_total` − `total_discount`; `items_quantity` = sum of the units. Do not send `items`: the Google tag drops the items array from an event that is not one of GA4's own ecommerce events. A coupon typed on the checkout page is not seen, so count used coupons from purchase.

Traps seen on a live store:

- **Two tax bases.** The purchase push has discounts and item prices without tax. `Coupon Applied` has them with tax: the same coupon is 100.00 on one and 115.00 on the other at 15% VAT. Never compare them unconverted, and never mix a discount without tax with a value that includes it.
- **Stape's purchase item prices are before discounts**, and `items[].discount` is 0. Spread the order discount over the lines, or GA4 item revenue is higher than the purchase value.
- **A free order.** With a 100% coupon Salla sent the full price in `prices.total` and `total`, and 0 only in `subtotal`, with `payment_method: "free"`. A native build that reads `prices.total` reports revenue nobody paid. Also test one order with a partial coupon.
- **Category path.** The same product is `A/B/C` on product and cart events and `A, B, C` on the order. Split it into `item_category` … `item_category5` so both match.

### Product clicks on the receipt page

**`click_on_upselling_product`** measures which products customers click on the thank-you page, right after an order. Build it on both event sources.

- **Trigger:** custom event `Product Clicked`, exact name, and a condition that the page is the receipt: path `/thankyou/<order>` or page slug `thank-you`. Salla pushes a mirror for the same click, `salla-products-slider::product.clicked`. Listening to both counts every click twice. Clicks on the lines of the order itself push neither.
- **Source:** the raw current push, `[0].product` (`id`, `name`, `price`, `sku`, `category.name`), `[0].position` and `[0].source`.
- **Trap:** do not read `0.id`, `0.name` or `0.price` through a Data Layer Variable. GTM merges key 0, so after a click it still holds the slider's first product and the order. The clicked product is only under `0.product`.

| Parameter | Value | GA4 definition (event scope) |
|---|---|---|
| `product_id`, `product_name`, `product_category`, `product_sku` | the clicked product | custom dimensions |
| `value`, `currency` | its price, same basis as `view_item` | built in |
| `product_position` | place in the slider, from 1 | custom metric, standard |
| `list_source` | Salla's `source`, for example `selected` | custom dimension |
| `in_order` | `yes` when the product is in the `Order Completed` push of this page, else `no`; omit when there is no such push | custom dimension |
| `order_id` | the purchase `transaction_id` | do not register: high cardinality |

Send flat parameters, not `items`: the Google tag drops the array from an event that is not one of GA4's own. The product page that opens next sends `view_item` with the item. The click leaves the page, so confirm in Network that the hit is sent before the navigation.

The slider's content is a store setting. Check what it shows (chosen products, or only *Recently viewed*) before calling the result upselling.

### Salla checkout and revenue decisions

These rules take priority over the sample mappings below. Confirm the store's reporting basis first. For ad platforms, choose either paid total or merchandise after discounts excluding tax and fees as agreed with the merchant. Keep it consistent across web and server. If using net merchandise, replace the sample paid-total mappings and reconcile line prices, units, VAT, shipping, fees and discount rounding. For GA4 use net merchandise by default. Follow the receipt section for an explicitly approved exception. Check whether Salla's nested tax field is a rate. Validate the actual tax amount against the order. Never remove VAT twice.

Verify the checkout signal in Preview. If checkout::started is absent on a hosted checkout, investigate cart::submitted on the cart page. Require a successful transition to checkout and a current cart snapshot. On stores that expose them, check boolean success and data.next_step.to on the same message. Capture the allowed cart fields before navigation. Reject failed submissions, stale state and simple button clicks. Choose one primary signal and test a flow where both are present. Replace the trigger and its dependent value, currency and item variables together. Do not leave both triggers counting the same entry.

Verify the raw push and GTM's merged values separately. Do not assume the raw object contains the same gtm.uniqueEventId as Preview or that they have the same type. If using a normalized event, emit it only from the accepted response and limit it to approved fields. A successful unit test with an invented event ID cannot establish runtime behavior.

- Require a real items array for item-based events, up to 200 objects. Each needs a string item_id or item_name. Prefer both. Map product_id on order lines to the same catalog key used on views. Keep SKU leading zeros. item_brand, item_variant, item_category and coupon are strings. index is numeric.
- For standard GA4 reporting use numeric value = sum of discounted unit price × quantity for affected lines. Exclude tax and shipping from purchase value and send them separately as numbers. Supply uppercase ISO 4217 currency at event level with value. Item discount is the unit discount amount. Do not subtract it twice. Resolve order-level discounts, inclusive VAT and COD fees against Salla before declaring parity.
- Validate decimal strings before Number conversion. Reject empty, null, boolean, malformed or non-finite inputs. Keep zero and use currency precision. Use positive integer counts for physical units. Missing GA4 quantity defaults to one only when that matches the actual action.
- Purchase transaction_id is a stable, unique, nonempty string without personal data. Suppress reloads and retries at source. GA4 purchase deduplication does not justify duplicating other browser and server events.

Example of resolved GA4 purchase parameters for two units at 98 SAR, with 7 shipping and zero tax. Salla's paid amount is 203 SAR.

```json
{
  "transaction_id": "TEST-0042",
  "currency": "SAR",
  "value": 196,
  "shipping": 7,
  "tax": 0,
  "items": [{"item_id":"0012","item_name":"Sample","price":98,"quantity":2}]
}
```

Never put email, phone, names, address, payment data or matching hashes in ordinary event parameters, user properties, URLs, titles, search terms or user_id. If permitted, user_id is a stable opaque internal ID for signed-in users. Set it to actual null at logout and omit it for never-signed-in guests. Keep advertising matching data out of Analytics. A separately enabled Google user-provided data feature requires its own policy review, dedicated user_data mapping and consent. For Measurement Protocol use the documented normalized and hashed fields. Do not infer permission from an Ads setup. Enable URL redaction as an additional safeguard when authorized.

[Events](https://developers.google.com/analytics/devguides/collection/ga4/reference/events) · [Ecommerce](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce) · [Server route](https://developers.google.com/tag-platform/tag-manager/server-side/send-data) · [Parallel measurement](https://developers.google.com/tag-platform/learn/sst-fundamentals/5-sst-setup-analytics) · [Purchase deduplication](https://support.google.com/analytics/answer/12313109) · [PII](https://support.google.com/analytics/answer/6366371) · [User data](https://developers.google.com/analytics/devguides/collection/ga4/uid-data) · [DebugView](https://support.google.com/analytics/answer/7201382)
