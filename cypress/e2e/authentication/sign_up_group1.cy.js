describe("Sign Up - Group 1 - Successful Cases", () => {
    it("The page displays", () => {
        cy.visit('/sign-up');
        cy.contains(/Sign up/i).should("be.visible");
    });

    it("Sign Up - Group 1 - Correct Credentials", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("Kong");
        cy.get('input[formcontrolname="email"]').type("kong@wellington.ph");
        cy.get('input[formcontrolname="password"]').type("#D0nkey-kong5");
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign Up').click();
        //If Form is correct, it redirect to step 3: Email verification
        cy.url().should('contain', '/confirmation-required');
    });

});

describe("Sign Up - Group 1 - Wrong Credentials Cases", () => {
    it("Sign Up with incorrect 'Email'", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("Main Event");
        cy.get('input[formcontrolname="email"]').type("erwin.bidzanainstitutsaintjean.org");
        cy.get('input[formcontrolname="password"]').type("#Justfeel1vibe");
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('input[type="checkbox"]').check();
        cy.get('button').should('be.disabled');
        cy.contains('Please enter a valid email address');
    });

    it("Sign Up with Email already registered", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("Main Event");
        cy.get('input[formcontrolname="email"]').type("juniortagne2001@gmail.com");
        cy.get('input[formcontrolname="password"]').type("#Justfeel1vibe");
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign Up').click()
        cy.contains('A user with this email already exists.');
    });

    it("Sign Up with a weak password", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("The Main Event");
        cy.get('input[formcontrolname="email"]').type("erwin.bidzana1@institutsaintjean.org");
        cy.get('input[formcontrolname="password"]').type("weakpassword");
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('button').should('be.disabled');
        cy.contains(' Password must contain at least 8 characters, including an uppercase letter, a lowercase letter, a number, and a special character.');
    });
});

describe("Sign Up - Group 1 - Missing Credentials Cases", () => {
    it("Sign up with missing 'Full Name'", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').click();
        cy.get('input[formcontrolname="email"]').type("erwin.bidzana@institutsaintjean.org");
        cy.get('input[formcontrolname="password"]').type("#Justfeel1vibe");
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('input[formcontrolname="company"]').type("M for M OVERALLS");
        cy.get('input[type="checkbox"]').check();
        cy.get('button').should('be.disabled');
        cy.contains('Full name is required');
    });

    it("Sign Up with missing 'Email'", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("Main Event");
        cy.get('input[formcontrolname="email"]').click();
        cy.get('input[formcontrolname="password"]').type("#Justfeel1vibe");
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('input[formcontrolname="company"]').type("M for M OVERALLS");
        cy.get('input[type="checkbox"]').check();
        cy.get('button').should('be.disabled');
        cy.contains('Email address is required');
    });

    it("Sign Up with missing 'Password'", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("Main Event");
        cy.get('input[formcontrolname="email"]').type("erwin.bidzana@institutsaintjean.org");
        cy.get('input[formcontrolname="password"]').click();
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('input[type="checkbox"]').check();
        cy.get('button').should('be.disabled');
        cy.contains("Password is required");
    });

    it("Sign Up with missing 'Profile'", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("Main Event");
        cy.get('input[formcontrolname="email"]').type("erwin.bidzana@institutsaintjean.org");
        cy.get('input[formcontrolname="password"]').type("#Justfeel1vibe");
        cy.get('#profil-select').type('{esc}');
        cy.get('input[formcontrolname="company"]').type("M for M OVERALLS");
        cy.get('input[type="checkbox"]').check();
        cy.get('button').should('be.disabled');
        cy.contains("Profile is required");
    });

    it("Sign Up with missing 'Company'", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("Main Event");
        cy.get('input[formcontrolname="email"]').type("erwin.bidzana@institutsaintjean.org");
        cy.get('input[formcontrolname="password"]').type("#Justfeel1vibe");
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('input[formcontrolname="company"]').click();
        cy.get('#compagny-select').click();
        cy.contains('SME').click();
        cy.get('input[type="checkbox"]').check();
        cy.get('button').should('be.disabled');
        cy.contains("Company is required");
    });

    it("Sign Up with missing 'Company Status'", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("Main Event");
        cy.get('input[formcontrolname="email"]').type("erwin.bidzana@institutsaintjean.org");
        cy.get('input[formcontrolname="password"]').type("#Justfeel1vibe");
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('input[formcontrolname="company"]').type("M for M OVERALLS");
        cy.get('#compagny-select').type('{esc}');
        cy.get('input[type="checkbox"]').check();
        cy.get('button').should('be.disabled');
        cy.contains("Company status is required");
    });

    it("Sign Up without agreeing with Terms and Privacy Policy", () => {
        cy.visit('/sign-up');
        cy.get('input[formcontrolname="username"]').type("Main Event");
        cy.get('input[formcontrolname="email"]').type("erwin.bidzana1@institutsaintjean.org");
        cy.get('input[formcontrolname="password"]').type("#Justfeel1vibe");
        cy.contains('Profile Category').click();
        cy.contains('Program Providers Actors').click();
        cy.get('button').should('be.disabled');
    });

});