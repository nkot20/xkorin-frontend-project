
describe('Create Program Form - Multi-step Workflow', () => {
    beforeEach(() => {
      cy.visit('/programs/create-programs');
    });
  
    it('should display the correct initial state', () => {
      // Verify breadcrumb
      cy.contains('Dashboard').should('exist');
      cy.contains('Programs list').should('exist');
      cy.contains('Create program form').should('exist');
  
      // Verify stepper
      cy.get('.step-circle').should('have.length', 5);
      cy.get('.step-circle').first().should('have.class', 'step-active');
      cy.get('.step-label').first().should('contain', 'General Information');
    });
  
    describe('Step 1: General Information', () => {
      it('should validate required fields', () => {
        cy.get('button').contains('Next').click();
        cy.get('mat-error').should('have.length.at.least', 1);
      });
  
      it('should fill and preserve general information', () => {
        // Importants fields
        cy.get('[formControlName="name"]').type('Programme Test');
        cy.get('[formControlName="acronym"]').type('PT');
        cy.get('[formControlName="generalObjectives"]').click();
        cy.get('mat-option').first().click();
        cy.get('[formControlName="coordinatorName"]').type('John Doe');
  
        // Test the field file
        cy.get('input[type="file"]').selectFile('cypress/fixtures/test-image.png', { force: true });
        cy.get('img').should('exist');
  
        // Select imprints
        cy.get('button').contains('Empreinte 1').click();
        cy.get('button').contains('Empreinte 2').click();
  
        // Pass to the next step
        cy.get('button').contains('Next').click();
  
        // Come back and check saved data
        cy.get('button').contains('Preview').click();
        cy.get('[formControlName="name"]').should('have.value', 'Programme Test');
        cy.get('img').should('exist');
        cy.get('button').contains('Empreinte 1').should('have.class', 'border-blue-600');
      });
    });
  
    describe('Step 2: Eligibility Criteria', () => {
      beforeEach(() => {
        // Fill step 1 and pass to 2
        cy.fillStep1();
        cy.get('button').contains('Next').click();
        cy.url().should('include', 'step=2');
      });
  
      it('should display criteria selection interface', () => {
        cy.contains('Search field').should('exist');
        cy.contains('General Informations').should('exist');
        cy.get('.checkbox-custom').should('exist');
      });
  
      it('should add and configure criteria', () => {
        // Select un criteria
        cy.get('.checkbox-custom').first().check();
  
        cy.contains('Selected eligibility criteria').should('exist');
        cy.get('.selected-fields-list').should('contain', 'Age');
  
        // Configure criteria on type RANGE
        cy.get('input[placeholder="Min"]').type('18');
        cy.get('input[placeholder="Max"]').type('65');
  
        // Pass to the next and come back
        cy.get('button').contains('Next').click();
        cy.get('button').contains('Preview').click();
  
        // Verify the conservation of data
        cy.get('input[placeholder="Min"]').should('have.value', '18');
        cy.get('.selected-fields-list').should('contain', 'Age');
      });
    });
  
    describe('Step 3: Evaluation Criteria', () => {
      beforeEach(() => {
        cy.fillStep1();
        cy.fillStep2();
        cy.get('button').contains('Next').click();
        cy.url().should('include', 'step=3');
      });
  
      it('should allow adding and removing criteria', () => {
        cy.get('button').contains('Add a new criteria').click();
        cy.get('.criterion-item').should('have.length', 1);
        
        cy.get('[placeholder="Titre du criteria"]').type('Expérience professionnelle');
        cy.get('.form-radio').first().check();
  
        // Add second criteria
        cy.get('button').contains('Add a new criteria').click();
        cy.get('.criterion-item').should('have.length', 2);
  
        // Delete criteria
        cy.get('.delete-criterion-button').first().click();
        cy.get('.criterion-item').should('have.length', 1);
      });
  
      it('should preserve criteria when navigating back', () => {
        cy.get('button').contains('Add a new criteria').click();
        cy.get('[placeholder="Titre du criteria"]').type('Compétences techniques');
        cy.get('.form-radio').eq(1).check();
  
        cy.get('button').contains('Next').click();
        cy.get('button').contains('Preview').click();
  
        cy.get('.criterion-item').should('contain', 'Compétences techniques');
      });
    });
  
    describe('Step 4: Program Phases', () => {
      beforeEach(() => {
        cy.fillStep1();
        cy.fillStep2();
        cy.fillStep3();
        cy.get('button').contains('Next').click();
        cy.url().should('include', 'step=4');
      });
  
      it('should display phase timeline', () => {
        cy.get('.phase-item').should('have.length.at.least', 3);
        cy.contains('Phase 1').should('exist');
        cy.contains('Phase 2').should('exist');
      });
  
      it('should allow setting phase dates', () => {
        cy.get('input[type="date"]').first().type('2025-01-01');
        cy.get('input[type="date"]').eq(1).type('2025-01-31');
  
        // Verify les sub tasks
        cy.get('.step-item').should('exist');
        cy.get('input[type="date"]').eq(2).type('2025-01-01');
        cy.get('input[type="date"]').eq(3).type('2025-01-15');
      });
    });
  
    describe('Step 5: Summary', () => {
      beforeEach(() => {
        cy.fillStep1();
        cy.fillStep2();
        cy.fillStep3();
        cy.fillStep4();
        cy.get('button').contains('Next').click();
        cy.url().should('include', 'step=5');
      });
  
      it('should display all entered information', () => {
        // Verify general data
        cy.contains('Programme Test').should('exist');
        cy.contains('PT').should('exist');
        cy.contains('John Doe').should('exist');
  
        // Verify criterias eligibility
        cy.contains('Eligibility Criteria').should('exist');
        cy.contains('Age').should('exist');
        cy.contains('18 - 65').should('exist');
  
        // Verify criterias evaluation
        cy.contains('Evaluation Criteria').should('exist');
        cy.contains('Compétences techniques').should('exist');
  
        // Verify phases
        cy.contains('Program Phases').should('exist');
        cy.contains('Phase 1').should('exist');
        cy.contains('01/01/2025').should('exist');
      });
  
      it('should not test the final submission', () => {
        cy.get('button').contains('Submit').should('exist');
        // Explicitly not testing the submit action as per requirements
      });
    });
  
    // Commands personnalised to fill the step
    Cypress.Commands.add('fillStep1', () => {
      cy.get('[formControlName="name"]').type('Programme Test');
      cy.get('[formControlName="acronym"]').type('PT');
      cy.get('[formControlName="generalObjectives"]').click();
      cy.get('mat-option').first().click();
      cy.get('[formControlName="coordinatorName"]').type('John Doe');
      cy.get('button').contains('Next').click();
    });
  
    Cypress.Commands.add('fillStep2', () => {
      cy.get('.checkbox-custom').first().check();
      cy.get('button').contains('Next').click();
    });
  
    Cypress.Commands.add('fillStep3', () => {
      cy.get('button').contains('Add a new criteria').click();
      cy.get('[placeholder="Titre du criteria"]').type('Compétences techniques');
      cy.get('.form-radio').eq(1).check();
      cy.get('button').contains('Next').click();
    });
  
    Cypress.Commands.add('fillStep4', () => {
      cy.get('input[type="date"]').first().type('2025-01-01');
      cy.get('input[type="date"]').eq(1).type('2025-01-31');
      cy.get('button').contains('Next').click();
    });
  });