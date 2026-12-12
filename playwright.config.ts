import { defineConfig, devices } from '@playwright/test'

const externalUrl = process.env.PLAYWRIGHT_BASE_URL
const basePath = `${(process.env.PAGES_BASE_PATH ?? '').replace(/\/$/, '')}/`
const localUrl = `http://localhost:4173${basePath}`

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: externalUrl || localUrl,
    trace: 'retain-on-failure',
  },
  webServer: externalUrl ? undefined : {
    command: process.env.PLAYWRIGHT_PREBUILT
      ? 'npm run preview -- --port 4173 --strictPort'
      : 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: localUrl,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
