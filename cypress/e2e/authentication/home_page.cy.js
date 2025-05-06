describe("Home Page Visuals", () => {
  it("The Home Page Contains 'Inclusive Confidence index'", () => {
    cy.visit("/home");
    cy.contains(/inclusive confidence index/i).should("be.visible");
  });
});

describe("Go to SignIn", () => {
  it("Find the SignIn button an go to the page", () => {
    cy.visit("/home");
    cy.contains(/Sign In/i).click();
    cy.url().should('include', '/sign-in');
  });
});

describe("Go to SignUp", () => {
  it("Find the SignUP button an go to the page", () => {
    cy.visit("/home");
    cy.contains(/Sign Up/i).click();
    cy.url().should('include', '/profile-choice');
  });
});