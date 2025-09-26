describe("Dashboard SME page displays", () => {

    it("The page displays", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("gaucho@wellington.ph");
        cy.get('input[id="password"]').type("The_Real_G@uch012");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboard");
        cy.contains('Dashboard');
    });

});