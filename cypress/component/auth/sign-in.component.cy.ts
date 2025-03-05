describe('AuthSignInComponent', () => {
    beforeEach(() => {
        // Visit the sign-in page
        cy.visit('/auth/sign-in');
        cy.wait(2000); // Wait for the page to load completely

        // Capture screenshots only if enabled in the environment
        if (Cypress.env('captureScreenshots')) {
            cy.screenshot({ timeout: 60000 }); // Ensure the screenshot is captured within 60 seconds
        }
    });

    it('should display the sign-in form', () => {
        // Verify that the email and password fields exist
        cy.get('input[formControlName="email"]').should('exist');
        cy.get('input[formControlName="password"]').should('exist');
        cy.get('button[type="submit"]').should('exist').and('be.visible'); // Ensure the submit button is visible
    });

    it('should show validation errors for invalid input', () => {
        // Leave fields empty and attempt to submit
        cy.get('button[type="submit"]').click();

        // Verify validation error messages
        cy.get('mat-error').should('contain', 'This field is required'); // Check for required field error
    });

    it('should successfully submit with valid credentials', () => {
        // Enter valid credentials
        cy.get('input[formControlName="email"]').type('juniortagne2026@gmail.com');
        cy.get('input[formControlName="password"]').type('Elohim239');

        // Click the submit button
        cy.get('button[type="submit"]').click();

        // Verify redirection after successful login
        cy.url().should('include', '/dashboards/sme'); // Ensure the URL includes the dashboard path

        // Verify success message
        cy.get('.alert-success').should('contain', 'You have successfully logged in!'); // Check for success message
    });

    it('should handle authentication errors', () => {
        // Enter incorrect credentials
        cy.get('input[formControlName="email"]').type('juniortagne2026@gmail.com');
        cy.get('input[formControlName="password"]').type('wrongpassword');

        // Click the submit button
        cy.get('button[type="submit"]').click();

        // Verify that an error message is displayed
        cy.get('.alert-error').should('contain', 'An error occurred'); // Check for authentication error
    });

    it('should reset the form on error', () => {
        // Enter incorrect credentials
        cy.get('input[formControlName="email"]').type('juniorstagne2026@gmail.com');
        cy.get('input[formControlName="password"]').type('wrongpassword');

        // Click the submit button
        cy.get('button[type="submit"]').click();

        // Verify that the form is reset after an error
        cy.get('input[formControlName="email"]').should('have.value', ''); // Ensure the email field is empty
        cy.get('input[formControlName="password"]').should('have.value', ''); // Ensure the password field is empty
    });
});