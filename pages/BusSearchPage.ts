import { expect, Page } from '@playwright/test';
import {
  BusSearchPageLocators,
  CityDirection,
} from '../locators/BusSearchPageLocators';

export class BusSearchPage {
  static async selectTomorrowDate(page: Page): Promise<void> {
    // Set the date picker before the city picker; the city picker's Back action can clear the date.
    const tomorrowButton = page.locator(BusSearchPageLocators.tomorrowButton);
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
    direction: CityDirection,
  ): Promise<void> {
    const input = page.locator(BusSearchPageLocators.cityInput(direction));
    const field = page.locator(
      direction === 'From'
        ? BusSearchPageLocators.fromButton
        : BusSearchPageLocators.toButton,
    );
    // Don't click the field again if the input is already open; otherwise open the picker and wait for the input to be visible.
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
    direction: CityDirection,
    city: string,
  ): Promise<void> {
    const input = page.locator(BusSearchPageLocators.cityInput(direction));
    await expect(input).toBeVisible();
    await input.fill(city);
    // Value assertion ensures the same city text was entered in the autocomplete query field.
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
    direction: CityDirection,
    city: string,
    suggestionName: string,
  ): Promise<void> {
    const input = page.locator(BusSearchPageLocators.cityInput(direction));
    await expect(input).toBeVisible();
    await expect(input).toHaveValue(city);
    const suggestion = page.locator(
      BusSearchPageLocators.citySuggestion(suggestionName),
    );
    // Both the search text and the exact autocomplete result are checked before selection.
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
    direction: CityDirection,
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
    const suggestion = page.locator(
      BusSearchPageLocators.citySuggestion(suggestionName),
    );
    await suggestion.click();
    // After the picker closes, the selected city should show in the field.
    await expect(field).toContainText(city);
  }

  static async clickOnSearchBusesButton(page: Page): Promise<void> {
    const searchButton = page.locator(
      BusSearchPageLocators.searchBusesButton,
    );
    await expect(searchButton).toBeVisible();
    await expect(searchButton).toBeEnabled();
    await searchButton.click();
  }
}
