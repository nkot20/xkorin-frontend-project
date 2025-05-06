describe("Sign Up - Step 1.", () => {
    it("The page displays", () => {
        cy.visit('/profile-choice');
        cy.contains(/step 1/i).should("be.visible");
    });

    it("Select one profile and continue", () => {
        cy.visit("/profile-choice");
        cy.contains('owner').click();
        cy.contains('button', 'Join us').click();
        cy.url().should('contain', '/sign-up');
    });

    it("Continue without selecting profile", () => {
        cy.visit("/profile-choice");
        cy.get('button').should('be.disabled');
        cy.url().should('contain', '/profile-choice');
    });
    
    it("Select many profiles and Continue", () => {
        cy.visit("/profile-choice");
        cy.get('input[type="radio"]').each(($el) => {
            cy.wrap($el).check();
        }); // Select all the categories one by one.
        cy.contains('button', 'Join us').click();
        cy.url().should('contain', '/sign-up');
    });
});