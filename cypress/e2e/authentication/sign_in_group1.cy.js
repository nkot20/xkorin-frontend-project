describe("Institution Sign In  - successful cases", () => {
    it("Contains the fields 'email' and 'password'", () => {
        cy.visit("/sign-in");
        cy.get("#email").should("exist");
        cy.get("#password").should("exist"); 
    });

    it("Institution Sign In  with correct credentials", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/institution"); 
    });
});

//Institution Sign In  with incorrect credentials
describe("Institution Sign In  - unsuccessful cases", () => {

    it("Institution Sign In  with incorrect email", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4MinstitutionAdmingmail.com");
        cy.get('input[id="password"]').type("Elohim237#");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('Please enter a valid email address');
    });

    it("Institution Sign In  with non registered email", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4Minstitution1245zzAdmin@gmail.com");
        cy.get('input[id="password"]').type("Elohim237#");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('User not found');
    });

    it("Institution Sign In  with missing email", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]');
        cy.get('input[id="password"]').type("Elohim237#");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('Email address is required');
    });

    it("Institution Sign In  with wrong password", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
        cy.get('input[id="password"]').type("Elohim123");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        //cy.contains('Incorrect Credentials');
        cy.contains('Invalid credentials');
    });

    it("Institution Sign In  with missing password", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
        cy.get('input[id="password"]');
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('Password is required');
    });

    it("Institution Sign In  with non confirmed account", () => {
        //Intercept all POST requests
        cy.intercept('POST', '**').as('anyPostRequest');
        cy.visit("/sign-in");
        // cy.get('input[id="email"]').type("themainInstitution@m4moveralls.org");
        // cy.get('input[id="password"]').type("@theMainEvent1");
        cy.get('input[id="email"]').type("kong@wellington.ph");
        cy.get('input[id="password"]').type("#D0nkey-kong5");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('Please confirm your account');
        cy.wait('@anyPostRequest').then((interception) => {
            // cy.log('Called URL : ', interception.request.url); // shows called URL in console
            // cy.log('Sent datas : ', interception.request.body); // shows sent datas
            // Verify HTTP response code
            expect(interception.response.statusCode).to.eq(401); 
        });
    });

});
