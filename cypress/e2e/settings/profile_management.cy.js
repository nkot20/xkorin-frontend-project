describe("Account page displays", () => {

    it("The page displays", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("gaucho@wellington.ph");
        cy.get('input[id="password"]').type("The_Real_G@uch012");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/sme");
        cy.contains('Dashboard');
        cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
        cy.contains('Profile').click();
        cy.url().should('contain', "/profile");
        // the following is in comment because the display case should normally work without them
        // cy.wait(5000);
        // cy.reload();
    });
    
});