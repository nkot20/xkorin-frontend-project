describe("Security page displays", () => {

    it("The page displays", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("gaucho@wellington.ph");
        cy.get('input[id="password"]').type("The_Real_G@uch012");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/sme");
        cy.contains('Dashboard');
        cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
        cy.contains('Settings').click();
        cy.reload();
        cy.wait(5000);
        cy.get('mat-icon[data-mat-icon-namespace="heroicons_outline"]').parents('button').first().click();
        //cy.contains('Account').closest('div').find('button').click();
        cy.contains('Security').click();
        // the following is in comment because the display case should normally work without them
        // cy.wait(5000);
        // cy.reload();
        cy.contains('Current password');
        cy.contains('New password');
    });
    
});


describe("Change password - successful cases", () => {

    it("Change password with the valid password type", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("gaucho@wellington.ph");
        cy.get('input[id="password"]').type("The_Real_G@uch012");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/sme");
        cy.contains('Dashboard');
        cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
        cy.contains('Settings').click();
        cy.reload();
        cy.wait(5000);
        cy.get('mat-icon[data-mat-icon-namespace="heroicons_outline"]').parents('button').first().click();
        //cy.contains('Account').closest('div').find('button').click();
        cy.contains('Security').click();
        // the following is in comment because the display case should normally work without them
        // cy.wait(5000);
        // cy.reload();
        cy.contains('Current password').type('The_Real_G@uch012');
        cy.contains('New password').type('The_Real_G@uch010');
        cy.contains("Save").click();
        cy.contains('Password changed successfully');
    });

    it("Sign in with the changed password", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("gaucho@wellington.ph");
        cy.get('input[id="password"]').type("The_Real_G@uch010");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/sme");
        cy.contains('Dashboard');
        cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
        cy.contains('Settings').click();
        cy.reload();
        cy.wait(5000);
        cy.get('mat-icon[data-mat-icon-namespace="heroicons_outline"]').parents('button').first().click();
        //cy.contains('Account').closest('div').find('button').click();
        cy.contains('Security').click();
        // the following is in comment because the display case should normally work without them
        // cy.wait(5000);
        // cy.reload();
        cy.contains('Current password').type('The_Real_G@uch010');
        cy.contains('New password').type('The_Real_G@uch012');
        cy.contains("Save").click();
        cy.contains('Password changed successfully');
        cy.go('back');
        cy.url().should('contain', "/dashboards/sme");
        cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
        cy.clearLocalStorage(); // to remove when the log out problem will be fixed
        cy.contains('Sign out').click();
        cy.url().should('contain', "/sign-out");
        cy.wait(6000);
        cy.url().should('contain', "/home");
        cy.contains(/Sign In/i).click();
        cy.url().should('include', '/sign-in');
        cy.get('input[id="email"]').type("gaucho@wellington.ph");
        cy.get('input[id="password"]').type("The_Real_G@uch012");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/sme");
        cy.contains('Dashboard');
    });
    
});