import { expect, Page } from '@playwright/test';
import { BusBookingPageLocators } from '../locators/BusBookingPageLocators';

export class BusBookingPage {
  // Picks the first available seat; "already booked" seats are disabled and don't match.
  static async selectFirstAvailableSeat(
    page: Page,
  ): Promise<{ seatLabel: string; price: number }> {
    const seatButtons = page.getByRole('button', {
      name: BusBookingPageLocators.availableSeat,
    });
    await expect(seatButtons.first()).toBeVisible();
    const seatText = await seatButtons.first().innerText();
    await seatButtons.first().click();

    const price = Number(seatText.replace(/[^\d]/g, ''));
    return { seatLabel: seatText, price };
  }

  static async openPickupDroppingPoints(page: Page): Promise<void> {
    const button = page.getByRole('button', {
      name: BusBookingPageLocators.selectPickupPointButton,
    });
    await expect(button).toBeVisible();
    await button.click();
  }

  // The first two radios in the dropdown are the "Pickup Point"/"Dropping Point" tab-selectors; the third is the first actual option.
  static async selectFirstPickupPoint(page: Page): Promise<void> {
    const firstOption = page.getByRole('radio').nth(2);
    await expect(firstOption).toBeVisible();
    await firstOption.click();
  }

  // After selecting pickup, the UI automatically switches to the "Dropping Point" tab.
  static async selectFirstDroppingPoint(page: Page): Promise<void> {
    const firstOption = page.getByRole('radio').nth(2);
    await expect(firstOption).toBeVisible();
    await firstOption.scrollIntoViewIfNeeded();
    await firstOption.click();
    // Selecting the dropping point navigates directly to the Passenger Details page.
    await page.waitForURL((url) => url.pathname.includes('passenger'), {
      timeout: 20_000,
    });
  }

  static async verifyPassengerDetailsPage(page: Page): Promise<void> {
    await expect(
      page.getByRole('heading', { name: 'Passenger Details', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Primary contact details', exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: /^Phone number \*/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Email address \*/ })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Saved Passengers', exact: true }),
    ).toBeVisible();
  }

  static async selectFirstSavedPassenger(page: Page): Promise<void> {
    const checkbox = page.getByRole('checkbox').first();
    await expect(checkbox).toBeVisible();
    await checkbox.check();
  }

  static getReviewAndPayButton(page: Page) {
    return page.getByRole('button', {
      name: BusBookingPageLocators.reviewAndPayButton,
    });
  }

  // The GST checkbox is optional, but once checked, Review & Pay stays disabled without a GST number.
  static async verifyGstNumberRequiredOnceOptedIn(page: Page): Promise<void> {
    await page
      .getByRole('checkbox', { name: BusBookingPageLocators.gstCheckbox })
      .check();
    await expect(
      page.getByRole('textbox', { name: BusBookingPageLocators.gstNumberInput }),
    ).toBeVisible();
    await expect(this.getReviewAndPayButton(page)).toBeDisabled();
  }

  static async enterGstNumber(page: Page, gstNumber: string): Promise<void> {
    const gstInput = page.getByRole('textbox', {
      name: BusBookingPageLocators.gstNumberInput,
    });
    await gstInput.fill(gstNumber);
    await expect(gstInput).toHaveValue(gstNumber);
    await expect(this.getReviewAndPayButton(page)).toBeEnabled();
  }

  static async proceedToReview(page: Page): Promise<void> {
    await this.getReviewAndPayButton(page).click();
    await page.waitForURL((url) => url.pathname.includes('review'), {
      timeout: 20_000,
    });
    await expect(
      page.getByRole('heading', { name: 'Review Booking', exact: true }),
    ).toBeVisible();
  }
}
