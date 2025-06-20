describe("logout - from normal session", () => {

    it("Log out of a normal session", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/institution");
        cy.contains('Dashboard');
        cy.wait(3000);
        cy.get('.mat-mdc-button-touch-target').first().click(); // click on the little "user" icon
        cy.contains('Sign out').click();
        cy.url().should('contain', "/sign-out");
        cy.wait(6000);
        cy.url().should('contain', "/home");
         // Verify that localStorage and sessionStorage are empty
        cy.window().then((win) => {
        expect(win.localStorage.length).to.eq(0);
        });
        cy.window().then((win) => {
        expect(win.sessionStorage.length).to.eq(0);
        });

        // or verify that some specific fields are not present on localStorage & sessionStorage
        // cy.window().then((win) => {
        //     expect(win.localStorage.getItem('user')).to.be.null;
        //     expect(win.sessionStorage.getItem('accessToken')).to.be.null;
        //     expect(win.sessionStorage.getItem('institutionId')).to.be.null;
        // });
    });

});