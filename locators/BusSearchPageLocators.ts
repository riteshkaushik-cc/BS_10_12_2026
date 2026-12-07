export const BusSearchPageLocators = {
  fromButton: 'button[aria-label="From"]',
  toButton: 'button[aria-label="To"]',
  cityInput: (direction: 'From' | 'To') => `input[aria-label="${direction}"]`,
};
