import { test, expect, Page, BrowserContext } from '../utils/testBase';
import { busStaccConfig } from '../config';
import { BusSearchPage } from '../pages/BusSearchPage';
import { BusSearchResultsPage } from '../pages/BusSearchResultsPage';
import { BaseHelper } from '../pages/CommonMethods';
import { BusRoute, busSearchRoutes } from '../testData/BusSearchTestData';

let context: BrowserContext;
let page: Page;

// Search scenario user ke login ke baad hi chalta hai, isliye har test se pehle login complete hota hai.
test.beforeEach(async ({ browser }) => {
  context = await browser.newContext();
  page = await context.newPage();
  await BaseHelper.launchAndLogin(page);
  await page.waitForLoadState('domcontentloaded');
});

// Har test ke baad browser context band karke session/resources release karte hain.
test.afterEach(async () => {
  // Headed mode me final page kuch der khula rahe, taaki results/seats state dekhi ja sake.
  if (process.env.HEADED?.toLowerCase() === 'true') {
    await page.waitForTimeout(5000);
  }
  await page.close();
  await context.close();
});

async function searchRoute(route: BusRoute, routeNumber: number): Promise<void> {
  // Har route fresh home page se shuru hota hai; pichhle route ka seat/results state reuse nahi hota.
  await page.goto(busStaccConfig.appUrl);

  await test.step(
    `Step 1: Select travel date for route ${routeNumber}`,
    async () => {
      await BusSearchPage.selectTomorrowDate(page);
    },
  );

  await test.step(
    `Step 2: Enter departure city for route ${routeNumber}`,
    async () => {
      await BusSearchPage.clickOnFromCity(page);
      await BusSearchPage.enterFromCity(page, route.origin);
    },
  );

  await test.step(
    `Step 3: Verify and select departure city for route ${routeNumber}`,
    async () => {
      await BusSearchPage.verifyFromCitySuggestion(
        page,
        route.origin,
        route.originSuggestion,
      );
      await BusSearchPage.selectFromCitySuggestion(
        page,
        route.origin,
        route.originSuggestion,
      );
    },
  );

  await test.step(
    `Step 4: Enter destination city for route ${routeNumber}`,
    async () => {
      await BusSearchPage.clickOnToCity(page);
      await BusSearchPage.enterToCity(page, route.destination);
    },
  );

  await test.step(
    `Step 5: Verify and select destination city for route ${routeNumber}`,
    async () => {
      await BusSearchPage.verifyToCitySuggestion(
        page,
        route.destination,
        route.destinationSuggestion,
      );
      await BusSearchPage.selectToCitySuggestion(
        page,
        route.destination,
        route.destinationSuggestion,
      );
    },
  );

  let searchFormUrl = '';
  await test.step(
    `Step 6: Click search buses for route ${routeNumber}`,
    async () => {
      // Search se pehle ka URL baad me use hota hai confirm karne ke liye ki results par navigate hua.
      searchFormUrl = page.url();
      await BusSearchPage.clickOnSearchBusesButton(page);
    },
  );

  let busCount = 0;
  await test.step(
    `Step 7: Verify bus search results for route ${routeNumber}`,
    async () => {
      const results = await BusSearchResultsPage.verifySearchResults(
        page,
        route.origin,
        route.destination,
        searchFormUrl,
      );
      expect(results.url.searchParams.get('originName')).toBe(
        route.expectedOriginName ?? route.origin,
      );
      expect(results.url.searchParams.get('destinationName')).toBe(
        route.expectedDestinationName ?? route.destination,
      );
      expect(results.url.searchParams.get('date')).toMatch(
        /^\d{4}-\d{2}-\d{2}$/,
      );
      busCount = results.busCount;
      console.log(
        `${route.origin} to ${route.destination}: ${busCount} buses`,
      );
    },
  );

  if (busCount === 0) {
    // No-result route valid outcome hai; filter/card steps tabhi chalenge jab buses available hon.
    console.log(
      'No buses returned for this route; skipping AC filtering and selection.',
    );
    return;
  }

  await test.step(
    `Step 8: Verify bus cards for route ${routeNumber}`,
    async () => {
      expect(
        await BusSearchResultsPage.verifyBusResultCardsList(page),
      ).toBeGreaterThan(0);
    },
  );

  await test.step(
    `Step 9: Filter AC buses and sort price high to low for route ${routeNumber}`,
    async () => {
      const sortedResults =
        await BusSearchResultsPage.filterAcAndSortPriceHighToLow(page);
      expect(sortedResults.busCount).toBeGreaterThan(0);
      console.log(
        `AC buses: ${sortedResults.busCount}; fare range ₹${sortedResults.highestPrice} to ₹${sortedResults.lowestPrice}`,
      );
    },
  );

  await test.step(
    `Step 10: Select a random bus for route ${routeNumber}`,
    async () => {
      const selectedBus = await BusSearchResultsPage.selectRandomBus(page);
      console.log(
        `Selected ${selectedBus.busName} at ₹${selectedBus.price}; seat selection opened without choosing a seat`,
      );
    },
  );
}

test(
  'SC_002: Search buses for five routes',
  { tag: ['@busstacc', '@bussearch', '@sanity'] },
  async () => {
    // Route names/autocomplete aliases separate test data me hain; same flow har route par repeat hota hai.
    for (const [index, route] of busSearchRoutes.entries()) {
      await test.step(
        `Route ${index + 1}/${busSearchRoutes.length}: ${route.origin} to ${route.destination}`,
        async () => {
          await searchRoute(route, index + 1);
        },
      );
    }
  },
);
