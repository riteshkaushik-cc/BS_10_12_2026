import { test, Page, BrowserContext } from '../utils/testBase';
import { busStaccConfig } from '../config';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';

let context: BrowserContext;
let page: Page;

// Har test ko fresh browser context milta hai, taaki login state dusre tests se leak na ho.
test.beforeEach(async ({ browser }) => {
  // Login tests simulate a touch-enabled phone viewport for the mobile scenarios.
  context = await browser.newContext({
    viewport: { width: 414, height: 896 },
    isMobile: true,
    hasTouch: true,
  });
  page = await context.newPage();
  await LoginPage.open(page, busStaccConfig.loginUrl);
  await LoginPage.verifyLoginPage(page);
});

// Test ke baad context close karne se cookies/session aur browser resources clean hote hain.
test.afterEach(async () => {
  // Headed mode me final page kuch der khula rahe, taaki last state dekhi ja sake.
  if (process.env.HEADED?.toLowerCase() === 'true') {
    await page.waitForTimeout(5000);
  }
  await page.close();
  await context.close();
});

test(
  'SC_001: Verify user can Login with mobile number and OTP',
  { tag: ['@busstacc', '@idfc', '@loginpage', '@sanity'] },
  async () => {
    await test.step('Step 1: Enter valid mobile number', async () => {
      // Credentials .env se LoginPage method ke through aate hain; test me secret hard-code nahi hota.
      await LoginPage.verifyMobileNumberFieldAcceptsInput(page);
    });

    await test.step('Step 2: Click Get OTP Button', async () => {
      await LoginPage.clickGetOtpButton(page);
      await LoginPage.verifyOtpPage(page);
    });

    await test.step('Step 3: Enter valid OTP and verify OTP field accepts input', async () => {
      await LoginPage.verifyOtpFieldAcceptsInput(page);
    });

    await test.step('Step 4: Click Login button and verify login action', async () => {
      await LoginPage.verifyLoginButtonWorks(page);
    });

    await test.step('Step 5: Verify BusStacc home page is loaded', async () => {
      await LoginPage.verifyBusHomePage(page, busStaccConfig.appUrl);
    });

    await test.step('Step 6: Verify Home Page loads with header, search widget and banners', async () => {
      await HomePage.verifyHomePageLoadedAfterLogin(page);
    });

    await test.step('Step 7: Verify header - logo, Flights/Hotels/Buses tabs and profile icon', async () => {
      await HomePage.verifyHomePageHeader(page);
    });

    await test.step('Step 8: Verify banner carousel with slide indicators', async () => {
      await HomePage.verifyHomePageBanner(page);
    });

    await test.step('Step 9: Verify search widget fields and search button', async () => {
      await HomePage.verifyHomePageSearchWidget(page);
    });

    await test.step('Step 10: Verify My Bookings, offers and benefits sections', async () => {
      await HomePage.verifyHomePageContentSections(page);
    });
  },
);
