const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  const firstPhoto = page.locator("button:has(img)").first();
  await firstPhoto.scrollIntoViewIfNeeded();
  await firstPhoto.click();
  await page.waitForTimeout(600);

  const info = await page.evaluate(() => {
    const closeBtn = document.querySelector('button[aria-label="Închide"]');
    const prevBtn = document.querySelector('button[aria-label="Fotografia anterioară"]');
    const rects = {
      close: closeBtn.getBoundingClientRect(),
      prev: prevBtn.getBoundingClientRect(),
    };
    function topElAt(r) {
      const el = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
      return el ? el.tagName + (el.getAttribute("aria-label") ? `[aria-label="${el.getAttribute("aria-label")}"]` : "") : null;
    }
    return {
      closeTopEl: topElAt(rects.close),
      prevTopEl: topElAt(rects.prev),
      closeZ: getComputedStyle(closeBtn).zIndex,
      prevZ: getComputedStyle(prevBtn).zIndex,
    };
  });
  console.log(JSON.stringify(info, null, 2));
  await page.screenshot({ path: "shot-stacking-fixed.png" });
  await browser.close();
})();
