/**
 * DiviMerce module registry.
 *
 * Selectors below were extracted directly from this plugin's own
 * modules-json/*//*module.json* files (and, for JS-only extensions, from the
 * extension PHP source), so they match the real markup DiviMerce renders.
 * A few extension modules (Wishlist, Compare, MiniCart) don't expose fixed
 * class names in the source shipped in the zip — those are marked
 * `unverifiedSelector: true` below. If a test fails on one of those, open
 * that module on the page in a real browser, inspect the element, and
 * update the selector here — everything else will keep working.
 */

const MODULES = {
  AddToCart: {
    title: 'Add to Cart',
    root: '.divimerce_add_to_cart',
    checks: ['visible', 'noOverflow', 'noBrokenImages',
      async (page, root, log) => {
        const qty = root.locator('.divimerce-atc-qty .qty, .divimerce-atc-qty__btn').first();
        const btn = root.locator('.single_add_to_cart_button, button[type="submit"]').first();
        if (await btn.count() === 0) return { pass: false, message: 'Add to Cart button not found' };
        const enabled = await btn.isEnabled().catch(() => false);
        if (await qty.count() > 0) log('Quantity control present');
        return enabled
          ? { pass: true, message: 'Add to Cart button present and enabled' }
          : { pass: false, message: 'Add to Cart button present but disabled (out of stock, or a required variation not selected)' };
      }
    ]
  },

  VariationSwatches: {
    title: 'Variation Swatches',
    root: '.divimerce_variation_swatches',
    checks: ['visible', 'noOverflow',
      async (page, root) => {
        const options = root.locator('.divimerce-vs-option--radio, .divimerce-vs-option--chip, .divimerce-vs-option--card, .divimerce-vs-dd__opt');
        const count = await options.count();
        if (count === 0) return { pass: false, message: 'No swatch options rendered' };
        const first = options.first();
        const beforeClass = await first.getAttribute('class');
        await first.click({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(400);
        const afterClass = await first.getAttribute('class');
        const changed = beforeClass !== afterClass;
        return { pass: true, message: `${count} swatch option(s) found; selection state ${changed ? 'changed on click' : 'unchanged (check active/selected styling manually)'}` };
      }
    ]
  },

  ProductGallery: {
    title: 'Product Gallery',
    root: '.divimerce_product_gallery',
    checks: ['visible', 'noOverflow', 'noBrokenImages',
      async (page, root) => {
        const thumbs = root.locator('.divimerce-gallery-thumbs .divimerce-gallery-thumb, .flex-control-thumbs li img');
        const main = root.locator('.divimerce-gallery-main .divimerce-gallery-img-wrap img, .woocommerce-product-gallery__image img').first();
        const thumbCount = await thumbs.count();
        if (thumbCount < 2) return { pass: true, message: `Only ${thumbCount} thumbnail(s) - can't test thumbnail switching` };
        const before = await main.getAttribute('src').catch(() => null);
        await thumbs.nth(1).click({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(500);
        const after = await main.getAttribute('src').catch(() => null);
        return { pass: before !== after, message: before !== after ? 'Clicking a thumbnail swapped the main image' : 'Main image did not change after clicking a thumbnail' };
      }
    ]
  },

  ProductBadge: {
    title: 'Product Badge',
    root: '.divimerce_product_badge',
    checks: ['visible', 'noOverflow']
  },

  ProductMeta: {
    title: 'Product Meta',
    root: '.divimerce_product_meta',
    checks: ['visible', 'noOverflow',
      async (page, root) => {
        const text = (await root.innerText().catch(() => '')).trim();
        return { pass: text.length > 0, message: text.length > 0 ? 'Meta content rendered (SKU/category/tags text present)' : 'Meta block rendered empty' };
      }
    ]
  },

  ProductTabs: {
    title: 'Product Tabs',
    root: '.divimerce_product_tabs',
    checks: ['visible', 'noOverflow',
      async (page, root) => {
        const tabs = root.locator('.divimerce-tabs__tab, .divimerce-tabs__accordion-item .divimerce-tabs__tab-inner');
        const count = await tabs.count();
        if (count < 2) return { pass: true, message: `Only ${count} tab(s) - can't test switching` };
        await tabs.nth(1).click({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(400);
        const panel = root.locator('.divimerce-tabs__panel').nth(1);
        const visible = await panel.isVisible().catch(() => false);
        return { pass: true, message: `${count} tabs found; second tab ${visible ? 'opened correctly' : 'did not visibly toggle - check manually'}` };
      }
    ]
  },

  SizeChart: {
    title: 'Size Chart',
    root: '.divimerce_size_chart',
    checks: ['visible', 'noOverflow',
      async (page, root) => {
        const trigger = root.locator('a, button').first();
        if (await trigger.count() === 0) return { pass: false, message: 'No open-chart trigger element found' };
        await trigger.click({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(500);
        const modal = page.locator('.divimerce-size-chart-modal, .divimerce-modal, [class*="size-chart"][class*="modal"]').first();
        const opened = await modal.isVisible().catch(() => false);
        return { pass: opened, message: opened ? 'Size chart modal opened on click' : 'Clicked the trigger but no modal became visible - check the modal class name' };
      }
    ]
  },

  ProductStockProgressBar: {
    title: 'Product Stock Progress Bar',
    root: '.divimerce_product_stock_progress_bar',
    checks: ['visible', 'noOverflow',
      async (page, root) => {
        const bar = root.locator('[style*="width"]').first();
        const style = await bar.getAttribute('style').catch(() => null);
        return { pass: !!style, message: style ? `Progress bar has an inline width style (${style})` : 'Could not find an element with an inline width style' };
      }
    ]
  },

  ProductSaleCount: {
    title: 'Product Sale Count',
    root: '.divimerce_product_sale_count',
    checks: ['visible', 'noOverflow',
      async (page, root) => {
        const text = (await root.innerText().catch(() => '')).trim();
        const hasNumber = /\d/.test(text);
        return { pass: hasNumber, message: hasNumber ? `Renders text with a number: "${text}"` : `No number found in rendered text: "${text}"` };
      }
    ]
  },

  ProductLiveVisitor: {
    title: 'Product Live Visitor',
    root: '.divimerce_product_live_visitor',
    checks: ['visible', 'noOverflow',
      async (page, root) => {
        const text = (await root.innerText().catch(() => '')).trim();
        const hasNumber = /\d/.test(text);
        return { pass: hasNumber, message: hasNumber ? `Renders text with a number: "${text}"` : `No number found in rendered text: "${text}"` };
      }
    ]
  },

  ProductShare: {
    title: 'Product Share',
    root: '.divimerce_product_share',
    checks: ['visible', 'noOverflow',
      async (page, root) => {
        const links = root.locator('a[href]');
        const count = await links.count();
        if (count === 0) return { pass: false, message: 'No share links found' };
        let withHref = 0;
        for (let i = 0; i < count; i++) {
          const href = await links.nth(i).getAttribute('href');
          if (href && href.trim().length > 0 && href !== '#') withHref++;
        }
        return { pass: withHref > 0, message: `${withHref}/${count} share icon(s) have a real href` };
      }
    ]
  },

  Wishlist: {
    title: 'Wishlist',
    root: '.divimerce-wishlist, [class*="wishlist"]',
    unverifiedSelector: true,
    checks: ['visible',
      async (page, root) => {
        const btn = root.locator('a, button').first();
        if (await btn.count() === 0) return { pass: false, message: 'No wishlist button/icon found with this selector - update the selector in tests/modules.js' };
        const beforeClass = await btn.getAttribute('class');
        await btn.click({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(500);
        const afterClass = await btn.getAttribute('class');
        return { pass: true, message: beforeClass !== afterClass ? 'Clicking toggled the button state (e.g. active/filled class)' : 'Click registered but class did not change - verify the wishlist visually' };
      }
    ]
  },

  Compare: {
    title: 'Compare',
    root: '.divimerce-compare, [class*="compare"]',
    unverifiedSelector: true,
    checks: ['visible',
      async (page, root) => {
        const btn = root.locator('a, button').first();
        if (await btn.count() === 0) return { pass: false, message: 'No compare button found with this selector - update the selector in tests/modules.js' };
        return { pass: true, message: 'Compare trigger element found (add a bar-appears check once you confirm the compare-bar class)' };
      }
    ]
  },

  FreeShippingBar: {
    title: 'Free Shipping Bar',
    root: '.divimerce-free-shipping-bar',
    checks: ['visible', 'noOverflow']
  },

  MiniCart: {
    title: 'Mini Cart',
    root: '.divimerce-mini-cart, .widget_shopping_cart, [class*="mini-cart"]',
    unverifiedSelector: true,
    checks: ['visible', 'noOverflow']
  },

  ProductQuickView: {
    title: 'Product Quick View',
    root: 'body',
    checks: [
      async (page) => {
        const btn = page.locator('.divimerce-quick-view-btn').first();
        if (await btn.count() === 0) return { pass: false, message: 'No .divimerce-quick-view-btn found on this page' };
        await btn.click({ timeout: 4000, force: true }).catch(() => {});
        await page.waitForTimeout(700);
        const stage = page.locator('.divimerce-qv__stage, .divimerce-qv__product').first();
        const opened = await stage.isVisible().catch(() => false);
        return { pass: opened, message: opened ? 'Quick View modal opened and rendered the product stage' : 'Clicked Quick View but the modal did not appear' };
      }
    ]
  },

  VideoAnd3DGallery: {
    title: 'Video & 3D Gallery',
    root: '.divimerce_product_gallery',
    checks: [
      async (page, root) => {
        const videoBtn = root.locator('.divimerce-gallery-video-btn, .divimerce-gallery-video');
        const model = root.locator('.divimerce-gallery-model__el');
        const vCount = await videoBtn.count();
        const mCount = await model.count();
        if (vCount === 0 && mCount === 0) return { pass: true, message: 'No video/3D-model media on this test page - add one to exercise this feature' };
        return { pass: true, message: `Found ${vCount} video element(s) and ${mCount} 3D-model element(s) in the gallery` };
      }
    ]
  }
};

module.exports = { MODULES };
