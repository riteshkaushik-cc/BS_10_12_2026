import { test, expect, Page, BrowserContext } from '../utils/testBase';
import { busStaccConfig } from '../config';
import { BusSearchPage } from '../pages/BusSearchPage';
import { BusBookingPage } from '../pages/BusBookingPage';
import { BaseHelper } from '../pages/CommonMethods';
import { busSearchRoutes } from '../testData/idfc/BusSearchTestData';

let context: BrowserContext;
let page: Page;

const route = busSearchRoutes[0];
const sampleGstNumber = '22AAAAA0000A1Z5';

// Search + selection logic is shared; each test does a fresh search to reach the passenger details page.
async function reachPassengerDetailsPage(): Promise<void> {
  await page.goto(busStaccConfig.appUrl);
  await BusSearchPage.selectTomorrowDate(page);
  await BusSearchPage.clickOnFromCity(page);
  await BusSearchPage.enterFromCity(page, route.origin);
  await BusSearchPage.verifyFromCitySuggestion(page, route.origin, route.originSuggestion);
  await BusSearchPage.selectFromCitySuggestion(page, route.origin, route.originSuggestion);
  await BusSearchPage.clickOnToCity(page);
  await BusSearchPage.enterToCity(page, route.destination);
  await BusSearchPage.verifyToCitySuggestion(page, route.destination, route.destinationSuggestion);
  await BusSearchPage.selectToCitySuggestion(page, route.destination, route.destinationSuggestion);
  await BusSearchPage.clickOnSearchBusesButton(page);
  await page.waitForURL((url) => url.pathname === '/results', { timeout: 40_000 });

  const busCards = page.locator('article[role="button"]');
  await expect(busCards.first()).toBeVisible();
  await busCards.first().click();
  await page.waitForURL((url) => url.pathname === '/seats', { timeout: 40_000 });

  await BusBookingPage.selectFirstAvailableSeat(page);
  await BusBookingPage.openPickupDroppingPoints(page);
  await BusBookingPage.selectFirstPickupPoint(page);
  await BusBookingPage.selectFirstDroppingPoint(page);
}

test.beforeEach(async ({ browser }) => {
  context = await browser.newContext();
  page = await context.newPage();
  await BaseHelper.launchAndLogin(page);
});

test.afterEach(async () => {
  if (process.env.HEADED?.toLowerCase() === 'true') {
    await page.waitForTimeout(5000);
  }
  await page.close();
  await context.close();
});

test(
  'SC_003: Select seat and boarding/dropping points to reach passenger details',
  { tag: ['@busstacc', '@busbooking', '@sanity'] },
  async () => {
    await test.step('Step 1: Search a route with available buses', async () => {
      await page.goto(busStaccConfig.appUrl);
      await BusSearchPage.selectTomorrowDate(page);
      await BusSearchPage.clickOnFromCity(page);
      await BusSearchPage.enterFromCity(page, route.origin);
      await BusSearchPage.verifyFromCitySuggestion(page, route.origin, route.originSuggestion);
      await BusSearchPage.selectFromCitySuggestion(page, route.origin, route.originSuggestion);
      await BusSearchPage.clickOnToCity(page);
      await BusSearchPage.enterToCity(page, route.destination);
      await BusSearchPage.verifyToCitySuggestion(page, route.destination, route.destinationSuggestion);
      await BusSearchPage.selectToCitySuggestion(page, route.destination, route.destinationSuggestion);
      await BusSearchPage.clickOnSearchBusesButton(page);
      await page.waitForURL((url) => url.pathname === '/results', { timeout: 40_000 });
    });

    await test.step('Step 2: Select the first bus result', async () => {
      const busCards = page.locator('article[role="button"]');
      await expect(busCards.first()).toBeVisible();
      await busCards.first().click();
      await page.waitForURL((url) => url.pathname === '/seats', { timeout: 40_000 });
    });

    await test.step('Step 3: Select an available seat', async () => {
      const seat = await BusBookingPage.selectFirstAvailableSeat(page);
      expect(seat.price).toBeGreaterThan(0);
    });

    await test.step('Step 4: Select pickup point', async () => {
      await BusBookingPage.openPickupDroppingPoints(page);
      await BusBookingPage.selectFirstPickupPoint(page);
    });

    await test.step('Step 5: Select dropping point and verify Passenger Details page opens', async () => {
      await BusBookingPage.selectFirstDroppingPoint(page);
      await BusBookingPage.verifyPassengerDetailsPage(page);
    });
  },
);

test(
  'SC_004: Verify passenger details page shows contact info and saved passengers',
  { tag: ['@busstacc', '@busbooking', '@sanity'] },
  async () => {
    await test.step('Step 1: Reach the Passenger Details page', async () => {
      await reachPassengerDetailsPage();
      await BusBookingPage.verifyPassengerDetailsPage(page);
    });

    await test.step('Step 2: Select a saved passenger', async () => {
      await BusBookingPage.selectFirstSavedPassenger(page);
    });

    await test.step('Step 3: Verify Review & Pay is enabled', async () => {
      await expect(BusBookingPage.getReviewAndPayButton(page)).toBeEnabled();
    });
  },
);

test(
  'SC_005: Verify GST number is optional but mandatory once selected',
  { tag: ['@busstacc', '@busbooking', '@regression'] },
  async () => {
    await test.step('Step 1: Reach the Passenger Details page and select a passenger', async () => {
      await reachPassengerDetailsPage();
      await BusBookingPage.selectFirstSavedPassenger(page);
    });

    await test.step('Step 2: Opt in to GST and verify Review & Pay is disabled without a GST number', async () => {
      await BusBookingPage.verifyGstNumberRequiredOnceOptedIn(page);
    });

    await test.step('Step 3: Enter a valid GST number and verify Review & Pay is enabled again', async () => {
      await BusBookingPage.enterGstNumber(page, sampleGstNumber);
    });
  },
);

test(
  'SC_006: Verify Review & Pay proceeds to the booking review page',
  { tag: ['@busstacc', '@busbooking', '@sanity'] },
  async () => {
    await test.step('Step 1: Reach the Passenger Details page and select a passenger', async () => {
      await reachPassengerDetailsPage();
      await BusBookingPage.selectFirstSavedPassenger(page);
    });

    await test.step('Step 2: Click Review & Pay and verify the Review Booking page loads', async () => {
      await BusBookingPage.proceedToReview(page);
    });
  },
);
