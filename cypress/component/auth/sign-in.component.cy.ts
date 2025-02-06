describe('AuthSignInComponent', () => {
    beforeEach(() => {
        // Visite la page de connexion
        cy.visit('/auth/sign-in');
        cy.wait(2000);
    
        // Capture uniquement si nécessaire
        if (Cypress.env('captureScreenshots')) {
            cy.screenshot({ timeout: 60000 });
        }
    });
  
    it('should display the sign-in form', () => {
        // Vérifie que les champs email et mot de passe existent
        cy.get('input[formControlName="email"]').should('exist');
        cy.get('input[formControlName="password"]').should('exist');
        cy.get('button[type="submit"]').should('exist');
    });
  
    it('should show validation errors for invalid input', () => {
        // Laisse les champs vides et essaie de soumettre
        cy.get('button[type="submit"]').click();
  
        // Vérifie les messages d'erreur de validation
        cy.get('mat-error').should('contain', 'This field is required');
    });
  
    it('should successfully submit with valid credentials', () => {
        // Saisit des informations valides
        cy.get('input[formControlName="email"]').type('juniortagne2026@gmail.com');
        cy.get('input[formControlName="password"]').type('Elohim239');
  
        // Clique sur le bouton de soumission
        cy.get('button[type="submit"]').click();
  
        // Vérifie si une redirection a lieu après la connexion réussie
        cy.url().should('include', '/dashboards/sme');
  
        // Vérifie le message de succès
        cy.get('.alert-success').should('contain', 'You have successfully logged in!');
    });
  
    it('should handle authentication errors', () => {
        // Saisit des informations incorrectes
        cy.get('input[formControlName="email"]').type('juniortagne2026@gmail.com');
        cy.get('input[formControlName="password"]').type('wrongpassword');
  
        // Clique sur le bouton de soumission
        cy.get('button[type="submit"]').click();
  
        // Vérifie si une erreur est affichée
        cy.get('.alert-error').should('contain', 'An error occurred');
    });
  
    it('should reset the form on error', () => {
        // Saisit des informations incorrectes
        cy.get('input[formControlName="email"]').type('juniorstagne2026@gmail.com');
        cy.get('input[formControlName="password"]').type('wrongpassword');
  
        // Clique sur le bouton de soumission
        cy.get('button[type="submit"]').click();
  
        // Vérifie si le formulaire est réinitialisé après une erreur
        cy.get('input[formControlName="email"]').should('have.value', '');
        cy.get('input[formControlName="password"]').should('have.value', '');
    });
  });
