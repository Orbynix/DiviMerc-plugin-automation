const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { MODULES } = require('./modules');
const { resolveDevices } = require('./devices');

const SCREENSHOT_DIR = path.join(__dirname, '..', 'reports', 'screenshots');

// ---- generic, reusable per-module checks -----------------------------
async function checkVisible(page, root) {
  const visible = await root.first().isVisible().catch(() => false);
  return { pass: visible, message: visible ? 'Module is visible in the DOM' : 'Module root element not found or not visible on this device' };
}

async function checkNoOverflow(page, root) {
  const vw = page.viewportSize()?.width || 0;
  const box = await root.first().boundingBox().catch(() => null);
  if (!box) return { pass: true, message: 'Skipped (element not measurable)' };
  const overflow = box.x + box.width > vw + 2; // 2px tolerance
  return { pass: !overflow, message: overflow ? `Module overflows viewport width (right edge at ${Math.round(box.x + box.width)}px vs ${vw}px viewport)` : 'Fits within viewport width' };
}

async function checkNoBrokenImages(page, root) {
  const broken = await root.first().evaluate((el) => {
    const imgs = Array.from(el.querySelectorAll('img'));
    return imgs.filter((img) => img.src && img.complete && img.naturalWidth === 0).map((img) => img.src);
  }).catch(() => []);
  return { pass: broken.length === 0, message: broken.length === 0 ? 'No broken images' : `${broken.length} broken image(s): ${broken.slice(0, 3).join(', ')}` };
}

const GENERIC_CHECKS = { visible: checkVisible, noOverflow: checkNoOverflow, noBrokenImages: checkNoBrokenImages };

// ---- main run ----------------------------------------------------------
async function runTests(config, onEvent) {
  const emit = (type, data) => onEvent && onEvent({ type, ...data, ts: Date.now() });
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  const devices = resolveDevices(config.devices);
  const pages = config.pages || [];
  const opts = config.options || {};
  const results = [];

  const browser = await chromium.launch({
    headless: opts.headless !== false,
    slowMo: opts.slowMoMs || 0,
    args: ['--ignore-certificate-errors']
  });

  emit('start', { totalDevices: devices.length, totalPages: pages.length });

  try {
    for (const device of devices) {
      const context = await browser.newContext({
        viewport: device.viewport,
        userAgent: device.userAgent,
        isMobile: device.isMobile,
        hasTouch: device.hasTouch,
        deviceScaleFactor: device.deviceScaleFactor || 1,
        ignoreHTTPSErrors: true // needed for .local dev domains with self-signed SSL certs
      });
      context.setDefaultTimeout(opts.timeoutMs || 15000);

      // optional login (for pages that require an authenticated session)
      if (config.login && config.login.required) {
        const loginPage = await context.newPage();
        try {
          await loginPage.goto(config.login.loginUrl, { waitUntil: 'domcontentloaded' });
          await loginPage.fill('#user_login', config.login.username);
          await loginPage.fill('#user_pass', config.login.password);
          await Promise.all([
            loginPage.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
            loginPage.click('#wp-submit')
          ]);
          emit('log', { message: `Logged in as ${config.login.username} for device "${device.name}"` });
        } catch (e) {
          emit('log', { message: `Login failed for device "${device.name}": ${e.message}` });
        }
        await loginPage.close();
      }

      for (const pageCfg of pages) {
        const page = await context.newPage();
        const consoleErrors = [];
        page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
        page.on('pageerror', (err) => consoleErrors.push(err.message));

        const url = new URL(pageCfg.url, config.siteUrl).toString();
        emit('log', { message: `[${device.name}] Loading ${pageCfg.label} (${url})` });

        let loadOk = true;
        try {
          await page.goto(url, { waitUntil: 'networkidle', timeout: opts.timeoutMs || 15000 });
        } catch (e) {
          loadOk = false;
          emit('log', { message: `Failed to load ${url}: ${e.message}` });
        }

        const moduleList = pageCfg.modules || [];
        for (const moduleKey of moduleList) {
          const mod = MODULES[moduleKey];
          if (!mod) {
            results.push(record(device, pageCfg, moduleKey, 'unknown-module', false, `No module registered under key "${moduleKey}"`));
            continue;
          }
          if (!loadOk) {
            results.push(record(device, pageCfg, moduleKey, 'page-load', false, 'Page failed to load'));
            continue;
          }

          const root = page.locator(mod.root);
          const rootExists = await root.count().catch(() => 0);
          if (rootExists === 0) {
            const r = record(device, pageCfg, moduleKey, 'presence', false,
              mod.unverifiedSelector
                ? `Selector "${mod.root}" not found - this module's selector is unverified, update it in tests/modules.js`
                : `Module element not found on page (selector: ${mod.root})`);
            results.push(r);
            emit('result', r);
            continue;
          }

          for (const check of mod.checks) {
            let outcome;
            const checkName = typeof check === 'string' ? check : (check.name || 'custom');
            try {
              if (typeof check === 'string') {
                outcome = await GENERIC_CHECKS[check](page, root);
              } else {
                outcome = await check(page, root, (m) => emit('log', { message: `[${device.name}] ${mod.title}: ${m}` }));
              }
            } catch (e) {
              outcome = { pass: false, message: `Check threw an error: ${e.message}` };
            }

            let screenshotPath = null;
            const shouldShoot = !outcome.pass || opts.screenshotOnFailureOnly === false;
            if (shouldShoot) {
              const fname = `${slug(device.name)}__${slug(pageCfg.label)}__${moduleKey}__${slug(checkName)}.png`.replace(/[^a-z0-9._-]/gi, '-');
              const full = path.join(SCREENSHOT_DIR, fname);
              await page.screenshot({ path: full, fullPage: false }).catch(() => {});
              screenshotPath = `screenshots/${fname}`;
            }

            const r = record(device, pageCfg, moduleKey, checkName, outcome.pass, outcome.message, screenshotPath);
            results.push(r);
            emit('result', r);
          }
        }

        if (consoleErrors.length > 0) {
          const r = record(device, pageCfg, 'page', 'console-errors', false, `${consoleErrors.length} JS console error(s): ${consoleErrors.slice(0, 2).join(' | ')}`);
          results.push(r);
          emit('result', r);
        }

        await page.close();
      }

      await context.close();
    }
  } finally {
    await browser.close();
  }

  const summary = {
    total: results.length,
    passed: results.filter((r) => r.pass).length,
    failed: results.filter((r) => !r.pass).length
  };
  emit('done', { summary });
  return { results, summary };
}

function record(device, pageCfg, moduleKey, check, pass, message, screenshot) {
  return {
    device: device.name,
    page: pageCfg.label,
    url: pageCfg.url,
    module: moduleKey,
    check,
    pass,
    message,
    screenshot: screenshot || null
  };
}

function slug(s) {
  return String(s).toLowerCase().replace(/\s+/g, '-');
}

module.exports = { runTests };
