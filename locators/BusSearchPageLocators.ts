export type CityDirection = 'From' | 'To';

export const BusSearchPageLocators = {
  fromButton: 'button[aria-label="From"]',
  toButton: 'button[aria-label="To"]',
  cityInput: (direction: CityDirection) => `input[aria-label="${direction}"]`,
  tomorrowButton: 'role=button[name="Tomorrow"]',
  citySuggestion: (suggestionName: string) =>
    `role=button[name="${suggestionName}"]`,
  searchBusesButton: 'role=button[name="Search buses"]',
};
