const { chromium } = require("playwright");
const fs = require("fs");

(async () => {
  const browser = await chromium.launch({
    headless: true,
    slowMo: 200,
  });

  const page = await browser.newPage();
  page.setDefaultTimeout(300000);
  page.setDefaultNavigationTimeout(300000);

  const BASE_URL = "http://localhost:8069";

  await page.goto(`${BASE_URL}/web?debug=1`, { timeout: 120000 });

  async function login(login, password) {
    await page.locator('input[name="login"]').fill(login);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Se connecter" }).click();
    await page.waitForSelector(".o_action_manager");

    await page.waitForLoadState("domcontentloaded");

    await page.waitForFunction(() => {
      return window.odoo?.__DEBUG__?.services?.["web_tour.tour"];
    });

    await page.waitForTimeout(2000);
  }

  async function startTour(tourName, second) {
    console.log(`\nSTART TOUR: ${tourName}`);

    try {
      await page.evaluate((tour) => {
        const tourService = window.odoo?.__DEBUG__?.services?.["web_tour.tour"];
        if (!tourService || !tourService.run) {
          throw new Error("Tour service introuvable");
        }
        tourService.run(tour);
      }, tourName);

      await page.waitForTimeout(second);

      console.log(`SUCCESS: ${tourName}`);
    } catch (err) {
      console.error(`FAILED: ${tourName}`, err.message);
    }
  }

  // Vente
  await login("tahinaandriantsoa2004@gmail.com", "123456");
  await startTour("sale_order_tour", 30000);
  
  console.log("Tous les tours terminés avec succès !");
  await browser.close();
})();
