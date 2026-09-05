import { chromium, devices } from "playwright";

const iPhone = devices["iPhone 13"];

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const context = await browser.newContext({
  ...iPhone,
  hasTouch: true,
  isMobile: true,
});
const page = await context.newPage();

const errors = [];
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
});

await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await page.screenshot({ path: "mobile-before.png" });

const button = page.locator('button[aria-expanded]');
const count = await button.count();
console.log("hamburger button count:", count);

if (count > 0) {
  const box = await button.boundingBox();
  console.log("button box:", JSON.stringify(box));

  const before = await button.getAttribute("aria-expanded");
  console.log("aria-expanded before:", before);

  // Simulate a real touch tap, not just a synthetic click.
  await button.tap();
  await page.waitForTimeout(500);

  const after = await button.getAttribute("aria-expanded");
  console.log("aria-expanded after tap:", after);

  await page.screenshot({ path: "mobile-after-tap.png" });

  // Check what element is actually at the button's center point (hit-test).
  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const elementInfo = await page.evaluate(
      ({ x, y }) => {
        const el = document.elementFromPoint(x, y);
        if (!el) return null;
        return {
          tag: el.tagName,
          cls: el.className,
          rect: el.getBoundingClientRect().toJSON(),
        };
      },
      { x: cx, y: cy },
    );
    console.log("element at button center:", JSON.stringify(elementInfo));
  }
}

console.log("console/page errors:", JSON.stringify(errors));

await browser.close();
