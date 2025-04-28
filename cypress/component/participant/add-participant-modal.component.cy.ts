describe('Add Participant Modal', () => {
    beforeEach(() => {
      // Assuming your modal is triggered by a button in the main app
      cy.visit('/'); // Adjust the URL as needed
      cy.get('[data-testid="open-add-participant-button"]').click(); // Add this test ID to your open button
    });
  
    it('should display the modal when opened', () => {
      cy.get('.modal-container').should('be.visible');
      cy.contains('h2', 'Add a new participant').should('be.visible');
    });
  
    it('should close when clicking the close button', () => {
      cy.get('.close-button').click();
      cy.get('.modal-container').should('not.exist');
    });
  
    it('should have all required form fields', () => {
      cy.get('input[formControlName="email"]').should('exist');
      cy.get('input[formControlName="tel"]').should('exist');
      cy.get('input[formControlName="companyName"]').should('exist');
      cy.get('input[formControlName="promoterName"]').should('exist');
    });
  
    it('should show validation errors for empty required fields', () => {
      // Test email validation
      cy.get('input[formControlName="email"]').focus().blur();
      cy.contains('Email is required').should('be.visible');
  
      // Test phone validation
      cy.get('input[formControlName="tel"]').focus().blur();
      cy.contains('Phone number is required').should('be.visible');
  
      // Test company name validation
      cy.get('input[formControlName="companyName"]').focus().blur();
      cy.contains('Company name is required').should('be.visible');
  
      // Test promoter name validation
      cy.get('input[formControlName="promoterName"]').focus().blur();
      cy.contains('Promoter name is required').should('be.visible');
    });
  
    it('should enable submit button only when form is valid', () => {
      // Initially disabled
      cy.get('.btn-submit').should('be.disabled');
  
      // Fill form with valid data
      cy.get('input[formControlName="email"]').type('test@example.com');
      cy.get('input[formControlName="tel"]').type('0612345678');
      cy.get('input[formControlName="companyName"]').type('Test Company');
      cy.get('input[formControlName="promoterName"]').type('John Doe');
  
      // Should now be enabled
      cy.get('.btn-submit').should('not.be.disabled');
    });
  
    it('should submit valid form data', () => {
      // Mock the API response
      cy.intercept('POST', '/programs/list-participants/679a31e4be461028a3fbcc63', {
        statusCode: 201,
        body: { success: true }
      }).as('createParticipant');
  
      // Fill and submit the form
      cy.get('input[formControlName="email"]').type('test@example.com');
      cy.get('input[formControlName="tel"]').type('0612345678');
      cy.get('input[formControlName="companyName"]').type('Test Company');
      cy.get('input[formControlName="promoterName"]').type('John Doe');
      cy.get('.btn-submit').click();
  
      // Verify API call
      cy.wait('@createParticipant').then((interception) => {
        expect(interception.request.body).to.deep.equal({
          email: 'test@example.com',
          tel: '0612345678',
          companyName: 'Test Company',
          promoterName: 'John Doe'
        });
      });
  
      // Verify modal closes after submission
      cy.get('.modal-container').should('not.exist');
    });
  
    it('should close when clicking cancel button', () => {
      cy.get('.btn-cancel').click();
      cy.get('.modal-container').should('not.exist');
    });
  });