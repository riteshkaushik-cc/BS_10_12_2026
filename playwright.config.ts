import { defineConfig } from '@playwright/test';
import * as path from 'path';
import { busStaccConfig } from './BusStacc/config';

const headed = process.env.HEADED?.toLowerCase() === 'true';

export default defineConfig({
  testDir: path.resolve(__dirname, 'BusStacc/tests'),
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
        // In headed runs, slow down actions so the browser flow can be observed.
        launchOptions: { slowMo: headed ? 700 : 0 },
        viewport: { width: 414, height: 896 },
        actionTimeout: 30_000,
        navigationTimeout: 40_000,
        screenshot: 'off',
        video: 'off',
        trace: 'off',
      },
    },
    {
      name: 'busstacc-edge-QA',
      use: {
        baseURL: busStaccConfig.appUrl,
        browserName: 'chromium',
        channel: 'msedge',
        headless: !headed,
        launchOptions: { slowMo: headed ? 700 : 0 },
        viewport: { width: 414, height: 896 },
        actionTimeout: 30_000,
        navigationTimeout: 40_000,
        screenshot: 'off',
        video: 'off',
        trace: 'off',
      },
    },
    {
      name: 'busstacc-firefox-QA',
      use: {
        baseURL: busStaccConfig.appUrl,
        browserName: 'firefox',
        headless: !headed,
        launchOptions: { slowMo: headed ? 700 : 0 },
        viewport: { width: 414, height: 896 },
        actionTimeout: 30_000,
        navigationTimeout: 40_000,
        screenshot: 'off',
        video: 'off',
        trace: 'off',
      },
    },
    {
      name: 'busstacc-webkit-QA',
      use: {
        baseURL: busStaccConfig.appUrl,
        browserName: 'webkit',
        headless: !headed,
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
