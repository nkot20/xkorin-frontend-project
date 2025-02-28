
describe('List Program Component', () => {
  beforeEach(() => {
    cy.visit('/programs'); // Modifier selon l'URL de l'application
  });

  it('should display the header navigation', () => {
    cy.contains('Dashboard').should('be.visible');
    cy.contains('Programs list').should('be.visible');
  });

  it('should display search input and filters', () => {
    cy.get('input[placeholder="Search Programs..."]').should('be.visible');
    cy.get('mat-select[placeholder="All Objectives"]').should('be.visible');
    cy.get('mat-select[placeholder="All Status"]').should('be.visible');
  });

  it('should allow filtering programs', () => {
    cy.get('mat-select[placeholder="All Objectives"]').click();
    cy.get('mat-option').contains('Financing').click();
    cy.get('mat-select[placeholder="All Objectives"]').should('contain', 'Financing');
  });

  it('should allow searching programs', () => {
    cy.get('input[placeholder="Search Programs..."]').type('Test Program');
    cy.get('table').should('contain', 'Test Program');
  });

  it('should display the programs table', () => {
    cy.get('table').should('be.visible');
    cy.get('th').contains('LOGO').should('be.visible');
    cy.get('th').contains('CODE').should('be.visible');
    cy.get('th').contains('ACRONYM').should('be.visible');
    cy.get('th').contains('OBJECTIVE').should('be.visible');
    cy.get('th').contains('COORDINATOR').should('be.visible');
    cy.get('th').contains('PARTICIPANTS').should('be.visible');
    cy.get('th').contains('STATUS').should('be.visible');
    cy.get('th').contains('ACTION').should('be.visible');
  });

  it('should allow creating a new program', () => {
    cy.get('button').contains('Create program').click();
    cy.url().should('include', '/create-program'); // Modifier selon l'URL réelle
  });

  it('should allow viewing a program', () => {
    cy.get('button mat-icon').contains('visibility').first().click();
    cy.url().should('include', '/programs/'); // Vérifier si la page de détails est ouverte
  });

  it('should allow editing a program', () => {
    cy.get('button mat-icon').contains('edit').first().click();
    cy.url().should('include', '/edit-program'); // Modifier selon l'URL réelle
  });

  it('should allow deleting a program', () => {
    cy.get('button mat-icon').contains('delete').first().click();
    cy.get('.mat-dialog-container').should('be.visible'); // Vérifie si la boîte de dialogue de confirmation apparaît
  });
});
