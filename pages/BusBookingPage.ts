import { expect, Page } from '@playwright/test';
import { BusBookingPageLocators } from '../locators/BusBookingPageLocators';

export class BusBookingPage {
  // Pehla available seat chunte hain; "already booked" seats disabled hote hain aur match nahi karte.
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

  // Dropdown ke pehle do radio "Pickup Point"/"Dropping Point" tab-selector hain; teesra pehla actual option hai.
  static async selectFirstPickupPoint(page: Page): Promise<void> {
    const firstOption = page.getByRole('radio').nth(2);
    await expect(firstOption).toBeVisible();
    await firstOption.click();
  }

  // Pickup chunne ke baad UI apne aap "Dropping Point" tab par switch ho jaata hai.
  static async selectFirstDroppingPoint(page: Page): Promise<void> {
    const firstOption = page.getByRole('radio').nth(2);
    await expect(firstOption).toBeVisible();
    await firstOption.scrollIntoViewIfNeeded();
    await firstOption.click();
    // Dropping point select karte hi directly Passenger Details page par navigate ho jaata hai.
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

  // GST checkbox optional hai, par ek baar check karne ke baad GST number bina Review & Pay disabled rehta hai.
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
