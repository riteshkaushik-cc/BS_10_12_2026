import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '.env') });

export const busStaccConfig = {
  loginUrl:
    process.env.BUSSTACC_LOGIN_URL ||
    'https://qa-sso.ai-loyalty.com/login/QA-IDFC-BS-20261030',
  appUrl: process.env.BUSSTACC_APP_URL || 'https://qa-bus.tripstacc.com',
  mobileNumber: process.env.BUSSTACC_MOBILE,
  otp: process.env.BUSSTACC_OTP,
};

export function getBusStaccMobileNumber(): string {
  const { mobileNumber } = busStaccConfig;

  if (!mobileNumber) {
    throw new Error(
      'Set BUSSTACC_MOBILE in BusStacc/.env before running login OTP request tests.',
    );
  }
  if (!/^\d{10}$/.test(mobileNumber)) {
    throw new Error('BUSSTACC_MOBILE must contain exactly 10 digits.');
  }

  return mobileNumber;
}

export function getBusStaccLoginCredentials(): {
  mobileNumber: string;
  otp: string;
} {
  const mobileNumber = getBusStaccMobileNumber();
  const { otp } = busStaccConfig;
  if (!otp) {
    throw new Error(
      'Set BUSSTACC_MOBILE and BUSSTACC_OTP in BusStacc/.env before running BusStacc tests.',
    );
  }
  if (!/^\d{4}$/.test(otp)) {
    throw new Error('BUSSTACC_OTP must contain exactly 4 digits.');
  }

  return { mobileNumber, otp };
}
