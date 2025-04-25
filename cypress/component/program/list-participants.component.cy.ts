/// <reference types="cypress" />

describe('Participants List Interface', () => {
    const MOCK_PROGRAM = {
      program: {
        name: 'PDLM Program',
        description: 'Professional Development Leadership Program'
      },
      institution: {
        customization: {
          logo: 'https://example.com/logo.png'
        }
      }
    };
  
    const MOCK_PARTICIPANTS = [
      {
        id: '1',
        name: 'john',
        email: 'john.doe@example.com',
        phone: '1234567890',
        company: 'Company A',
        promoter: 'Promoter 1',
        code: 'CODE123',
        status: 'Active'
      },
      {
        id: '2',
        name: 'jane',
        email: 'jane.smith@example.com',
        phone: '0987654321',
        company: 'Company B',
        promoter: 'Promoter 2',
        code: 'CODE456',
        status: 'Pending'
      }
    ];
  
    beforeEach(() => {
      // Mock API responses
      cy.intercept('GET', '/api/programs/*', {
        statusCode: 200,
        body: MOCK_PROGRAM
      }).as('getProgram');
  
      cy.intercept('GET', '/api/programs/*/participants', {
        statusCode: 200,
        body: MOCK_PARTICIPANTS
      }).as('getParticipants');
  
      // Visit the page
      cy.visit('/programs/123/list-participants');
      cy.wait(['@getProgram', '@getParticipants']);
    });
  
    it('should display the breadcrumb navigation', () => {
      cy.contains('Dashboard').should('exist');
      cy.contains('Programs List').should('exist');
      cy.contains('Program Details - PDLM').should('exist');
    });
  
    it('should display program header with logo and title', () => {
      cy.get('.program-logo img').should('have.attr', 'src', MOCK_PROGRAM.institution.customization.logo);
      cy.get('.program-title h1').should('contain', MOCK_PROGRAM.program.name);
      cy.get('.program-badge .badge').should('contain', 'IDB');
    });
  
    it('should display the participants tab as active', () => {
      cy.get('.tab.active').should('contain', 'Participants');
    });
  
    it('should display search and filter controls', () => {
      cy.get('.search-input').should('exist');
      cy.get('.status-dropdown').should('exist');
      cy.contains('Add an participant').should('exist');
      cy.contains('Import list').should('exist');
    });
  
    it('should display participants table with correct data', () => {
      cy.get('table thead th').should('have.length', 9);
      cy.get('table tbody tr').should('have.length', MOCK_PARTICIPANTS.length);
  
      // Verify first participant data
      cy.get('table tbody tr:first-child')
        .should('contain', 'john')
        .and('contain', 'john.doe@example.com')
        .and('contain', 'Company A')
        .and('contain', 'Active');
    });
  
    it('should filter participants by search term', () => {
      cy.get('.search-input').type('jane');
      cy.get('table tbody tr').should('have.length', 1);
      cy.get('table tbody tr').should('contain', 'jane');
      cy.get('.total-label').should('contain', 'TOATAL : 1');
    });
  
    it('should filter participants by status', () => {
      cy.get('.status-dropdown').select('Pending');
      cy.get('table tbody tr').should('have.length', 1);
      cy.get('table tbody tr').should('contain', 'Pending');
    });
  
    it('should handle participant selection', () => {
      // Select single participant
      cy.get('table tbody tr:first-child input[type="checkbox"]').check();
      cy.get('table tbody tr:first-child input[type="checkbox"]').should('be.checked');
  
      // Select all participants
      cy.get('table thead th:first-child input[type="checkbox"]').check();
      cy.get('table tbody tr input[type="checkbox"]').each($checkbox => {
        cy.wrap($checkbox).should('be.checked');
      });
    });
  
    it('should display loading state', () => {
      // Delay the API response to test loading
      cy.intercept('GET', '/api/programs/*/participants', (req) => {
        req.reply({
          delay: 1000,
          statusCode: 200,
          body: MOCK_PARTICIPANTS
        });
      }).as('getParticipantsDelayed');
  
      cy.visit('/programs/123/list-participants');
      cy.get('.loading-container').should('be.visible');
      cy.wait('@getParticipantsDelayed');
      cy.get('.loading-container').should('not.exist');
    });
  
    it('should display error message when API fails', () => {
      cy.intercept('GET', '/api/programs/*/participants', {
        statusCode: 500,
        body: { message: 'Server error' }
      }).as('getParticipantsError');
  
      cy.visit('/programs/123/list-participants');
      cy.wait('@getParticipantsError');
      cy.get('.error-message').should('be.visible');
      cy.contains('Réessayer').should('exist');
    });
  
    it('should refresh participants on button click', () => {
      cy.get('.refresh-btn').click();
      cy.wait('@getParticipants');
      cy.get('table tbody tr').should('have.length', MOCK_PARTICIPANTS.length);
    });
  
    it('should open add participant modal', () => {
      cy.get('.add-participant-btn').click();
      // Assuming you have a modal component with this selector
      cy.get('app-add-participant-modal').should('be.visible');
    });
  
    it('should open import participants modal', () => {
      cy.get('.import-list-btn').click();
      // Assuming you have a modal component with this selector
      cy.get('app-upload-participants-list-modal').should('be.visible');
    });
  
    it('should display empty state when no participants', () => {
      cy.intercept('GET', '/api/programs/*/participants', {
        statusCode: 200,
        body: []
      }).as('getEmptyParticipants');
  
      cy.visit('/programs/123/list-participants');
      cy.wait('@getEmptyParticipants');
      cy.contains('No participants found').should('exist');
    });
  });