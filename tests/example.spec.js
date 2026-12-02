import { test, expect } from '@playwright/test';

test.describe('ProductGallery Module', () => {
  test('should display product images in carousel', async ({ page }) => {
    // Navigate to test environment
    await page.goto('https://add-to-cart.local/product-gallery');
    
    // Wait for images to load
    await page.waitForSelector('[data-test="gallery-image"]');
    
    // Check that gallery is visible
    const gallery = page.locator('[data-test="product-gallery"]');
    await expect(gallery).toBeVisible();
    
    // Check that images are loaded
    const images = page.locator('[data-test="gallery-image"]');
    const imageCount = await images.count();
    expect(imageCount).toBeGreaterThan(0);
  });

  test('should navigate between images with next/prev buttons', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product-gallery');
    await page.waitForSelector('[data-test="gallery-image"]');
    
    // Get initial image
    const currentImage = page.locator('[data-test="gallery-image-current"]');
    const initialSrc = await currentImage.getAttribute('src');
    
    // Click next button
    const nextButton = page.locator('[data-test="gallery-next"]');
    await nextButton.click();
    
    // Wait for image to change
    await page.waitForTimeout(500);
    
    // Check that image changed
    const newSrc = await currentImage.getAttribute('src');
    expect(newSrc).not.toBe(initialSrc);
  });

  test('should support keyboard navigation', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product-gallery');
    await page.waitForSelector('[data-test="gallery-image"]');
    
    // Focus gallery
    const gallery = page.locator('[data-test="product-gallery"]');
    await gallery.focus();
    
    // Get initial image
    const currentImage = page.locator('[data-test="gallery-image-current"]');
    const initialSrc = await currentImage.getAttribute('src');
    
    // Press right arrow
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(500);
    
    // Check that image changed
    const newSrc = await currentImage.getAttribute('src');
    expect(newSrc).not.toBe(initialSrc);
  });

  test('should display image alt text', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product-gallery');
    await page.waitForSelector('[data-test="gallery-image"]');
    
    // Check that images have alt text
    const images = page.locator('[data-test="gallery-image"]');
    const firstImage = images.first();
    
    const altText = await firstImage.getAttribute('alt');
    expect(altText).toBeTruthy();
    expect(altText?.length).toBeGreaterThan(0);
  });

  test('should handle slow network gracefully', async ({ page }) => {
    // Simulate slow 3G network
    await page.route('**/*', (route) => {
      setTimeout(() => {
        route.continue();
      }, 1000);
    });
    
    await page.goto('https://add-to-cart.local/product-gallery');
    
    // Should still load within timeout
    await page.waitForSelector('[data-test="gallery-image"]', { timeout: 10000 });
    
    const gallery = page.locator('[data-test="product-gallery"]');
    await expect(gallery).toBeVisible();
  });

  test('should be accessible with keyboard only', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product-gallery');
    await page.waitForSelector('[data-test="gallery-image"]');
    
    // Tab to gallery
    await page.keyboard.press('Tab');
    
    // Verify focus
    const gallery = page.locator('[data-test="product-gallery"]');
    await expect(gallery).toBeFocused();
    
    // Navigate with arrow keys
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    
    // Gallery should still be focused
    await expect(gallery).toBeFocused();
  });
});

test.describe('VariationSwatches Module', () => {
  test('should display color swatches', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product-with-variants');
    
    // Wait for swatches
    await page.waitForSelector('[data-test="color-swatch"]');
    
    // Check swatches are visible
    const swatches = page.locator('[data-test="color-swatch"]');
    const swatchCount = await swatches.count();
    expect(swatchCount).toBeGreaterThan(0);
  });

  test('should update product when swatch is clicked', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product-with-variants');
    await page.waitForSelector('[data-test="color-swatch"]');
    
    // Get initial product image
    const productImage = page.locator('[data-test="product-image"]');
    const initialImageSrc = await productImage.getAttribute('src');
    
    // Click second swatch
    const swatches = page.locator('[data-test="color-swatch"]');
    const secondSwatch = swatches.nth(1);
    await secondSwatch.click();
    
    // Wait for image to update
    await page.waitForTimeout(500);
    
    // Check product updated
    const newImageSrc = await productImage.getAttribute('src');
    expect(newImageSrc).not.toBe(initialImageSrc);
  });

  test('should show swatch selection state', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product-with-variants');
    await page.waitForSelector('[data-test="color-swatch"]');
    
    // Click a swatch
    const swatches = page.locator('[data-test="color-swatch"]');
    const firstSwatch = swatches.first();
    await firstSwatch.click();
    
    // Check selected state
    const selectedClass = await firstSwatch.getAttribute('class');
    expect(selectedClass).toContain('selected');
  });
});

test.describe('AddToCart Module', () => {
  test('should display add to cart button', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product');
    
    // Check button exists
    const button = page.locator('[data-test="add-to-cart-btn"]');
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
  });

  test('should add product to cart', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product');
    await page.waitForSelector('[data-test="add-to-cart-btn"]');
    
    // Click add to cart
    const button = page.locator('[data-test="add-to-cart-btn"]');
    await button.click();
    
    // Check success message
    const message = page.locator('[data-test="success-message"]');
    await expect(message).toBeVisible();
  });

  test('should disable button when out of stock', async ({ page }) => {
    await page.goto('https://add-to-cart.local/product-out-of-stock');
    await page.waitForSelector('[data-test="add-to-cart-btn"]');
    
    // Check button is disabled
    const button = page.locator('[data-test="add-to-cart-btn"]');
    await expect(button).toBeDisabled();
  });
});
