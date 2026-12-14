import { defineConfig } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { ENV, STORAGE_STATE } from './config/env.config';

const isCI = !!process.env.CI;
const FULL_HD = { width: 1920, height: 1080 };

const specProject = {
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  dependencies: ['setup'],
  use: { storageState: STORAGE_STATE },
};

type SuiteFile = { specs: string[]; tag?: string };

// Every suites/<name>.suite.json becomes a project called <name>
const suitesDir = path.join(__dirname, 'suites');
const suiteProjects = fs.existsSync(suitesDir)
  ? fs
    .readdirSync(suitesDir)
    .filter((file) => file.endsWith('.suite.json'))
    .map((file) => {
      const suite: SuiteFile = JSON.parse(
        fs.readFileSync(path.join(suitesDir, file), 'utf-8'),
      );
      return {
        ...specProject,
        name: file.replace('.suite.json', ''),
        testMatch: suite.specs.map((spec) => `**/${spec}`),
        ...(suite.tag && { grep: new RegExp(suite.tag) }),
      };
    })
  : [];

export default defineConfig({
  outputDir: './test-results',

  // ---------- Timeouts ----------
  timeout: 180000,                        // 3 minutes per test
  globalTimeout: isCI ? 3600000 : 0,      // 1 hour for the whole run on CI, no limit locally
  expect: {
    timeout: 15000,                       // 15 seconds per expect() assertion
  },

  // ---------- Execution ----------
  fullyParallel: false,
  workers: 1,
  retries: isCI ? 1 : 0,
  forbidOnly: isCI,                       // fail CI if a test.only was left in
  maxFailures: isCI ? 10 : 0,             // stop CI run after 10 failures
  reportSlowTests: { max: 5, threshold: 60000 }, // flag tests slower than 60 seconds

  // ---------- Reporting ----------
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright', {
      resultsDir: 'allure-results',
      detail: true,                       // set false to hide raw Playwright steps (click, fill...)
      suiteTitle: true,
      environmentInfo: {
        Browser: ENV.browser,
        BaseURL: ENV.baseUrl,
        Headless: String(ENV.headless),
      },
    }],
  ],

  // ---------- Shared browser settings ----------
  use: {
    baseURL: ENV.baseUrl,
    channel: ENV.channel,
    headless: ENV.headless,

    // Headed: real maximized window. Headless: fixed Full HD "screen".
    // Do not add devices[...] to any project - it conflicts with viewport: null.
    viewport: ENV.headless ? FULL_HD : null,
    launchOptions: {
      args: ENV.headless
        ? [`--window-size=${FULL_HD.width},${FULL_HD.height}`]
        : ['--start-maximized'],
    },

    actionTimeout: 20000,                 // 20 seconds for click, fill, selectOption etc.
    navigationTimeout: 120000,            // 2 minutes for goto, reload, waitForURL

    screenshot: 'only-on-failure',
    video: { mode: 'retain-on-failure', size: FULL_HD },
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',
  },

  projects: [
    { name: 'setup', testDir: './tests/setup', testMatch: '**/*.setup.ts' },
    { name: 'specs', ...specProject },    // all specs; use this in VS Code
    ...suiteProjects,
  ],
});