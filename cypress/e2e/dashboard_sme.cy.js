describe("Dashboard SME page displays", () => {

    it("The page displays", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("juniortagne2001@gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/sme");
        cy.contains('Dashboard');
    });

});