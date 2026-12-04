export const LEGACY_WALL_ART_PRODUCTION_PARAGRAPH =
  '<p>For Render-Lab metal and canvas prints, production typically takes 2–4 business days before shipping. This is separate from carrier transit time and is an estimate, not a delivery guarantee.</p>';

export const LEGACY_WALL_ART_RATES_PARAGRAPH =
  "<p>For Render-Lab metal and canvas wall art, shipping rates are determined by the product's shipping profile and the delivery destination. Rates can differ by material, size, and other items in the order. Shipping charges and available delivery options are displayed at checkout before payment. We do not offer a universal flat shipping rate or automatic free-shipping threshold unless explicitly stated in a current promotion.</p>";

export const SHIPPING_PRODUCTION_AND_TRANSIT_HTML = `
<p><strong>Production, order handling, and carrier transit by product type</strong></p>
<ul>
  <li><strong>Metal wall art, stretched canvas prints, and matte art posters:</strong> Order handling and production are fulfilled through Gelato and typically take <strong>2–4 business days</strong> before carrier handoff. Standard U.S. carrier transit typically takes <strong>5–8 business days</strong> after production completes (<strong>7–12 business days</strong> estimated total delivery).</li>
  <li><strong>All-over-print fleece hoodies and apparel:</strong> Order handling and production are fulfilled through Subliminator and typically take <strong>2–7 business days</strong> for printing, cut-and-sew assembly, inspection, and dispatch preparation. Standard U.S. carrier transit typically takes <strong>6–9 business days</strong> after production completes (<strong>8–16 business days</strong> estimated total delivery).</li>
  <li><strong>U.S. remote areas (apparel):</strong> Shipments to Alaska, Hawaii, Puerto Rico, the U.S. Virgin Islands, and Guam typically take <strong>13–16 business days</strong> for carrier transit after production completes (<strong>15–23 business days</strong> estimated total delivery).</li>
</ul>
<p>All production, transit, and combined delivery windows are estimates rather than guaranteed delivery dates.</p>
`.trim();

export const SHIPPING_RATES_AND_GEOGRAPHY_HTML = `
<p>Shipping rates are determined by the product type, material or format, size, destination (including carrier differences for U.S. remote territories), and order composition. There is no universal flat shipping rate or automatic free-shipping threshold unless explicitly stated in an active promotion. Exact shipping methods and charges are displayed at checkout before payment.</p>
<p>Our primary launch market is the United States, including remote U.S. territories listed above where extended carrier transit and destination-based rates apply. International destinations are served only where supported by checkout options and may incur customs duties, import taxes, or brokerage fees.</p>
`.trim();

/**
 * Keep Shopify's verified policy structure intact while expanding incomplete
 * production/transit paragraphs to cover posters, apparel, and U.S. remote-area
 * shipping expectations consistently across PDP and policy views.
 */
export function alignShippingPolicy(body: string) {
  let updated = body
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

  if (
    updated === body &&
    /For Render-Lab metal and canvas prints/i.test(updated)
  ) {
    updated = `${updated}\n${SHIPPING_PRODUCTION_AND_TRANSIT_HTML}`;
  }

  return updated;
}
