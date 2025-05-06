import { defineConfig } from "cypress";
import { devServer } from "@cypress/webpack-dev-server";
import { AngularWebpackPlugin } from "@ngtools/webpack";

export default defineConfig({
  component: {
    devServer(devServerConfig) {
      return devServer({
        ...devServerConfig,
        framework: "angular",
        webpackConfig: {
          module: {
            rules: [
              {
                test: /\.ts$/,
                loader: "@ngtools/webpack",
              },
            ],
          },
          plugins: [
            new AngularWebpackPlugin({
              tsconfig: "tsconfig.json",
              jitMode: true,
            }),
          ],
        },
      });
    },
    specPattern: [
      "cypress/component/program/create-program.component.cy.ts",
      "cypress/component/program/list-participants.component.cy.ts",
      "cypress/component/participant/add-participant-modal.component.cy.ts",
    ],
    supportFile: "cypress/support/component.ts",
    fixturesFolder: "cypress/fixtures",
    videosFolder: "cypress/videos",
    screenshotsFolder: "cypress/screenshots",
  },

  //specPattern: 'src/app/**/*.cy.ts',
  reporter: "cypress-mochawesome-reporter",

  reporterOptions: {
    reportDir: "cypress/reports",
    reportFilename: "reports",
    charts: true,
    reportPageTitle: "Component Tests Report",
    embeddedScreenshots: true,
    inlineAssets: true,
  },

  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
//Cmd personalized for the test: npx cypress run --component --browser edge --reporter mochawesome
