import { expect, Page } from '@playwright/test';
import { HomePageLocators } from '../locators/HomePageLocators';

export class HomePage {
  static async verifyHomePageLoadedAfterLogin(page: Page): Promise<void> {
    await expect(page.locator(HomePageLocators.header)).toBeVisible();
    await expect(page.locator(HomePageLocators.bannerRegion)).toBeVisible();
    await expect(page.locator(HomePageLocators.fromField)).toBeVisible();
  }

  // Logo/profile and Flights/Hotels tabs are checked together, same as in TripStacc's header.
  static async verifyHomePageHeader(page: Page): Promise<void> {
    await expect(page.locator(HomePageLocators.logoLink)).toBeVisible();
    await expect(page.locator(HomePageLocators.profileLink)).toBeVisible();
    const navigation = page.locator(HomePageLocators.navigation);
    await expect(navigation.locator(HomePageLocators.flightsTabLink)).toBeVisible();
    await expect(navigation.locator(HomePageLocators.hotelsTabLink)).toBeVisible();
    await expect(navigation).toContainText('Buses');
  }

  // BusStacc uses numbered dot indicators instead of prev/next arrows.
  static async verifyHomePageBanner(page: Page): Promise<void> {
    await expect(page.locator(HomePageLocators.bannerRegion)).toBeVisible();
    await expect(page.locator(HomePageLocators.bannerIndicator(1))).toBeVisible();
    await expect(page.locator(HomePageLocators.bannerIndicator(2))).toBeVisible();
  }

  static async verifyHomePageSearchWidget(page: Page): Promise<void> {
    await expect(page.locator(HomePageLocators.fromField)).toBeVisible();
    await expect(page.locator(HomePageLocators.swapCitiesButton)).toBeVisible();
    await expect(page.locator(HomePageLocators.toField)).toBeVisible();
    await expect(page.locator(HomePageLocators.todayButton)).toBeVisible();
    await expect(page.locator(HomePageLocators.tomorrowButton)).toBeVisible();
    await expect(page.locator(HomePageLocators.searchBusesButton)).toBeVisible();
    await expect(page.locator(HomePageLocators.searchBusesButton)).toBeEnabled();
  }

  // The bus home page has no FAQ/Need-help/Why-book sections, so only the content that actually exists is checked.
  static async verifyHomePageContentSections(page: Page): Promise<void> {
    await expect(page.locator(HomePageLocators.myBookingsHeading)).toBeVisible();
    await expect(page.locator(HomePageLocators.myBookingsViewAllLink)).toBeVisible();
    await expect(page.locator(HomePageLocators.bestOfferHeading)).toBeVisible();
    await expect(page.locator(HomePageLocators.exclusiveBenefitsHeading)).toBeVisible();
  }
}
