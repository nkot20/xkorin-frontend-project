import './commands'

import { mount } from 'cypress/angular'

// Augment the Cypress namespace to include type definitions for
declare global {
  namespace Cypress {
    interface Chainable {
      mount: typeof mount
    }
  }
}

Cypress.Commands.add('mount', mount)
//Example use: cy.mount(MyComponent)