# GA4 through GTM for Salla

Read `master.md` first (embedded in a pasted prompt). Its event-source question, matrix and identity rules govern this workflow. Ask the user which event source the store uses before anything else. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

Set up GA4 for a Salla store in an unpublished workspace. Read the reference before starting. For audit-only requests skip all writes and use Preview.

## Inputs

- Authorized store URL, GTM account, web container and workspace
- GA4 property, stream, G- measurement ID and checkout domains
- Delivery route and, for server delivery, the server container, tagging URL and workspace
- Approved actions, consent policy, store currency, catalog key and test checkout method

Resolve inputs from the approved brief and verified configuration. Stop on an account mismatch. Ask for missing decisions. Never request credentials in chat.

Confirm whether a separate gross order total is needed. Preserve the standard GA4 value. Record the agreed treatment of tax, shipping, COD fees and discounts.

## Workflow

1. Capture a read-only baseline of existing tags, variables, triggers, duplicates and routes. Check live Salla pushes using a safe test session. Never export personal data.
2. Use the authorized draft workspace. Only create one if the build calls for it. Reuse matching EA - Core variables and exact case-sensitive EA - Trigger - <Salla event> (`::` written as a space) triggers after checking conditions and types. Use EA - GA4 for the platform folder and tag prefix. Put destination IDs in constants. Record the source, trigger and purpose in notes. Leave existing unrelated assets untouched.
3. Apply the reference event and field mappings. Set consent defaults before measurement and propagate updates to the server. Check analytics_storage, ad_storage, ad_user_data and ad_personalization against the approved policy. Distinguish basic blocking from advanced cookieless pings. If unknown, keep the affected build blocked.
4. Compile the drafts, then connect Preview. Trigger each action once and wait at least two seconds. Compare the current push, variables, firing conditions, Network, server requests, outgoing vendor payload and platform diagnostics. Include a negative control, a second intentional action, a reload and denied consent. Only use an approved test purchase.
5. Report created and reused entities, test evidence per event, unverified stages and blockers. Never publish, create a version, alter account goals or place a live order.

[Consent in server GTM](https://developers.google.com/tag-platform/tag-manager/server-side/consent-mode) · [Preview](https://developers.google.com/tag-platform/tag-manager/server-side/debug)

---

# Master instructions for Salla tracking

Use this contract for Meta, TikTok, Snapchat, GA4 and Google Ads. It governs the source, ownership, routing and acceptance decisions in every workflow. Treat example tags, event names and dataLayer paths as fixtures. Verified destination requirements, permission boundaries and the store's observed schema constrain all examples. If evidence conflicts, stop that mapping and report the conflict.

## Start with the store

1. Read-only by default. Identify the store, live versions, workspaces, dataset IDs and existing integrations. Never publish. Keep tokens, order records and personal data out of reports and prompts.
2. **Ask the user first which event source this store uses**, and wait for the answer: the ecommerce events of the app *Stape Conversion Tracking for Salla*, or Salla's own events (native Salla / GTM app). Do not pick one for them. The answer selects the source column of the matrix for the whole build. For Stape, check that ecommerce pushes are enabled, inspect suffix, user-data and webhook settings, and confirm which tool injects GTM. Load one snippet. A Stape loader alone does not prove Stape ecommerce events are active.
3. Select exactly one producer per action and document every exception. Use the native Salla/GTM-app column only after observing that schema. If the selected source is absent, mark the event BLOCKED or out of scope. No silent fallback, broad regex or pairing of two purchase pushes. The web references' native event tables and `0.*` expressions apply only to native builds.
4. Record time zone, sale/payment policy, feed ID, currency, discount treatment and Ads revenue basis. Resolve ownership and permitted purposes before building any user-data variable. For builds edit an authorized draft and validate in isolation. For audits use the existing audit/README.md without writes.

## Event mapping matrix

The source columns contain candidate raw pushes. A dash means no default. An asterisk requires an observed success condition or explicit opt-in. Use the exact suffix once for Stape ecommerce events when decoration is enabled, for example `purchase_stape`. Never decorate platform event names. Pages use a separate route trigger. Social columns are intended destination names. Verify actual template support.

| Action | Stape base | Native Salla / GTM app | Meta | Snap | TikTok | GA4 | Ads action |
|---|---|---|---|---|---|---|---|
| Page | route | route | PageView | PAGE_VIEW | PageView* | page_view | — |
| List | view_collection | impressions | — | LIST_VIEW* | — | view_item_list | — |
| Select product | — | click* | — | — | — | select_item | — |
| Product | view_item | Product Viewed | ViewContent | VIEW_CONTENT | ViewContent | view_item | View item* |
| Search | — | Products Searched | Search | SEARCH | Search | search | — |
| Wishlist | — | Product Added to Wishlist* | AddToWishlist | ADD_TO_WISHLIST | AddToWishlist | add_to_wishlist | — |
| Cart view | view_cart | cart page* | — | — | — | view_cart | — |
| Add | add_to_cart | Product Added | AddToCart | ADD_CART | AddToCart | add_to_cart | — |
| Remove | remove_from_cart | removedFromCart* | — | — | — | remove_from_cart | — |
| Checkout | begin_checkout | checkout::started* | InitiateCheckout | START_CHECKOUT | InitiateCheckout | begin_checkout | Begin checkout* |
| Coupon | — | Coupon Applied* | — | — | — | apply_coupon | — |
| Receipt product click | — | Product Clicked* | — | — | — | click_on_upselling_product | — |
| Purchase | purchase | Order Completed | Purchase | PURCHASE | Purchase | purchase | Purchase |
| Refund | webhook* | confirmed refund* | — | — | — | refund | adjustment* |
| Login | — | auth::logged.in* | — | LOGIN* | — | login | — |
| Sign-up | — | confirmed new account* | CompleteRegistration* | SIGN_UP* | CompleteRegistration* | sign_up | — |

- Confirmed steps, routes and webhooks are semantic labels, not literal GTM event names. The built-in Stape list above reflects the observed app version. Capture any additional store event or custom action in the same table before activation. Search, Wishlist and Login are **always built**, from Salla's own events, on both sources: the Stape app has no event for them. Keep the success condition on Wishlist and Login. LIST_VIEW and LOGIN are browser-only in the supplied Snap workflow. Additional social rows require explicit platform mappings and tests. An ID-less TikTok page stays browser-only.
- **Never build a tag for a step inside Salla's checkout page**: no `add_shipping_info`, `add_payment_info`, AddPaymentInfo or ADD_BILLING. GTM does not run there, so the event would never fire or would count a fraction of orders. Report the payment method and free shipping as parameters of `purchase` (GA4 reference, *Discounts, coupons and free shipping*).
- `Coupon Applied` is sent on both sources, with `success: true` only. It covers coupons entered in the cart, not on the checkout page.
- `click_on_upselling_product` is sent on both sources, on the thank-you page only (GA4 reference, *Product clicks on the receipt page*).
- If raw names overlap, prefer Stape decoration. With decoration off, require proof of the emitter and current-push structure. A stale merged ecommerce object is not proof. Never infer a checkout from cart contents alone. Ignore failed operations. Deduplicate bundle notifications by action, not by product ID.
- Stape adapter uses the current message's `ecommerce.transaction_id`, `currency`, `value`, `tax`, `shipping` and `items[].item_id/item_name/price/quantity` **under ecommerce**. Read as a snapshot with Data Layer Variable v1 on the whole object or a verified equivalent. Bind EA - Core order ID to that transaction string. For native only, use verified `0.order_id`, `0.products`, `0.prices.*` and `0.id`. Keep leading zeroes. Match internal ID vs reference number to the webhook on a real test receipt.
- Map item_id to the feed key, preserving variants. GA4 items keep item_id, price and quantity. Meta and Snap contents use id, item_price and quantity. TikTok uses content_id, price and quantity. Send string ID arrays and sum quantities for item counts. Derive cart changes from the action delta. Validate money as finite numbers, preserve a real zero and apply each discount once. GA4 value is net merchandise. Tax and shipping are separate. Use ads_value for a distinct Ads basis. The store must verify whether ecommerce.value includes charges before assigning either amount.
- [Stape configuration](https://stape.io/helpdesk/documentation/how-to-set-up-salla-app-for-sgtm) · [Stape diagnostics](https://stape.io/helpdesk/documentation/salla-app-troubleshooting) · [Twilight React](https://docs.salla.dev/twilight/react/hooks/use-gtm) · [Salla device events](https://docs.salla.dev/1804461m0).

### Applying the Stape adapter

- Verify the event in Web Preview. For example, the Stape purchase trigger listens to exactly `purchase_stape` when decorated or `purchase` when undecorated. For native triggers write `::` as a space only in the GTM display name. Preserve the actual filter, e.g. `checkout::started`.
- Use the bundled `sourceEvent` with an adapter-set `msg.source`, `msg.name` from the current GTM event and `msg.verified` after producer and success checks. For the purchase example bundle `sourceEvent`, `orderKey` and `stapePurchase` in one GTM variable. Supply config `{source:'stape', decorated:true, store:'demo', adsBasis:'paid'}` using observed settings. Never trust a source flag supplied by an unverified client.
- Supply a verified receipt snapshot with string id, eligible and reconciled booleans, currency, minorDigits (0/2/3), net, paidTotal and sourceBasis (net or paid). Example for two units at 98 SAR with 7 shipping: net 196, paidTotal 203. Reconcile discounts into unit prices first. The helper expects feed IDs as strings. Adapt verified numeric IDs to strings upstream. An undefined result blocks that mapping and requires an investigation. Preserve a separate permitted order fallback if the browser lacks a receipt.
- Project only the destination's fields from the result. GA4 gets items, value, currency and transaction_id, with verified shipping and tax mapped separately. Ads uses ads_value. For social platforms select the approved value basis and supply the verified feed content_type separately. Do not send the entire result object. Use the Stape identity mapping below, separately from commerce.
- For non-purchase actions use the exact matrix row, the current items or verified change in units and a fresh action ID shared by the pair. Never pass a stale receipt or fire a second trigger to enrich an action.

## Customer matching and permission

**Advertising matching is ON by default, on every event** — page views, product views, add to cart, checkout and purchase — for every visitor the store has identified, now or on an earlier visit. Configure the mappings without asking whether to switch them on. The goal is match quality: a customer identified once stays identified on later events in the same browser.

No permission record is required to build or to send. Tags fire without a consent condition by default. This guide installs no banner or CMP. When the store owner asks for consent handling, or the store already runs a consent banner, gate the tags and the server tags on its signals as a separate, explicit task: Google `ad_storage`, `ad_user_data`, `ad_personalization` and `analytics_storage`, and each social tag's own consent setting. Otherwise leave the consent settings at "not set" and `adStorageConsent` at `optional`.

Two limits always hold, with or without consent handling:

- GA4 never receives advertising identity. `user_id` is the signed-in Salla customer ID only; send an actual null at logout and omit it for a guest who never signed in.
- Never send payment data, the full name, a shipping contact or a guest session token as an ID.

### Identity resolution

`EA - Core - customer` is the one identity variable for every platform and both transports. Build it as `server-side-core/foundation.md` section 3 describes: it takes each field from the first source that has a valid value, in order — Salla's purchase push, `twilight::init`, the Stape app's `user_data`, `salla.config`, `window.stapeGtm`, `localStorage.user`, then the stored identity. A guest flag in the dataLayer never blocks the other sources.

- **Identity is remembered.** Every Data Tag stores the cleaned customer in the `stape` cookie (`store: cookies`), the Data Client keeps `prolongCookies` on, and the identity variable falls back to the stored values. Server-side Event Enhancement stays ON for the Stape Facebook tag (`_gtmeec`) and the Stape TikTok tag (`_gtmeec-tt`). Foundation section 4.
- **Never mix two customers.** When the signed-in customer ID on the page differs from the stored one, the page's customer wins for every field and the stored identity is dropped and then overwritten.
- On the Stape source the current event's `user_data` (customer_id, email_address, phone_number, first_name, last_name, country) is the first choice for that event; the other sources fill what it lacks.
- Send digits to Meta and Snap and E.164 with the plus to TikTok and Google. Never hash twice. Do not invent a country, a birthday, a click ID or missing contact details.
- Location: the customer's own city, region and postal code when a source has them, otherwise the Stape GEO request headers. Foundation section 6.
- `matchCustomer` in core/rules.js is a stricter, verified-context variant kept for a store whose owner asks for it. It is not the default. `sourceEvent`, `orderKey` and `stapePurchase` apply as described above.

## Delivery and testing

For paired social events share the event ID and destination event name across channels. Give each new action a distinct ID and preserve it for retries. For Purchase use the stable order string. A server-only verified sale may lack a browser twin. Google uses one forwarding path per GA4 stream and one intended Ads conversion per action. Check imports and direct conversions independently.

For webhooks authenticate the original request or the verified intermediary, resolve the store and match the order before dispatch. Creation is not settlement. Track COD, pending transfer, payment updates, refunds and cancellations separately. Use orderKey for a **local** atomic claim per store, destination, action and order. Reject invalid keys, scope partial refunds by their own IDs and never send the internal key as a platform ID. Save pending, accepted, retryable failure and uncertain responses separately. Confirm acceptance before marking success. Reconcile timeouts before retrying. Preserve the original occurrence time. [Webhooks](https://docs.salla.dev/webhooks) · [Transactions](https://docs.salla.dev/transactions/list).

Inspect incoming message, trigger, server client, transformations, outgoing request, response and platform receipt. Run synthetic cases for consent, late profile, same-person logout, switched account, guest, duplicate push, retry, discount, reload and absent thank-you page. Separate event correctness, delivery and order reconciliation. PASS requires evidence. Use FAIL, BLOCKED or UNTESTED otherwise. Test only isolated authorized destinations. Use audit/README.md for the full evidence procedure. Never publish from these instructions.

## Template compatibility

Record installed template owner, internal ID, commit/export fingerprint, verification date and observed fields for each container. These are comparison snapshots, not claims about the installed versions. Read the installed template before binding fields. Rerun the tests on version change or when a field is absent.

| Component | Source snapshot | Verify on this build |
|---|---|---|
| Stape Data Tag / Data Client | [4eb1b4a](https://github.com/stape-io/data-tag/blob/4eb1b4a9570d079030d5ed2829da6351f3c0fe85/template.tpl) / [e97d255](https://github.com/stape-io/data-client/blob/e97d25533bc6886674fed86d0ed77199212a4bc8/template.tpl) | POST /data, exact top-level vs nested fields, permitted cookies only, true zero and webhook IP handling |
| Meta Pixel / Stape CAPI | [457a9e0](https://github.com/meta/GoogleTagManager-WebTemplate-For-FacebookPixel/blob/457a9e0c6d0a2288375e33a49f61756257158e63/template.tpl) / [6147c12](https://github.com/stape-io/facebook-tag/blob/6147c12513adb496f2c5d04ee4fb523fb4cf3020/template.tpl) | Boolean permission, eventID vs event_id, country mapping and empty overrides after enhancement |
| Snap Pixel / Stape / Snap CAPI | [9a359bc](https://github.com/Snapchat/snapchat-google-tag-manager/blob/9a359bcdb710cf9052e514ee8044e491844676d2/template.tpl) / [053cb6f](https://github.com/stape-io/snapchat-tag/blob/053cb6f84f5e26aa738e2a9aa6bc1482827febea/template.tpl) / [f6038f6](https://github.com/Snapchat/capi-google-tag-manager-serverside-tag/blob/f6038f6061c03eafd35213676be81c1ae1ac0a92/template.tpl) | Direct client_dedup_id, transaction_id → custom_data.order_id, manual ph digits, actual /events/validate endpoint |
| TikTok Pixel / Stape Events API | [4ec12fa](https://github.com/tiktok/gtm-template-pixel/blob/4ec12fa4f950ef1f829255007287ad26d40132a6/template.tpl) / [113d163](https://github.com/stape-io/tiktok-tag/blob/113d163b4b7a0b2a8825c0078befe6e7acc318c5/template.tpl) | Inspect automatic identify. Stape stape_2_1_3 supports enableEventEnhancement and _gtmeec-tt, including recovery of missing fields. Keep it on (foundation 4.3). Check the emitted purchase name |
| Google built-ins | [GA4](https://developers.google.com/tag-platform/learn/sst-fundamentals/5-sst-setup-analytics) / [Ads](https://developers.google.com/tag-platform/tag-manager/server-side/ads-setup) | Managed versions. Record container versions and date. Verify one forwarding route, stream filter, linker, action label and transaction_id. Check encrypted Ads transport using diagnostics |

### Offline checks

At repository root run `python3 scripts/sync-foundation.py --check` and `node --test tests/*.test.js`. Only the full repository contains the test runner. Treat a missing runner in a standalone prompt as unavailable evidence. Reconcile real eligible orders after release even when every offline test passes.

## Shared helper implementations

```js
// Pure GTM-compatible helpers. Inputs are snapshots prepared by the store adapter.
// No automatic reads from cookies, localStorage, a merged dataLayer or the DOM.
function matchCustomer(ctx) {
  if (!ctx || ctx.eventAllowed !== true || ctx.matchAllowed !== true ||
      ctx.withdrawn !== false || ctx.conflict !== false || ctx.verified !== true) return {};
  function clean(v) {
    if (typeof v !== 'string' && typeof v !== 'number') return '';
    var t = String(v).trim();
    return /^(null|undefined|nan|axioserror)$/i.test(t) || /^[a-f0-9]{64}$/i.test(t) ? '' : t;
  }
  function id(v) {
    return typeof v === 'string' && /^[1-9][0-9]{0,15}$/.test(v) ? v : '';
  }
  function personName(v) {
    return clean(v).toLowerCase().replace(/[!"#$%&'()*+,./:;<=>?@[\]^_{}~|،؛؟ـ–-]/g, '').replace(/\s+/g, ' ').trim();
  }
  function date(v) {
    var m = /^(\d{4})-?(\d{2})-?(\d{2})(?:[T ].*)?$/.exec(clean(v && v.date || v));
    if (!m || +m[1] < 1900) return '';
    var d = new Date(Date.UTC(+m[1], +m[2]-1, +m[3]));
    return d.getUTCFullYear() === +m[1] && d.getUTCMonth()+1 === +m[2] &&
      d.getUTCDate() === +m[3] && d.getTime() <= Date.now() ? m[1]+m[2]+m[3] : '';
  }
  function phone(v, country) {
    var x = clean(v).replace(/[٠-٩۰-۹]/g, function(c) { return c.charCodeAt(0) % 16; });
    if (!/^\+?[0-9() .-]+$/.test(x)) return '';
    var d = x.replace(/\D/g, '').replace(/^00/, '');
    if (/^0?5\d{8}$/.test(d)) {
      var prefix = country === 'sa' ? '966' : country === 'ae' ? '971' : '';
      if (!prefix || /^(\+|00)/.test(x)) return '';
      d = prefix + d.slice(-9);
    }
    d = d.replace(/^9660(5\d{8})$/, '966$1');
    if (!/^[1-9]\d{10,14}$/.test(d) || (/^(966|971)/.test(d) && !/^(966|971)5\d{8}$/.test(d))) return '';
    return d;
  }
  var account = id(ctx.signedInId), order = clean(ctx.orderId), subject = id(ctx.confirmedId);
  var orderRow = ctx.order || {}, profile = ctx.profile || {}, saved = ctx.saved || {};
  if ((ctx.signedInId && !account) || (ctx.confirmedId && !subject)) return {};
  if (account && subject && account !== subject) return {};
  if (ctx.kind === 'signed-in') {
    if (!account) return {};
    subject = account;
  } else if (ctx.kind === 'signed-out') {
    if (account || !subject || ctx.samePerson !== true) return {};
  } else if (ctx.kind === 'guest') {
    if (account || subject || !order || orderRow.customerId) return {};
  } else return {};
  if (ctx.purchase === true && !order) return {};
  var rows = [];
  if (order && orderRow.verified === true && orderRow.orderId === order) {
    if (subject && id(orderRow.customerId) !== subject) return {};
    rows.push(orderRow);
  } else if (ctx.purchase === true || order) return {};
  if (subject && profile.verified === true && id(profile.customerId) === subject) rows.push(profile);
  if (subject && ctx.storageAllowed === true && saved.valid === true &&
      id(saved.customerId) === subject && typeof saved.expiresAt === 'number' &&
      saved.expiresAt > Date.now() && saved.store === ctx.store && clean(ctx.store) &&
      saved.destination === ctx.destination && clean(ctx.destination)) rows.push(saved);
  function first(field, format) {
    for (var i = 0; i < rows.length; i++) {
      var value = format(rows[i][field]);
      if (value) return value;
    }
    return '';
  }
  function cc(v) { v = clean(v).toLowerCase(); return /^[a-z]{2}$/.test(v) ? v : ''; }
  var country = first('country', cc), out = {};
  function put(key, v) { if (v) out[key] = v; }
  put('external_id', subject);
  put('em', first('email', function(v) {
    v = clean(v).toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : '';
  }));
  put('ph', first('phone', function(v) { return phone(v, country || cc(ctx.home)); }));
  if (out.ph) out.phone_e164 = '+' + out.ph;
  put('fn', first('firstName', personName));
  put('ln', first('lastName', personName));
  put('country', country);
  if (ctx.extraAllowed === true) {
    put('db', first('birthday', date));
    put('ge', first('gender', function(v) {
      v = clean(v).toLowerCase();
      return /^(m|male)$/.test(v) ? 'm' : /^(f|female)$/.test(v) ? 'f' : '';
    }));
    put('ct', first('city', clean));
    put('st', first('region', clean));
    put('zp', first('postalCode', clean));
  }
  return out;
}

function gaUserId(state, verifiedAccount) {
  if (state === 'logout') return null;
  if (state === 'signed-in' && typeof verifiedAccount === 'string' && /^[1-9]\d{0,15}$/.test(verifiedAccount)) return verifiedAccount;
  return undefined;
}

function sourceEvent(cfg, msg, mapping) {
  if (!cfg || !msg || !mapping || msg.source !== cfg.source || !msg.name) return;
  if (cfg.source !== 'stape' && cfg.source !== 'native') return;
  if (cfg.source === 'stape' && typeof cfg.decorated !== 'boolean') return;
  var expected = mapping[cfg.source];
  if (!expected || typeof expected !== 'string') return;
  if (cfg.source === 'stape' && cfg.decorated) expected += '_stape';
  if (msg.name === expected && msg.verified === true) return mapping.action;
}

function orderKey(store, destination, action, order) {
  var parts = [store, destination, action, order];
  for (var i = 0; i < parts.length; i++) {
    if (typeof parts[i] !== 'string' || !/^[a-zA-Z0-9_.-]{1,64}$/.test(parts[i]) ||
        /^(null|undefined|nan)$/i.test(parts[i])) return;
  }
  return parts.join(':');
}

// Purchases only. The store adapter independently reconciles receipt components.
// Use after source verification, on a snapshot of the current ecommerce message.
function stapePurchase(config, msg, receipt) {
  if (sourceEvent(config, msg, {action:'purchase', stape:'purchase'}) !== 'purchase' ||
      !receipt || receipt.eligible !== true || receipt.reconciled !== true) return;
  var ec = msg.ecommerce;
  if (!ec || !orderKey(config.store, 'receipt', 'purchase', ec.transaction_id) ||
      ec.transaction_id !== receipt.id || ec.currency !== receipt.currency ||
      !/^[A-Z]{3}$/.test(ec.currency) || !Array.isArray(ec.items) || !ec.items.length) return;
  var scale = receipt.minorDigits;
  if (scale !== 0 && scale !== 2 && scale !== 3) return;
  var factor = Math.pow(10, scale);
  function minor(v) {
    if (typeof v !== 'number' && typeof v !== 'string') return;
    if (!/^\d+(\.\d+)?$/.test(String(v))) return;
    var n = Number(v) * factor;
    if (n <= 9007199254740991 && Math.abs(n - Math.round(n)) < 0.000001) return Math.round(n);
  }
  var paid = minor(receipt.paidTotal), net = minor(receipt.net), observed = minor(ec.value);
  if (paid === undefined || net === undefined || observed === undefined ||
      (receipt.sourceBasis !== 'net' && receipt.sourceBasis !== 'paid') ||
      observed !== (receipt.sourceBasis === 'paid' ? paid : net) ||
      (config.adsBasis !== 'net' && config.adsBasis !== 'paid')) return;
  var ids = [], items = [], contents = [], tt = [], total = 0, units = 0;
  for (var i = 0; i < ec.items.length; i++) {
    var x = ec.items[i];
    if (!x || typeof x.item_id !== 'string' || !x.item_id.trim() ||
        !/^[1-9]\d*$/.test(String(x.quantity)) ||
        (typeof x.quantity !== 'number' && typeof x.quantity !== 'string')) return;
    var price = minor(x.price), qty = Number(x.quantity);
    if (price === undefined || !isFinite(qty) || units + qty > 9007199254740991) return;
    total += price * qty;
    units += qty;
    ids.push(x.item_id);
    items.push({item_id:x.item_id, price:price/factor, quantity:qty});
    contents.push({id:x.item_id, item_price:price/factor, quantity:qty});
    tt.push({content_id:x.item_id, price:price/factor, quantity:qty});
  }
  if (total !== net) return;
  return {transaction_id:receipt.id, event_id:receipt.id, currency:ec.currency,
    value:net/factor, ads_value:(config.adsBasis === 'paid' ? paid : net)/factor,
    content_ids:ids, num_items:units, items:items, contents:contents, tt_contents:tt};
}
```

---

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
