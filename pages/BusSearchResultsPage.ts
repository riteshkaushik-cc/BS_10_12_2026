import { expect, Page } from '@playwright/test';
import { BusSearchResultsPageLocators } from '../locators/BusSearchResultsPageLocators';

export class BusSearchResultsPage {
  static async verifySearchResults(
    page: Page,
    origin: string,
    destination: string,
    searchFormUrl: string,
  ): Promise<{ url: URL; busCount: number }> {
    await expect(
      page,
      'Bus search should navigate away from the search form',
    ).not.toHaveURL(searchFormUrl, { timeout: 40_000 });
    // After the results pathname, the route text and bus-count/empty-state are verified.
    await page.waitForURL((url) => url.pathname === '/results', {
      timeout: 40_000,
    });

    const url = new URL(page.url());
    const results = page.locator('body');
    await expect(results).toContainText(origin);
    await expect(results).toContainText(destination);
    await expect(results).toContainText(
      /\b\d+\s+bus(?:es)?|no buses (?:found|available)/i,
    );

    const resultText = await results.innerText();
    const busCountMatch = resultText.match(/\b(\d+)\s+bus(?:es)?/i);
    return {
      url,
      busCount: busCountMatch ? Number(busCountMatch[1]) : 0,
    };
  }

  static async verifyBusResultCardsList(page: Page): Promise<number> {
    const busCards = page.locator(BusSearchResultsPageLocators.busCards);
    await expect(
      busCards.first(),
      'At least one bus result card should be displayed',
    ).toBeVisible();
    const count = await busCards.count();
    console.log(`Bus result cards displayed: ${count}`);
    return count;
  }

  static async filterAcAndSortPriceHighToLow(
    page: Page,
  ): Promise<{ busCount: number; highestPrice: number; lowestPrice: number }> {
    // The AC filter is a direct toggle button; the sort option lives inside the "Sort & Filter" dialog.
    const acFilter = page.getByRole('button', { name: /^AC \(\d+\)$/ });
    await expect(acFilter).toBeVisible();
    await acFilter.click();

    await page.getByRole('button', { name: 'Sort & Filter' }).click();
    await page.getByRole('button', { name: 'Price: highest first', exact: true }).click();
    await page.getByRole('button', { name: /^Show \d+ bus(?:es)?$/ }).click();

    const busCards = page.locator(BusSearchResultsPageLocators.busCards);
    await expect(busCards.first()).toBeVisible();
    const cardTexts = await busCards.allInnerTexts();
    const prices = cardTexts.map((text) => {
      const match = text.match(/₹\s*([\d,]+)/);
      if (!match) {
        throw new Error(`Could not read the fare from bus card: ${text}`);
      }
      return Number(match[1].replace(/,/g, ''));
    });

    // Selecting sort in the UI isn't enough proof; verify each adjacent fare to confirm the order.
    for (let index = 1; index < prices.length; index += 1) {
      expect(
        prices[index - 1],
        'AC bus fares should be ordered from highest to lowest',
      ).toBeGreaterThanOrEqual(prices[index]);
    }

    return {
      busCount: prices.length,
      highestPrice: prices[0],
      lowestPrice: prices[prices.length - 1],
    };
  }

  static async selectRandomBus(
    page: Page,
  ): Promise<{ busName: string; price: number; url: URL }> {
    const busCards = page.locator(BusSearchResultsPageLocators.busCards);
    const busCount = await busCards.count();
    if (busCount === 0) {
      throw new Error('No AC bus cards are available to select.');
    }

    // A random index picks one of the filtered bus cards.
    const selectedIndex = Math.floor(Math.random() * busCount);
    const selectedCard = busCards.nth(selectedIndex);
    const cardText = await selectedCard.innerText();
    const cardLines = cardText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const priceMatch = cardText.match(/₹\s*([\d,]+)/);
    if (!cardLines[1] || !priceMatch) {
      throw new Error(`Could not read the selected bus details: ${cardText}`);
    }

    await selectedCard.click();
    await page.waitForURL((url) => url.pathname === '/seats', { timeout: 40_000 });
    await expect(
      page.getByRole('heading', { name: 'Select Seats', exact: true }),
    ).toBeVisible();
    await expect(page.locator('body')).toContainText(cardLines[1]);

    const url = new URL(page.url());
    // Confirm via the service ID and seat heading that the correct bus's seat page opened.
    if (!url.searchParams.get('serviceId')) {
      throw new Error('The selected bus did not open a seat-selection page.');
    }

    return {
      busName: cardLines[1],
      price: Number(priceMatch[1].replace(/,/g, '')),
      url,
    };
  }
}
