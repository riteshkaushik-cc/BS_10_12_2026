import { expect, Page } from '@playwright/test';
import { getBusStaccLoginCredentials } from '../config';
import { LoginPageLocators } from '../locators/LoginPageLocators';

export class LoginPage {
  // The login URL is passed from config, so switching to a QA/alternate SSO URL stays easy.
  static async open(page: Page, loginUrl: string): Promise<void> {
    await page.goto(loginUrl);
  }

  // Checks the form's basic markers and the 10-digit limit before the OTP flow.
  static async verifyLoginPage(page: Page): Promise<void> {
    const mobileField = page.locator(LoginPageLocators.mobileNumberField);
    await expect(page.locator(LoginPageLocators.welcomeText)).toBeVisible();
    await expect(mobileField).toBeVisible();
    await expect(mobileField).toHaveAttribute('maxlength', '10');
  }

  // After filling the field, the assertion confirms that the input was accepted.
  static async enterMobileNumber(page: Page, mobileNumber: string): Promise<void> {
    const mobileField = page.locator(LoginPageLocators.mobileNumberField);
    await mobileField.fill(mobileNumber);
    await expect(mobileField).toHaveValue(mobileNumber);
  }

  // This test-friendly wrapper pulls credentials from config, so the test file has no secrets.
  static async verifyMobileNumberFieldAcceptsInput(page: Page): Promise<void> {
    const { mobileNumber } = getBusStaccLoginCredentials();
    await this.enterMobileNumber(page, mobileNumber);
  }

  static async clickGetOtpButton(page: Page): Promise<void> {
    const sendOtpButton = page.getByRole('button', {
      name: /^(get otp|send otp)$/i,
    });
    await expect(sendOtpButton).toBeVisible();
    await expect(sendOtpButton).toBeEnabled();
    await sendOtpButton.click();
  }

  static async verifyOtpPage(
    page: Page,
    mobileNumber = getBusStaccLoginCredentials().mobileNumber,
  ): Promise<void> {
    // Along with the OTP form, the masked/confirmed phone number is also verified.
    await expect(page.locator(LoginPageLocators.otpInput(0))).toBeVisible();
    await expect(page.locator('body')).toContainText(
      `We have sent an OTP on +91 ${mobileNumber}`,
    );
  }

  static async enterOtp(page: Page, otp: string): Promise<void> {
    // The UI has a separate input for each OTP digit, so fill and verify digit-by-digit.
    for (let index = 0; index < otp.length; index += 1) {
      const input = page.locator(LoginPageLocators.otpInput(index));
      await input.fill(otp[index]);
      await expect(input).toHaveValue(otp[index]);
    }
  }

  static async verifyOtpFieldAcceptsInput(page: Page): Promise<void> {
    const { otp } = getBusStaccLoginCredentials();
    await this.enterOtp(page, otp);
  }

  static async verifyLoginButtonWorks(page: Page): Promise<void> {
    const loginButton = page.locator(LoginPageLocators.validateOtpButton);
    await expect(loginButton).toBeVisible();
    await expect(loginButton).toBeEnabled();
    await loginButton.click();
  }

  static async verifyBusHomePage(page: Page, appUrl: string): Promise<void> {
    // Comparing the host makes the app-redirect check reliable even if the URL's path/query changes.
    const expectedHost = new URL(appUrl).hostname;
    await page.waitForURL((url) => url.hostname === expectedHost, {
      timeout: 40_000,
    });
    await expect(page.locator(LoginPageLocators.busFromButton)).toBeVisible();
    await expect(page.locator(LoginPageLocators.busFromButton)).toBeEnabled();
  }
}
