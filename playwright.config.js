const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'https://localhost:4173/',
    browserName: 'chromium',
    headless: true,
    ignoreHTTPSErrors: true,
    serviceWorkers: 'block',
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'openssl req -x509 -newkey rsa:2048 -keyout tests/dev-key.pem -out tests/dev-cert.pem -days 1 -nodes -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" && node tests/https-server.js',
    url: 'https://localhost:4173/index.html',
    reuseExistingServer: !process.env.CI,
    ignoreHTTPSErrors: true,
    timeout: 30000
  }
});
