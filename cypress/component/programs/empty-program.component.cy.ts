describe('EmptyProgramComponent', () => {
  beforeEach(() => {
    cy.visit('/dashboards/programs');
  });

  it('should display the empty state correctly', () => {
    cy.get('app-empty-program').should('be.visible');
    
    // Verify image
    cy.get('app-empty-program img')
      .should('have.attr', 'src', 'assets/images/pages/programs/noProgram.png')
      .and('have.attr', 'alt', 'No programs');

    // Verify title and description
    cy.contains('h2', 'No programs yet').should('be.visible');
    cy.contains('p', 'Start create your own programs to manage your projects and track their progress').should('be.visible');

    // Verify button
    cy.get('button').contains('Create program').should('be.visible');
  });

  it('should navigate to program creation when button is clicked', () => {
    cy.get('button').contains('Create program').click();
    cy.url().should('include', '/dashboards/programs/create');
  });
});
