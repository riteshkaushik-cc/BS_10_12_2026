import { expect, Page } from '@playwright/test';
import { getBusStaccLoginCredentials } from '../config';
import { LoginPageLocators } from '../locators/LoginPageLocators';

export class LoginPage {
  // Login URL config se pass hota hai, jisse QA/alternate SSO URL badalna aasaan rahe.
  static async open(page: Page, loginUrl: string): Promise<void> {
    await page.goto(loginUrl);
  }

  // Form ke basic markers aur 10-digit limit check karte hain, OTP flow se pehle.
  static async verifyLoginPage(page: Page): Promise<void> {
    const mobileField = page.locator(LoginPageLocators.mobileNumberField);
    await expect(page.locator(LoginPageLocators.welcomeText)).toBeVisible();
    await expect(mobileField).toBeVisible();
    await expect(mobileField).toHaveAttribute('maxlength', '10');
  }

  // Field me value bharne ke baad assertion confirm karti hai ki input accept hua.
  static async enterMobileNumber(page: Page, mobileNumber: string): Promise<void> {
    const mobileField = page.locator(LoginPageLocators.mobileNumberField);
    await mobileField.fill(mobileNumber);
    await expect(mobileField).toHaveValue(mobileNumber);
  }

  // Test-friendly wrapper credentials ko config se leta hai, isliye test file me secrets nahi hote.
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
    // OTP form ke saath masked/confirmed phone number bhi verify hota hai.
    await expect(page.locator(LoginPageLocators.otpInput(0))).toBeVisible();
    await expect(page.locator('body')).toContainText(
      `We have sent an OTP on +91 ${mobileNumber}`,
    );
  }

  static async enterOtp(page: Page, otp: string): Promise<void> {
    // UI me har OTP digit ka alag input hai, isliye digit-by-digit fill aur verify karte hain.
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
    // Host compare karne se URL ke path/query badalne par bhi app redirect reliably verify hota hai.
    const expectedHost = new URL(appUrl).hostname;
    await page.waitForURL((url) => url.hostname === expectedHost, {
      timeout: 40_000,
    });
    await expect(page.locator(LoginPageLocators.busFromButton)).toBeVisible();
    await expect(page.locator(LoginPageLocators.busFromButton)).toBeEnabled();
  }
}
