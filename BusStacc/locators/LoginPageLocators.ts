export const LoginPageLocators = {
  welcomeText: 'text=Welcome to Tripstacc!',
  mobileNumberField:
    '#txtMobileNo, input[aria-label="10 digit mobile number"], input[placeholder="10 digit mobile number"]',
  sendOtpButton: '#btnLogin',
  otpInput: (index: number) => `#n${index}`,
  validateOtpButton: '#validateOtp',
  busFromButton: "button[aria-label='From']",
};
