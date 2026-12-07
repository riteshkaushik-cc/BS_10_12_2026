import { defineConfig } from '@playwright/test';
import * as path from 'path';
import { busStaccConfig } from './config';

const headed = process.env.HEADED?.toLowerCase() === 'true';

export default defineConfig({
  testDir: path.resolve(__dirname, 'tests'),
  testMatch: '**/*.test.ts',
  timeout: 120_000,
  expect: {
    timeout: 30_000,
  },
  fullyParallel: false,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: path.resolve(__dirname, 'playwright-report'), open: 'never' }],
  ],
  outputDir: path.resolve(__dirname, 'test-results'),
  projects: [
    {
      name: 'busstacc-chrome-QA',
      use: {
        baseURL: busStaccConfig.appUrl,
        browserName: 'chromium',
        channel: 'chrome',
        headless: !headed,
        // Headed run me actions ko dheere chalate hain taaki browser flow observe ho sake.
        launchOptions: { slowMo: headed ? 700 : 0 },
        viewport: { width: 414, height: 896 },
        actionTimeout: 30_000,
        navigationTimeout: 40_000,
        screenshot: 'off',
        video: 'off',
        trace: 'off',
      },
    },
  ],
});
