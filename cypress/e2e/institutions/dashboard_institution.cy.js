describe("Dashboard institution page displays", () => {

    it("The page displays", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/institution");
        cy.contains('Dashboard');
    });

});