# Master instructions for Salla tracking

Use this contract for Meta, TikTok, Snapchat, GA4 and Google Ads. It governs the source, ownership, routing and acceptance decisions in every workflow. Treat example tags, event names and dataLayer paths as fixtures. Verified destination requirements, permission boundaries and the store's observed schema constrain all examples. If evidence conflicts, stop that mapping and report the conflict.

## Start with the store

1. Read-only by default. Identify the store, live versions, workspaces, dataset IDs and existing integrations. Never publish. Keep tokens, order records and personal data out of reports and prompts.
2. Default to **Stape Conversion Tracking for Salla**. Check that ecommerce pushes are enabled, inspect suffix, user-data and webhook settings, and confirm which tool injects GTM. Load one snippet. A Stape loader alone does not prove Stape ecommerce events are active.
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
| Shipping | — | confirmed step* | — | — | — | add_shipping_info | — |
| Payment | add_payment_info | confirmed step* | AddPaymentInfo* | ADD_BILLING* | AddPaymentInfo* | add_payment_info | — |
| Purchase | purchase | Order Completed | Purchase | PURCHASE | Purchase | purchase | Purchase |
| Refund | webhook* | confirmed refund* | — | — | — | refund | adjustment* |
| Login | — | auth::logged.in* | — | LOGIN* | — | login | — |
| Sign-up | — | confirmed new account* | CompleteRegistration* | SIGN_UP* | CompleteRegistration* | sign_up | — |

- Confirmed steps, routes and webhooks are semantic labels, not literal GTM event names. The built-in Stape list above reflects the observed app version. Capture any additional store event or custom action in the same table before activation. For Search, Wishlist and Login record a verified native exception or leave disabled. LIST_VIEW and LOGIN are browser-only in the supplied Snap workflow. Additional social rows require explicit platform mappings and tests. An ID-less TikTok page stays browser-only.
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

**Advertising matching is ON by default** for eligible actions. Configure the mappings without asking whether to switch them on. Use the store's existing verified permission record per purpose and destination. This guide installs no banner or CMP. Saudi location alone does not authorize marketing with personal data. Check direct collection, permitted purposes and withdrawal against [Saudi PDPL, Article 26](https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL). Never synthesize a grant. A missing, stale or withdrawn permission blocks the affected processing. Keep a permitted non-personal route separate where supported.

| Destination | Required decision and check |
|---|---|
| Meta | Gate Pixel and CAPI separately, including automatic advanced matching. Test true, false, missing and withdrawal. Verify event_source_url and real browser UA. |
| Snap | Gate base, track, CAPI and cookies. Check the actual URL sent by the template for personal data. |
| TikTok | Gate Pixel, identify, Events API and enhancement. Check automatic reads of user_data, eventModel and tt_external_id. |
| GA4 | Respect analytics_storage and approved basic or advanced mode. No ad identity in analytics. Send actual null at logout, omit user_id for a never-signed-in guest. |
| Ads | Check ad_storage, ad_user_data and ad_personalization independently. Enable enhanced conversions for eligible accounts and confirmed buyers only. Test the primary conversion without EC too. |

Initialize Google defaults before tags and propagate updates. Keep the separate server permission check before cookie handling and each vendor dispatch. Decode only the documented signal format, require strict booleans for custom flags and reject text such as "false" and "denied". Verify the client cannot silently set cookies before the check. No automatic recovery after withdrawal. See [Google consent](https://developers.google.com/tag-platform/tag-manager/server-side/consent-mode) and [GTM consent API defaults](https://developers.google.com/tag-platform/tag-manager/templates/api#isconsentgranted).

### Identity resolution

See core/rules.js in the repository, also bundled in every skill and prompt. Use the bundled pure functions in a web Custom JavaScript variable, wrapping the relevant helper in `function() { /* helper here */ return matchCustomer({{EA - Core - verified_context}}); }`. Keep only verified fields for the destination. For GA4 call gaUserId independently. Never load these helpers as a remote script or put this context into a public dataLayer. Assemble it locally from permitted sources. The store adapter must establish each assertion. On the server repeat permission and subject checks against trusted records before forwarding. Never trust a browser-supplied verification flag. A URL parameter or an unverified push cannot assert permission or ownership.

- Build each context separately per permitted destination. Supply strict flags eventAllowed, matchAllowed, verified, withdrawn and conflict for this action. Use kind signed-in, signed-out or guest. Bind store, destination, home market, purchase, orderId, signedInId and confirmedId as appropriate. Enforce age and field restrictions before reading inputs. extraAllowed covers optional demographic/location fields only if each supplied field is allowed.
- Select the **person before fields**. For Stape use current user_data.customer_id, email_address, phone_number, first_name, last_name and country. Map to customerId, email, phone, firstName, lastName and country in order or profile. Verify each record independently against the authenticated account or order. For native sources join customer to the exact current order. Unrelated or unknown localStorage, stale global snapshots and guest tokens are never proof. Reject conflicting current identities. Never mix two purchases or two customers.
- Supply order.verified and order.orderId for purchases, plus order.customerId for known customers. A guest uses only the current verified guest order. A profile requires profile.verified and the same customerId. sourceEvent expects adapter-verified source, raw name and verified flag, plus a mapping of action, stape and native raw names. Bind IDs as strings without number coercion.
- **Continue advertising matching after logout only for the same independently confirmed customer.** Require current proof such as a store-verified transaction binding or a newly verified customer session, samePerson true and matching confirmedId. A cookie, IP, device or previous sign-in alone is insufficient. Expire session privileges at logout. Unconfirmed browsing gets no prior identity. GA4 logout remains null even when advertising proof exists.
- Prefer a short-lived server record. For an allowed same-person lookup, bind saved.valid to a verified record with matching customerId, store, destination, storageAllowed true and expiresAt in Unix milliseconds. Recheck current permission. Invalidate stale profiles and enhancement cookies on account change, conflict, expiry or withdrawal. Never copy a previous customer's fields into a guest order. Disable unscoped template restoration even when matching is on.
- Use a verified platform-specific pre-hashed fallback only when the source, owner, input normalization and tag support are proven. Never hash twice. Do not feed digests to the plain helper. Test synthetic known inputs. Send digits to Meta/Snap and E.164 with plus to TikTok/Google. Do not invent country, birthday, click ID or missing contact details.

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
| TikTok Pixel / Stape Events API | [4ec12fa](https://github.com/tiktok/gtm-template-pixel/blob/4ec12fa4f950ef1f829255007287ad26d40132a6/template.tpl) / [113d163](https://github.com/stape-io/tiktok-tag/blob/113d163b4b7a0b2a8825c0078befe6e7acc318c5/template.tpl) | Inspect automatic identify. Stape stape_2_1_3 supports enableEventEnhancement and _gtmeec-tt, including recovery of missing fields. Explicitly pin it off unless safe isolation is demonstrated. Check the emitted purchase name |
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
