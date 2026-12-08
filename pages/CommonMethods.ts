import { Page } from '@playwright/test';
import { busStaccConfig, getBusStaccLoginCredentials } from '../config';
import { LoginPage } from './LoginPage';

export class BaseHelper {
  static async launchAndLogin(page: Page): Promise<void> {
    const { mobileNumber, otp } = getBusStaccLoginCredentials();

    await LoginPage.open(page, busStaccConfig.loginUrl);
    await LoginPage.verifyLoginPage(page);
    await LoginPage.enterMobileNumber(page, mobileNumber);
    await LoginPage.clickGetOtpButton(page);
    await LoginPage.verifyOtpPage(page, mobileNumber);
    await LoginPage.enterOtp(page, otp);
    await LoginPage.verifyLoginButtonWorks(page);
    await LoginPage.verifyBusHomePage(page, busStaccConfig.appUrl);
  }
}
