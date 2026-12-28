# REFERENCE — Google Ads through server GTM on Salla

Read the SERVER-SIDE FOUNDATION and the GA4 server-side reference first. Settings below were read from a working build in December 2026.

## Web container

The GA4 `purchase` event carries what the Ads tag needs:

| Parameter | Value |
|---|---|
| `transaction_id` | `{{EA - Core - salla_order_id}}` |
| `currency`, `value`, `items` | as the GA4 skill defines |
| `ads_value` | the conversion value on the store's Ads revenue basis |
| `user_data` | `{{EA - GA4 - user_provided_data}}` |
| `new_customer` | boolean when known, absent when unknown |

`EA - GA4 - user_provided_data` is a **User-Provided Data** variable, manual mode:

```json
{
  "mode": "MANUAL",
  "email": "{{EA - Core - customer_em}}",
  "phone_number": "{{EA - Core - customer_phone_e164}}"
}
```

- Phone is E.164 with the `+`. Google's normalisation differs from Meta's; never reuse a hash made for another platform. When only the stored identity is available (foundation 4.2), supply the stored `id_em` and `id_ph_e164` hashes through the variable's hashed fields.
- First name, last name, city, region, postal code and country may be added from the identity variable. Names may be sent plain or hashed; **city, region, postal code and country are never hashed**.
- There is no Ads conversion tag in the web container.

## Server container

**Triggers** (Custom, all with `Client Name` equals `GA4`):

| Trigger | Extra conditions |
|---|---|
| `EA - Trigger - GA4 - all` | — |
| `EA - Trigger - GA4 - purchase` | `Event Name` equals `purchase`; `transaction_id` matches `^\d+$`; `ads_value` matches `^\d+(\.\d+)?$`; `currency` matches `^[A-Z]{3}$`; `x-ga-measurement_id` equals the store's measurement ID typed as text |

The measurement ID condition is typed as text because the right side of a trigger condition is not evaluated as a variable.

**`EA - Google Ads - Conversion Linker`** (`sgtmadscl`), on `EA - Trigger - GA4 - all`, no parameters. It keeps the click cookies first-party on the tagging server.

**`EA - Google Ads - Purchase`** (`sgtmadsct`), on `EA - Trigger - GA4 - purchase`:

```json
{
  "conversionId": "{{EA - Google Ads - conversion_id}}",
  "conversionLabel": "{{EA - Google Ads - purchase_label}}",
  "conversionValue": "{{EA - ED - ads_value}}",
  "currencyCode": "{{EA - ED - currency}}",
  "enableConversionLinker": true,
  "enableNewCustomerReporting": true,
  "newCustomerDataSource": "CUSTOM",
  "awNewCustomer": "{{EA - Ads - new_customer_boolean}}",
  "enableProductReporting": true,
  "rdp": false
}
```

- The order ID and the user-provided data are taken from the GA4 hit (`transaction_id`, `user_data`). Confirm both in the outgoing request in server Preview; they are not parameters of the tag.
- `new_customer` must reach the tag as a real boolean. A strict converter variable turns the text `true` / `false` back into booleans and leaves anything else undefined.
- Secondary actions (begin checkout, view item) are separate tags with their own labels and `conversionValue` = `{{EA - ED - value}}`. They are **secondary** in the Ads account; Purchase is the only primary.

The GA4 forwarding tag's transformation removes `user_data`, `ads_value` and `new_customer` before GA4. It does not apply to the Ads tags.

## Checks

| Check | Where | Pass |
|---|---|---|
| Label belongs to the account | Google Ads → the conversion action's tag setup | Conversion ID and label match the ones in the container |
| Order ID | Outgoing Ads request in server Preview | Present and equal to the Salla order ID |
| User-provided data | Same request | Present for an identified buyer; phone in E.164 |
| One purchase | Thank-you page reload; Ads conversion diagnostics | One conversion per order |
| Value | Same request | The agreed basis, a number, with the order's currency |
| One source | dataLayer and web container | No `services::adwords.init` native tag on the same label; no web Ads purchase tag |
| Enhanced conversions | Ads → conversion action → diagnostics, some days later | Recording, with a match rate |

[Server setup and enhanced conversions](https://developers.google.com/tag-platform/tag-manager/server-side/ads-setup)
