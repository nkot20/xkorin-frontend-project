describe("Sign Up - Step 3", () => {
    it("The page displays", () => {
        cy.visit('/confirmation-required');
        cy.contains(/step 3/i).should("be.visible");
    });
});