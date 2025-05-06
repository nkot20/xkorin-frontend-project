describe("Sign in - successful cases", () => {
    it("Contains the fields 'email' and 'password'", () => {
        cy.visit("/sign-in");
        cy.get("#email").should("exist");
        cy.get("#password").should("exist"); 
    });

    it("Sign in with correct credentials", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("juniortagne2001@gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('You have successfully logged in!');
        cy.url().should('contain', "/dashboards/sme");
    });
});

//Sign in with incorrect credentials
describe("Sign in - unsuccessful cases", () => {
    it("Sign in with incorrect email", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("juniortagne2001gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains(' Please enter a valid email address');
    });

    it("Sign in with non registered email", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("tagne2001532@gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('Incorrect Credentials');
    });

    it("Sign in with missing email", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]');
        cy.get('input[id="password"]').type("Elohim237");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('Email address is required');
    });

    it("Sign in with wrong password", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("juniortagne2001@gmail.com");
        cy.get('input[id="password"]').type("Elohim123");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('Incorrect Credentials');
    });

    it("Sign in with missing password", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("juniortagne2001@gmail.com");
        cy.get('input[id="password"]');
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('Password is required');
    });

    it("Sign in with non confirmed account", () => {
        //Intercept all POST requests
        cy.intercept('POST', '**').as('anyPostRequest');

        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("themainevent@m4moveralls.org");
        cy.get('input[id="password"]').type("@theMainEvent1");
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.contains('Please confirm your account');
        cy.wait('@anyPostRequest').then((interception) => {
            // cy.log('Called URL : ', interception.request.url); // shows called URL in console
            // cy.log('Sent datas : ', interception.request.body); // shows sent datas
            // Vérify HTTP response code
            expect(interception.response.statusCode).to.eq(401); 
        });
    });

});
