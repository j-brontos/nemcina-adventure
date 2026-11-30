import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 45_000,
  use: {baseURL: 'http://127.0.0.1:4173', screenshot: 'only-on-failure'},
  webServer: {command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort', url: 'http://127.0.0.1:4173'},
  projects: [
    {name: 'desktop', use: {browserName: 'chromium', launchOptions: {executablePath: process.env.CHROMIUM_PATH}}},
    {name: 'touch', use: {...devices['Pixel 7 landscape'], browserName: 'chromium', launchOptions: {executablePath: process.env.CHROMIUM_PATH}}},
    {name: 'iphone', use: {...devices['iPhone 15 landscape'], browserName: 'webkit'}},
    {name: 'ipad', use: {...devices['iPad (gen 7) landscape'], browserName: 'webkit'}},
  ],
});
