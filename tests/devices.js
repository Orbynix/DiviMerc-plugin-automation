// Device matrix. Mixes real Playwright device profiles (accurate UA + touch + DPR)
// with plain viewports pinned to Divi's own responsive breakpoints:
//   Desktop  > 980px
//   Tablet   768px - 980px
//   Phone    < 767px
const { devices } = require('playwright');

const DEVICE_MATRIX = {
  'Desktop 1920': { viewport: { width: 1920, height: 1080 }, isMobile: false, hasTouch: false, userAgent: undefined, deviceScaleFactor: 1 },
  'Laptop 1366': { viewport: { width: 1366, height: 768 }, isMobile: false, hasTouch: false, userAgent: undefined, deviceScaleFactor: 1 },
  'Divi Tablet Breakpoint': { viewport: { width: 980, height: 1024 }, isMobile: false, hasTouch: true, userAgent: undefined, deviceScaleFactor: 1 },
  'Divi Phone Breakpoint': { viewport: { width: 767, height: 1024 }, isMobile: true, hasTouch: true, userAgent: undefined, deviceScaleFactor: 1 },
  'iPad Mini': devices['iPad Mini'],
  'iPad Mini landscape': devices['iPad Mini landscape'],
  'iPhone 13': devices['iPhone 13'],
  'iPhone SE': devices['iPhone SE'],
  'Pixel 5': devices['Pixel 5'],
  'Galaxy Tab S4': devices['Galaxy Tab S4'] || { viewport: { width: 712, height: 1138 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
};

function resolveDevices(names) {
  const list = (names && names.length) ? names : Object.keys(DEVICE_MATRIX);
  return list
    .filter((n) => DEVICE_MATRIX[n])
    .map((n) => ({ name: n, ...DEVICE_MATRIX[n] }));
}

module.exports = { DEVICE_MATRIX, resolveDevices };
