import { expect, Page } from '@playwright/test';
import { BusSearchPageLocators } from '../locators/BusSearchPageLocators';

export class BusSearchPage {
  static async selectTomorrowDate(page: Page): Promise<void> {
    // Date picker ko city picker se pehle set karte hain; city picker ka Back action date clear kar sakta hai.
    const tomorrowButton = page.getByRole('button', {
      name: 'Tomorrow',
      exact: true,
    });
    await expect(tomorrowButton).toBeVisible();
    await tomorrowButton.click();
  }

  static async clickOnFromCity(page: Page): Promise<void> {
    await this.openCityPicker(page, 'From');
  }

  static async clickOnToCity(page: Page): Promise<void> {
    await this.openCityPicker(page, 'To');
  }

  static async openCityPicker(
    page: Page,
    direction: 'From' | 'To',
  ): Promise<void> {
    const input = page.locator(BusSearchPageLocators.cityInput(direction));
    const field = page.locator(
      direction === 'From'
        ? BusSearchPageLocators.fromButton
        : BusSearchPageLocators.toButton,
    );
    // Input pehle se open ho to dobara field click na karein; warna picker kholkar input visible hone ka wait karein.
    if (!(await input.isVisible())) {
      await field.click();
    }
    await expect(input).toBeVisible();
  }

  static async enterFromCity(page: Page, city: string): Promise<void> {
    await this.enterCity(page, 'From', city);
  }

  static async enterToCity(page: Page, city: string): Promise<void> {
    await this.enterCity(page, 'To', city);
  }

  private static async enterCity(
    page: Page,
    direction: 'From' | 'To',
    city: string,
  ): Promise<void> {
    const input = page.locator(BusSearchPageLocators.cityInput(direction));
    await expect(input).toBeVisible();
    await input.fill(city);
    // Value assertion ensures autocomplete query field me wahi city text enter hua.
    await expect(input).toHaveValue(city);
  }

  static async verifyFromCitySuggestion(
    page: Page,
    city: string,
    suggestionName: string,
  ): Promise<void> {
    await this.verifyCitySuggestion(page, 'From', city, suggestionName);
  }

  static async verifyToCitySuggestion(
    page: Page,
    city: string,
    suggestionName: string,
  ): Promise<void> {
    await this.verifyCitySuggestion(page, 'To', city, suggestionName);
  }

  private static async verifyCitySuggestion(
    page: Page,
    direction: 'From' | 'To',
    city: string,
    suggestionName: string,
  ): Promise<void> {
    const input = page.locator(BusSearchPageLocators.cityInput(direction));
    await expect(input).toBeVisible();
    await expect(input).toHaveValue(city);
    const suggestion = page.getByRole('button', {
      name: suggestionName,
      exact: true,
    });
    // Search text aur exact autocomplete result dono check hote hain, selection se pehle.
    await expect(
      suggestion,
      `${direction} city suggestion "${suggestionName}" should appear`,
    ).toBeVisible();
  }

  static async selectFromCitySuggestion(
    page: Page,
    city: string,
    suggestionName: string,
  ): Promise<void> {
    await this.selectCitySuggestion(page, 'From', city, suggestionName);
  }

  static async selectToCitySuggestion(
    page: Page,
    city: string,
    suggestionName: string,
  ): Promise<void> {
    await this.selectCitySuggestion(page, 'To', city, suggestionName);
  }

  private static async selectCitySuggestion(
    page: Page,
    direction: 'From' | 'To',
    city: string,
    suggestionName: string,
  ): Promise<void> {
    const input = page.locator(BusSearchPageLocators.cityInput(direction));
    const field = page.locator(
      direction === 'From'
        ? BusSearchPageLocators.fromButton
        : BusSearchPageLocators.toButton,
    );
    await expect(input).toBeVisible();
    const suggestion = page.getByRole('button', {
      name: suggestionName,
      exact: true,
    });
    await suggestion.click();
    // Picker band hone ke baad selected city field me dikhni chahiye.
    await expect(field).toContainText(city);
  }

  static async clickOnSearchBusesButton(page: Page): Promise<void> {
    const searchButton = page.getByRole('button', {
      name: 'Search buses',
      exact: true,
    });
    await expect(searchButton).toBeVisible();
    await expect(searchButton).toBeEnabled();
    await searchButton.click();
  }
}
