describe("Account page displays", () => {

    it("The page displays", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("apafingon@wellington.ph");
        cy.get('input[id="password"]').type("@PAfingon14");
        // cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboard");
        //cy.contains('Dashboard');  //Removed because of the refresh issue
        cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
        cy.contains('Settings').click();
        // the following is in comment because the display case should normally work without them
        // cy.wait(5000);
        // cy.reload();
        cy.contains('Full Name');
        cy.contains('Email');
        cy.contains('Mobile number');
    });
    
});


describe("Update informations, successful cases", () => {

    it("update your name", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("apafingon@wellington.ph");
        cy.get('input[id="password"]').type("@PAfingon14");
        // cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.wait(5000);
        cy.url().should('contain', "/dashboard");
        // cy.contains('Dashboard');
        cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
        cy.contains('Settings').click();
        // cy.reload();
        // cy.wait(5000);
        cy.contains('Full Name');
        cy.contains('Email');
        cy.contains('Mobile number');
        //cy.get('label:contains("Full Name")').closest('div').find('input').clear().type('Apa14');
        cy.get('input[formcontrolname="name"]').clear().type('Apa14');   
        //cy.get('label:contains("Full Name")').click().clear().type('Apa14');
        cy.contains('Save').click();
        //cy.contains('Profile updated successfully');
        cy.wait(5000);
       //cy.contains('Apa14');
       //cy.get('label:contains("Full Name")').closest('div').find('input').should('have.value', 'Apa14');
       cy.get('input[formcontrolname="name"]').should('have.value', 'Apa14');
    });

    // it("update your email", () => {
    //     cy.visit("/sign-in");
    //     cy.get('input[id="email"]').type("apafingon@wellington.ph");
    //     cy.get('input[id="password"]').type("@PAfingon14");
    //     // cy.get('input[type="checkbox"]').check();
    //     cy.contains('button', 'Sign in').click();
    //     cy.url().should('contain', "/dashboard");
    //     // cy.contains('Dashboard');
    //     cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
    //     cy.contains('Settings').click();
    //     // cy.reload();
    //     // cy.wait(5000);
    //     cy.contains('Full Name');
    //     cy.contains('Email');
    //     cy.contains('Mobile number');
    //     cy.get('label:contains("Email Address")').closest('div').find('input').clear({force: true}).type('Apa14@wellington.ph');
    //     cy.contains('Save').click();
    //     //cy.contains('Profile updated successfully');
    //     cy.wait(5000);
    //     //cy.contains('Apa14');
    //     cy.get('label:contains("Email Address")').closest('div').find('input').should('have.value', 'Apa14@wellington.ph');
    // });

    // it("Update email and sign in with the new one", () => {
    //     cy.visit("/sign-in");
    //     cy.get('input[id="email"]').type("Apa14@wellington.ph");
    //     cy.get('input[id="password"]').type("The_Real_G@uch012");
    //     // cy.get('input[type="checkbox"]').check();
    //     cy.contains('button', 'Sign in').click();
    //     cy.url().should('contain', "/dashboard");
    //     // cy.contains('Dashboard');
    //     cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
    //     cy.contains('Settings').click();
    //     // cy.reload();
    //     // cy.wait(5000);
    //     cy.contains('Full Name');
    //     cy.contains('Email');
    //     cy.contains('Mobile number');
    //     cy.get('label:contains("Email Address")').closest('div').find('input').clear({force: true}).type('gaucho@wellington.ph');
    //     cy.contains('Save').click();
    //     //cy.contains('Profile updated successfully');
    //     cy.wait(5000);
    //     cy.get('label:contains("Email Address")').closest('div').find('input').should('have.value', 'gaucho@wellington.ph');
    //     cy.go('back');
    //     cy.url().should('contain', "/dashboard");
    //     cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
    //     cy.clearLocalStorage(); // to remove when the log out problem will be fixed
    //     cy.contains('Sign out').click();
    //     cy.url().should('contain', "/sign-out");
    //     cy.wait(6000);
    //     cy.url().should('contain', "/home");
    //     cy.contains(/Sign In/i).click();
    //     cy.url().should('include', '/sign-in');
    //     cy.get('input[id="email"]').type("apafingon@wellington.ph");
    //     cy.get('input[id="password"]').type("@PAfingon14");
    //     // cy.get('input[type="checkbox"]').check();
    //     cy.contains('button', 'Sign in').click();
    //     cy.url().should('contain', "/dashboard");
    //     // cy.contains('Dashboard');
    // });

    // it("update your phone number", () => {
    //     //Sign in and land the account management page
    //     cy.visit("/sign-in");
    //     cy.get('input[id="email"]').type("apafingon@wellington.ph");
    //     cy.get('input[id="password"]').type("@PAfingon14");
    //     // cy.get('input[type="checkbox"]').check();
    //     cy.contains('button', 'Sign in').click();
    //     cy.url().should('contain', "/dashboard");
    //     // cy.contains('Dashboard');
    //     cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
    //     cy.contains('Settings').click();
    //     // cy.reload();
    //     // cy.wait(5000);
    //     cy.contains('Full Name');
    //     cy.contains('Email');
    //     cy.contains('Mobile number');
    //     // Update your phone number
    //     cy.get('label:contains("Phone number")').closest('div').find('input').clear().type('+237695959595');
    //     cy.contains('Save').click();
    //     //cy.contains('Profile updated successfully');
    //     cy.wait(5000);
    //    cy.get('label:contains("Phone number")').closest('div').find('input').should('have.value', '237695959595');
    // });

    // it("update your marital status", () => {
    //     //Sign in and land the account management page
    //     cy.visit("/sign-in");
    //     cy.get('input[id="email"]').type("apafingon@wellington.ph");
    //     cy.get('input[id="password"]').type("@PAfingon14");
    //     // cy.get('input[type="checkbox"]').check();
    //     cy.contains('button', 'Sign in').click();
    //     cy.url().should('contain', "/dashboard");
    //     // cy.contains('Dashboard');
    //     cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
    //     cy.contains('Settings').click();
    //     // cy.reload();
    //     // cy.wait(5000);
    //     cy.contains('Full Name');
    //     cy.contains('Email');
    //     cy.contains('Mobile number');
    //     // Update your matrimonial status
    //     //cy.get('label:contains("Matrimonial status")').closest('div').click();
    //     cy.get('label:contains("Marital Status")').click();
        
    //     // Wait for the listbox to appear
    //     cy.get('[role="listbox"]').should('be.visible');

    //     // Select the desired level
    //     cy.get('[role="option"]').contains('Married').click();

    //     // Verifiy that the listbox has disappeared
    //     cy.get('[role="listbox"]').should('not.be.visible');

    //     cy.contains('Save').click();
    //     //cy.contains('Profile updated successfully');
    //     cy.wait(5000);
    //    cy.get('label:contains("Marital Status")').closest('div').should('contain', 'Married');
    // });

    // it("update your level of education", () => {
    //     //Sign in and land the account management page
    //     cy.visit("/sign-in");
    //     cy.get('input[id="email"]').type("apafingon@wellington.ph");
    //     cy.get('input[id="password"]').type("@PAfingon14");
    //     // cy.get('input[type="checkbox"]').check();
    //     cy.contains('button', 'Sign in').click();
    //     cy.url().should('contain', "/dashboard");
    //     // cy.contains('Dashboard');
    //     cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
    //     cy.contains('Settings').click();
    //     // cy.reload();
    //     // cy.wait(5000);
    //     cy.contains('Full Name');
    //     cy.contains('Email');
    //     cy.contains('Mobile number');
    //     // Update your education level
    //     cy.get('label:contains("Education Level")').closest('div').click();

    //     // Wait for the listbox to appear
    //     cy.get('[role="listbox"]').should('be.visible');

    //     // scroll on the listbox
    //     cy.get('[role="listbox"]').scrollTo('bottom');

    //     // Select the desired level
    //     cy.get('[role="option"]').contains('Masters').click();

    //     // Verifiy that the listbox has disappeared
    //     cy.get('[role="listbox"]').should('not.be.visible');

    //     cy.contains('Save').click();
    //     //cy.contains('Profile updated successfully');
    //     cy.wait(5000);
    //    cy.get('label:contains("Education Level")').closest('div').should('contain', 'Masters');
    // });

    // it("update your company logo", () => {
    //     //Sign in and land the account management page
    //     cy.visit("/sign-in");
    //     cy.get('input[id="email"]').type("apafingon@wellington.ph");
    //     cy.get('input[id="password"]').type("@PAfingon14");
    //     // cy.get('input[type="checkbox"]').check();
    //     cy.contains('button', 'Sign in').click();
    //     cy.url().should('contain', "/dashboard");
    //     // cy.contains('Dashboard');
    //     cy.get('mat-icon[data-mat-icon-name="user-circle"]').parents('button').click();
    //     cy.contains('Settings').click();
    //     // cy.reload();
    //     // cy.wait(5000);
    //     cy.contains('Full Name');
    //     cy.contains('Email');
    //     cy.contains('Mobile number');
    //     // Update your company logo
    //     let logo = 'Wellington_Phoenix_logo.jpeg';
    //     cy.get('input[type="file"]').attachFile(logo, { subjectType: 'input' });
    //     cy.contains('Save').click();
    //     //cy.contains('Profile updated successfully');
    //     cy.wait(5000);
    //     //cy.contains(logo);
    //     cy.go('back');
    //     cy.url().should('contain', "/dashboard");
    //     //cy.get('img[src*="Wellington_Phoenix_logo.jpeg"]').should('be.visible');
    //     cy.get('img')
    //     .should('have.attr', 'src')
    //     .and('include', logo);
    // });

});