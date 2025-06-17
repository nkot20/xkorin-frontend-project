import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    baseUrl: "http://localhost:4200/front-office",
    //baseUrl: "http://185.98.139.202:4200/front-office",
    supportFile: 'cypress/support/commands.ts',
  },
  
});
