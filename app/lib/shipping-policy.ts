export const LEGACY_WALL_ART_PRODUCTION_PARAGRAPH =
  '<p>For Render-Lab metal and canvas prints, production typically takes 2–4 business days before shipping. This is separate from carrier transit time and is an estimate, not a delivery guarantee.</p>';

export const LEGACY_WALL_ART_RATES_PARAGRAPH =
  "<p>For Render-Lab metal and canvas wall art, shipping rates are determined by the product's shipping profile and the delivery destination. Rates can differ by material, size, and other items in the order. Shipping charges and available delivery options are displayed at checkout before payment. We do not offer a universal flat shipping rate or automatic free-shipping threshold unless explicitly stated in a current promotion.</p>";

export const METAL_CANVAS_PRODUCTION_ESTIMATE =
  'Metal and canvas prints typically take 2–4 business days to produce before shipping.';
export const WALL_ART_SHIPPING_ESTIMATE =
  'Production and carrier transit estimates vary by product, destination and fulfillment conditions.';

const HOODIE_CONTIGUOUS_US_ESTIMATE =
  'Contiguous United States: 2–7 business days for production and 6–9 business days in transit (8–16 business days total).';
const HOODIE_ALASKA_HAWAII_ESTIMATE =
  'Alaska and Hawaii: 2–7 business days for production and 13–16 business days in transit (15–23 business days total).';
const HOODIE_EXPRESS_REQUIREMENT =
  'The supplier requires Express shipping for Puerto Rico, the U.S. Virgin Islands and Guam. Orders may be held until Express shipping is arranged. Contact Render-Lab before ordering to confirm availability and rates.';

export const HOODIE_DELIVERY_NOTE = `Made to order. Estimated delivery in business days. ${HOODIE_CONTIGUOUS_US_ESTIMATE} ${HOODIE_ALASKA_HAWAII_ESTIMATE} ${HOODIE_EXPRESS_REQUIREMENT}`;

export const SHIPPING_PRODUCTION_AND_TRANSIT_HTML = `
<p><strong>Production, order handling, and carrier transit by product type</strong></p>
<ul>
  <li><strong>Gelato wall art:</strong> ${METAL_CANVAS_PRODUCTION_ESTIMATE} ${WALL_ART_SHIPPING_ESTIMATE}</li>
  <li><strong>Subliminator fleece hoodies:</strong> ${HOODIE_CONTIGUOUS_US_ESTIMATE} ${HOODIE_ALASKA_HAWAII_ESTIMATE}</li>
  <li><strong>Express-only hoodie destinations:</strong> ${HOODIE_EXPRESS_REQUIREMENT}</li>
</ul>
<p>All production, transit, and combined delivery windows are estimates rather than guaranteed delivery dates.</p>
`.trim();

export const SHIPPING_RATES_AND_GEOGRAPHY_HTML = `
<p>Shipping rates are determined by the product type, material or format, size, destination (including carrier differences for U.S. remote territories), and order composition. There is no universal flat shipping rate or automatic free-shipping threshold unless explicitly stated in an active promotion. Exact shipping methods and charges are displayed at checkout before payment.</p>
<p>The primary market is the United States. Available shipping methods depend on the product and delivery address. International destinations are served where supported by checkout options and may incur customs duties, import taxes, or brokerage fees.</p>
`.trim();

/**
 * Keep Shopify's verified policy structure intact while expanding incomplete
 * production/transit paragraphs to cover posters, apparel, and U.S. remote-area
 * shipping expectations consistently across PDP and policy views.
 */
export function alignShippingPolicy(body: string) {
  return body
    .replace(
      LEGACY_WALL_ART_PRODUCTION_PARAGRAPH,
      SHIPPING_PRODUCTION_AND_TRANSIT_HTML,
    )
    .replace(
      LEGACY_WALL_ART_RATES_PARAGRAPH,
      SHIPPING_RATES_AND_GEOGRAPHY_HTML,
    )
    .replace(
      'Refund &amp; Return Policy',
      '<a href="/policies/refund-policy">Refund Policy</a>',
    );
}
