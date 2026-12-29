# REFERENCE — GA4 through server GTM on Salla

Apply Master instructions first. Ask the user which event source the store uses before building: the Stape app's events or Salla's own events (Master instructions). Examples with `Order Completed`, `Product Added` or `0.*` are native fixtures only. Replace their source, trigger and all ecommerce accessors together for Stape.

Read the SERVER-SIDE FOUNDATION first. Settings below were read from a working build in December 2026.

## Web container

One Google tag for the stream, on Initialization:

```json
{
  "tagId": "{{EA - GA4 - measurement_id}}",
  "configSettingsTable": [
    {"parameter": "server_container_url", "parameterValue": "{{EA - Core - server_url}}"},
    {"parameter": "page_location",        "parameterValue": "{{EA - Core - clean_page_url}}"},
    {"parameter": "page_referrer",        "parameterValue": "{{EA - Core - clean_referrer}}"},
    {"parameter": "user_id",              "parameterValue": "{{EA - GA4 - user_id}}"},
    {"parameter": "user_properties",      "parameterValue": "{{EA - GA4 - user_properties}}"}
  ]
}
```

- `EA - Core - server_url` is the tagging server, a subdomain of the store.
- `user_id` uses the currently authenticated account only. Never reuse a restored ad identity. Use `gaUserId` in the Master helpers. Send actual null on logout and omit for a never-signed-in guest. [Google User-ID](https://developers.google.com/analytics/devguides/collection/ga4/user-id).
- Salla often reports the customer after Initialization. A second Google tag on the identity-ready trigger with `send_page_view: false` and `update: true` refreshes `user_id` without a second page view.
- Page and referrer URLs are cleaned of personal data but keep click IDs and `utm_*` (foundation section 8).
- GA4 event tags are unchanged: they inherit the route from the Google tag.

Purchase carries, besides the ecommerce parameters, two things for Google Ads that the server strips before GA4: `user_data` (user-provided data for enhanced conversions) and `ads_value`. See the Google Ads server-side reference.

## Server container

**Client `GA4`** (`gaaw_client`). Priority 0, below the Data Client's 10 (foundation 9.2):

```json
{
  "activateDefaultPaths": true,
  "cookieManagement": "server",
  "cookieName": "FPID",
  "cookieDomain": "auto",
  "cookiePath": "/",
  "cookieMaxAgeInSec": "63072000"
}
```

Server-managed `FPID` gives a first-party, HttpOnly client ID with a two-year life.

**Trigger** `EA - Trigger - GA4 - all`: Client Name = GA4 and x-ga-measurement_id matches the authorized stream. Test an unrelated stream as a negative control.

**Tag** `EA - GA4 - Forward` (`sgtmgaaw`) on that trigger. Verify the outgoing measurement ID and a single forward per event.

**Transformation** `EA - GA4 - Exclude customer and Ads-only data` (Exclude parameters), applied to `EA - GA4 - Forward` only:

```
user_data, email_address, phone_number, first_name, last_name, db, x-ga-db,
ads_value, ads_order_total, ads_discount, new_customer,
event_time, x-ga-event_time, x-ga-ep.event_time, x-ga-epn.event_time
```

It must list every customer key the web sends on GA4 hits. It applies to the GA4 tag only: never to the ad-platform tags, which need those fields (foundation section 9.4).

## Checks

| Check | Where | Pass |
|---|---|---|
| Route | Browser network panel | GA4 hits go to the tagging server, none directly to `google-analytics.com` |
| Claim | Server Preview | The `GA4` client claims each hit; `EA - GA4 - Forward` fires once per hit |
| No customer data | Outgoing GA4 request in server Preview | No email, phone, name, birth date; `uid` is a numeric customer ID or absent |
| One purchase | GA4 DebugView and a reload of the thank-you page | One `purchase` per order with `transaction_id` = order ID |
| One source | dataLayer | No `services::google_analytics.init` for the same measurement ID |
| Cookies | Response headers | `FPID` set by the server, two years |

[Server-side tagging for GA4](https://developers.google.com/tag-platform/tag-manager/server-side/send-data)
