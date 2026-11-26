# DiviMerce Test Automation

One-click browser automation that opens your real site (Divi theme + DiviMerce
plugin), walks every DiviMerce module on the pages you list, checks it on
every device size you list, and shows you pass/fail per module with a
screenshot on any failure.

It's built directly from your plugin's own `modules-json/*/module.json`
files, so the CSS selectors it checks against are the real ones DiviMerce
renders (Add to Cart, Variation Swatches, Product Gallery, Product Badge,
Product Meta, Product Tabs, Size Chart, Stock Progress Bar, Sale Count, Live
Visitor, Product Share, Wishlist, Compare, Free Shipping Bar, Mini Cart,
Quick View, Video/3D Gallery).

## 1. Install (one time)

You need Node.js 18+ installed on your computer.

```bash
cd divimerce-test-automation
npm install
npx playwright install chromium
```

## 2. Point it at your site

```bash
cp config.example.json config.json
```

Open `config.json` and edit:

- `siteUrl` — your local or staging site, e.g. `http://divimerce.local`
- `pages` — list the real pages on your site to test (a simple product page,
  a variable product page, your shop archive, your cart page) and which
  modules appear on each. Use the real product URLs from your test site.
- `devices` — pick from: `Desktop 1920`, `Laptop 1366`,
  `Divi Tablet Breakpoint`, `Divi Phone Breakpoint`, `iPad Mini`,
  `iPad Mini landscape`, `iPhone 13`, `iPhone SE`, `Pixel 5`,
  `Galaxy Tab S4`. Leave the array empty to test on all of them.
- `login` — only needed if the pages you're testing require being logged in.

## 3. Run it

```bash
npm start
```

Open **http://localhost:3456**, click **▶ Run Full Test**, and watch it go.
Every module gets checked, on every device, on every page you configured —
one click, fully automated, no manual clicking through breakpoints yourself.

You'll see:
- a live log of what's being loaded and clicked
- a running pass/fail count
- a full results table (device, page, module, check, pass/fail, and a
  screenshot link for anything that failed)

Reports are also saved to `reports/last-report.json` and screenshots to
`reports/screenshots/`, so you keep a record between runs.

## What each module test actually does

Every module gets three baseline checks — visible on screen, no horizontal
overflow at that screen size, no broken images — plus module-specific
behavior tests where it makes sense to click something and check the
result, for example:

- **Add to Cart** — confirms the button exists and is enabled (not silently
  disabled by an unselected variation)
- **Variation Swatches** — clicks an option, confirms the selection state
  changes
- **Product Gallery** — clicks a thumbnail, confirms the main image swaps
- **Product Tabs** — clicks a second tab, confirms its panel opens
- **Size Chart** — clicks the trigger, confirms the modal opens
- **Quick View** — clicks the quick-view button, confirms the product stage
  renders
- **Stock Progress Bar / Sale Count / Live Visitor** — confirms real numeric
  content is rendered, not an empty shell

## About Wishlist, Compare, and Mini Cart

These three extensions don't have fixed CSS classes in the plugin source
that shipped in your zip, so their selectors in `tests/modules.js` are
marked `unverifiedSelector: true` — the test will tell you plainly if it
can't find the element rather than pretending to pass. To fix: open that
module on your real site in a browser, right-click → Inspect on the
button/icon, and update the selector at the top of that module's block in
`tests/modules.js`. Everything else keeps running normally either way.

## Adding a new page or module later

Just add another entry to the `pages` array in `config.json` — no code
changes needed unless you want a brand-new custom check for a specific
module's behavior, in which case add it to that module's `checks` array in
`tests/modules.js`.
