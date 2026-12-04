import {loader, meta} from '~/routes/policies.$handle';
import {getReturnTermsParagraph} from '~/lib/return-policy';

describe('refund and return policy', () => {
  it('serves the proposed policy at the existing canonical route without Shopify data', async () => {
    const query = vi.fn();
    const data = await loader({
      params: {handle: 'refund-policy'},
      context: {storefront: {query}},
    } as never);

    expect(query).not.toHaveBeenCalled();
    expect(meta({data} as never)).toContainEqual({
      rel: 'canonical',
      tagName: 'link',
      href: 'https://render-lab.org/policies/refund-policy',
    });
    expect(data.policy.body).toContain('within 14 calendar days of confirmed delivery');
    expect(data.policy.body).toContain('You buy your own return postage for non-defective items');
    expect(data.policy.body).toContain('We charge no restocking fee');
    expect(data.policy.body).toContain('send the return address and mailing instructions privately');
    expect(data.policy.body).toContain('Do not mail your return to the fulfillment partner or to the sender address on the package');
    expect(data.policy.body).toContain('cover the return shipping cost');
    expect(data.policy.body).toContain('within 30 calendar days of delivery');
    expect(data.policy.body).toContain('within 5 business days after receiving the return');
    expect(data.policy.body).toContain('sooner if required by law');
    expect(data.policy.body).not.toMatch(/final sale/i);
  });

  it('removes the live Terms exclusion while preserving unrelated Terms and shipping policy text', async () => {
    const policy = {
      title: 'Terms of Service',
      handle: 'terms-of-service',
      body: '<p>Shipping, taxes, duties, and other charges are shown or calculated as applicable during checkout.</p><p>Because many products are made to order, they are generally not eligible for return or exchange solely because of change of mind, buyer preference, or an incorrect product option selected by the customer.</p><p>Nothing in these Terms limits rights that cannot legally be waived.</p>',
    };
    const shipping = {
      title: 'Shipping Policy',
      handle: 'shipping-policy',
      body: '<p>Shipping charges are displayed at checkout.</p>',
    };
    const query = vi.fn().mockResolvedValue({
      shop: {termsOfService: policy, shippingPolicy: shipping},
    });
    const context = {storefront: {query}};

    const terms = await loader({
      params: {handle: 'terms-of-service'},
      context,
    } as never);
    expect(terms.policy.body).toContain('href="/policies/refund-policy"');
    expect(terms.policy.body).not.toContain('generally not eligible for return');
    expect(terms.policy.body).toContain('Shipping, taxes, duties');
    expect(terms.policy.body).toContain('rights that cannot legally be waived');

    const checkoutTerms = getReturnTermsParagraph(
      'https://render-lab.org/policies/refund-policy',
    );
    expect(terms.policy.body.replace(
      'href="/policies/refund-policy"',
      'href="https://render-lab.org/policies/refund-policy"',
    )).toContain(checkoutTerms);

    const result = await loader({
      params: {handle: 'shipping-policy'},
      context,
    } as never);
    expect(result.policy).toEqual(shipping);
  });

  it('keeps the approved metal and canvas estimate and separates hoodie shipping by destination', async () => {
    const legacyShipping = {
      title: 'Shipping Policy',
      handle: 'shipping-policy',
      body: `<p>For Render-Lab metal and canvas prints, production typically takes 2–4 business days before shipping. This is separate from carrier transit time and is an estimate, not a delivery guarantee.</p><p>For Render-Lab metal and canvas wall art, shipping rates are determined by the product's shipping profile and the delivery destination. Rates can differ by material, size, and other items in the order. Shipping charges and available delivery options are displayed at checkout before payment. We do not offer a universal flat shipping rate or automatic free-shipping threshold unless explicitly stated in a current promotion.</p><p>Claims involving damaged, defective, incorrect, or lost orders are handled under our Refund &amp; Return Policy.</p>`,
    };
    const query = vi.fn().mockResolvedValue({shop: {shippingPolicy: legacyShipping}});
    const result = await loader({
      params: {handle: 'shipping-policy'},
      context: {storefront: {query}},
    } as never);

    expect(result.policy.body).toContain('2–4 business days');
    expect(result.policy.body).toContain('Production and carrier transit estimates vary by product, destination and fulfillment conditions.');
    expect(result.policy.body).not.toContain('5–8 business days');
    expect(result.policy.body).toContain('2–7 business days');
    expect(result.policy.body).toContain('Contiguous United States: 2–7 business days for production and 6–9 business days in transit (8–16 business days total).');
    expect(result.policy.body).toContain('Alaska and Hawaii: 2–7 business days for production and 13–16 business days in transit (15–23 business days total).');
    expect(result.policy.body).toContain('requires Express shipping for Puerto Rico, the U.S. Virgin Islands and Guam. Orders may be held until Express shipping is arranged.');
    expect(result.policy.body).toContain('estimates rather than guaranteed delivery dates');
    expect(result.policy.body).toContain('href="/policies/refund-policy"');
  });
});
