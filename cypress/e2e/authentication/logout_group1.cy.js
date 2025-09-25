describe("logout - from normal session", () => {

    it("Log out of a normal session", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/institution");
        //cy.contains('Dashboard');
        cy.wait(3000);
        cy.get('.mat-mdc-button-touch-target').first().click(); // click on the little "user" icon
        cy.contains('Sign out').click();
        // cy.url().should('contain', "/sign-out");
        // cy.wait(6000);
        // cy.url().should('contain', "/home");
         // Verify that localStorage and sessionStorage are empty
        cy.window().then((win) => {
        expect(win.localStorage.length).to.eq(0);
        });
        cy.window().then((win) => {
        expect(win.sessionStorage.length).to.eq(0);
        });
        cy.wait(1500);
        //Verify that session cookies no longer exist
        cy.getCookie('refreshToken').should('not.exist');
        //cy.getCookie('connect.sid').should('not.exist');
        cy.getCookie('accessToken').should('not.exist');


        // or verify that some specific fields are not present on localStorage & sessionStorage
        // cy.window().then((win) => {
        //     expect(win.localStorage.getItem('user')).to.be.null;
        //     expect(win.sessionStorage.getItem('accessToken')).to.be.null;
        //     expect(win.sessionStorage.getItem('institutionId')).to.be.null;
        // });
    });

});

//Test cases for redirect to sign in during the logout process
// describe("Redirect to sign in during the log out", () => {

//     it("log out then redirect to sign in", () => {
//         cy.visit("/sign-in");
//         cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
//         cy.get('input[id="password"]').type("Elohim237");
//         //cy.get('input[type="checkbox"]').check();
//         cy.contains('button', 'Sign in').click();
//         cy.url().should('contain', "/dashboards/institution");
//         //cy.contains('Dashboard');
//         cy.wait(3000);
//         cy.get('.mat-mdc-button-touch-target').first().click(); // click on the little "user" icon
//         cy.contains('Sign out').click();
//         cy.url().should('contain', "/sign-out");
//          // Verify that localStorage and sessionStorage are empty
//         cy.window().then((win) => {
//         expect(win.localStorage.length).to.eq(0);
//         });
//         cy.window().then((win) => {
//         expect(win.sessionStorage.length).to.eq(0);
//         });
//         cy.wait(1500);
//         //Verify that session cookies no longer exist
//         cy.getCookie('refreshToken').should('not.exist');
//         //cy.getCookie('connect.sid').should('not.exist');
//         cy.getCookie('accessToken').should('not.exist');
//         cy.wait(2000);
//         cy.contains(/Sign In/i).click();
//         cy.url().should('include', '/sign-in');
//     });

//     //log out - redirect to sign in - sign in 
//     it("log out, redirect to sign in then sign in", () => {
//         cy.visit("/sign-in");
//         cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
//         cy.get('input[id="password"]').type("Elohim237");
//         //cy.get('input[type="checkbox"]').check();
//         cy.contains('button', 'Sign in').click();
//         cy.url().should('contain', "/dashboards/institution");
//         //cy.contains('Dashboard');
//         cy.wait(3000);
//         cy.get('.mat-mdc-button-touch-target').first().click(); // click on the little "user" icon
//         cy.contains('Sign out').click();
//         cy.url().should('contain', "/sign-out");
//          // Verify that localStorage and sessionStorage are empty
//         cy.window().then((win) => {
//         expect(win.localStorage.length).to.eq(0);
//         });
//         cy.window().then((win) => {
//         expect(win.sessionStorage.length).to.eq(0);
//         });
//         cy.wait(1500);
//         //Verify that session cookies no longer exist
//         cy.getCookie('refreshToken').should('not.exist');
//         //cy.getCookie('connect.sid').should('not.exist');
//         cy.getCookie('accessToken').should('not.exist');
//         cy.wait(2000);
//         cy.contains(/Sign In/i).click();
//         cy.url().should('include', '/sign-in');
//         cy.get('input[id="email"]').type("gaucho@wellington.ph");
//         cy.get('input[id="password"]').type("The_Real_G@uch012");
//         //cy.get('input[type="checkbox"]').check();
//         cy.contains('button', 'Sign in').click();
//         cy.url().should('contain', "/dashboard");
//         //cy.contains('Dashboard');
//     });
// });

//Test cases for log out and sign in again
describe("Log out then sign in again", () => {

    it("log out group 1, sign in group 1", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/institution");
        //cy.contains('Dashboard');
        cy.wait(3000);
        cy.get('.mat-mdc-button-touch-target').first().click(); // click on the little "user" icon
        cy.contains('Sign out').click();
        // cy.url().should('contain', "/sign-out");
        // cy.wait(6000);
        // cy.url().should('contain', "/home");
         // Verify that localStorage and sessionStorage are empty
        cy.window().then((win) => {
        expect(win.localStorage.length).to.eq(0);
        });
        cy.window().then((win) => {
        expect(win.sessionStorage.length).to.eq(0);
        });
        cy.wait(1500);
        //Verify that session cookies no longer exist
        cy.getCookie('refreshToken').should('not.exist');
        //cy.getCookie('connect.sid').should('not.exist');
        cy.getCookie('accessToken').should('not.exist');
        //Sign in again
        //cy.contains(/Sign In/i).click();
        cy.url().should('include', '/sign-in');
        cy.get('input[id="email"]').type("bidzanadeungoue@m4moveralls.com");
        cy.get('input[id="password"]').type("The_m@1n_event");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/institution");
        //cy.contains('Dashboard');
    });

    it("log out group 1, sign in group 2", () => {
        cy.visit("/sign-in");
        cy.get('input[id="email"]').type("M4MinstitutionAdmin@gmail.com");
        cy.get('input[id="password"]').type("Elohim237");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboards/institution");
        //cy.contains('Dashboard');
        cy.wait(3000);
        cy.get('.mat-mdc-button-touch-target').first().click(); // click on the little "user" icon
        cy.contains('Sign out').click();
        // cy.url().should('contain', "/sign-out");
        // cy.wait(6000);
        // cy.url().should('contain', "/home");
         // Verify that localStorage and sessionStorage are empty
        cy.window().then((win) => {
        expect(win.localStorage.length).to.eq(0);
        });
        cy.window().then((win) => {
        expect(win.sessionStorage.length).to.eq(0);
        });
        cy.wait(1500);
        //Verify that session cookies no longer exist
        cy.getCookie('refreshToken').should('not.exist');
        //cy.getCookie('connect.sid').should('not.exist');
        cy.getCookie('accessToken').should('not.exist');
        //Sign in again
        //cy.contains(/Sign In/i).click();
        cy.url().should('include', '/sign-in');
        cy.get('input[id="email"]').type("gaucho@wellington.ph");
        cy.get('input[id="password"]').type("The_Real_G@uch012");
        //cy.get('input[type="checkbox"]').check();
        cy.contains('button', 'Sign in').click();
        cy.url().should('contain', "/dashboard");
        //cy.contains('Dashboard');
    });
});

//Test cases for log out and sign up
//describe("Log out then sign up", () => {});