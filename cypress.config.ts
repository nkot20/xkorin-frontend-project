import { defineConfig } from 'cypress';

export default defineConfig({
  component: {
    devServer: {
      framework: 'angular',
      bundler: 'webpack',
    },
    specPattern: 'cypress/component/project.component.cy.ts',
    supportFile: 'cypress/support/component.ts',
    fixturesFolder: 'cypress/fixtures',
    videosFolder: 'cypress/videos',
    screenshotsFolder: 'cypress/screenshots'
  },
  //specPattern: 'src/app/**/*.cy.ts',
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    reportDir: "cypress/reports",
    reportFilename: "reports",
    charts: true,
    reportPageTitle: 'Component Tests Report',
    embeddedScreenshots: true,
    inlineAssets: true
  }
});