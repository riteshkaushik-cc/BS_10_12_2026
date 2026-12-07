import { expect, Page } from '@playwright/test';
import { HomePageLocators } from '../locators/HomePageLocators';

export class HomePage {
  static async verifyHomePageLoadedAfterLogin(page: Page): Promise<void> {
    await expect(page.locator(HomePageLocators.header)).toBeVisible();
    await expect(page.locator(HomePageLocators.bannerRegion)).toBeVisible();
    await expect(page.locator(HomePageLocators.fromField)).toBeVisible();
  }

  // Logo/profile aur Flights/Hotels tabs sath me check hote hain, jaise TripStacc ke header me.
  static async verifyHomePageHeader(page: Page): Promise<void> {
    await expect(page.locator(HomePageLocators.logoLink)).toBeVisible();
    await expect(page.locator(HomePageLocators.profileLink)).toBeVisible();
    const navigation = page.locator(HomePageLocators.navigation);
    await expect(navigation.locator(HomePageLocators.flightsTabLink)).toBeVisible();
    await expect(navigation.locator(HomePageLocators.hotelsTabLink)).toBeVisible();
    await expect(navigation).toContainText('Buses');
  }

  // BusStacc me prev/next arrows ke bajaye numbered dot indicators hote hain.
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

  // Bus home page me FAQ/Need-help/Why-book sections nahi hote, isliye sirf wahi content check hota hai jo actually hai.
  static async verifyHomePageContentSections(page: Page): Promise<void> {
    await expect(page.locator(HomePageLocators.myBookingsHeading)).toBeVisible();
    await expect(page.locator(HomePageLocators.myBookingsViewAllLink)).toBeVisible();
    await expect(page.locator(HomePageLocators.bestOfferHeading)).toBeVisible();
    await expect(page.locator(HomePageLocators.exclusiveBenefitsHeading)).toBeVisible();
  }
}
