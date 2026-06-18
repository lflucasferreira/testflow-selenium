module.exports = {
  require: ['tests/hooks.js'],
  timeout: 120000,
  reporter: process.env.CI ? 'allure-mocha' : 'mochawesome',
  ...(process.env.CI
    ? { 'reporter-option': ['resultsDir=allure-results'] }
    : {
        'reporter-options': {
          reportDir: 'reports',
          reportFilename: 'selenium-report',
          overwrite: false,
          html: true,
          json: true,
          quiet: true,
        },
      }),
  spec: 'tests/**/*.test.js',
}
