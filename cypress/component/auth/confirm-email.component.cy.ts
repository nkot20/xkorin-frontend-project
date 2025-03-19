import { ConfirmEmailComponent } from '../../../src/app/modules/auth/confirm-email/confirm-email.component';
import { MountConfig } from 'cypress/angular';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';

describe('ConfirmEmailComponent', () => {
    const mountConfig: MountConfig<ConfirmEmailComponent> = {
        imports: [CommonModule, RouterTestingModule]
    };

    it('devrait afficher le contenu de confirmation', () => {
        cy.get('[data-test="logo"]').should('be.visible');
        cy.get('h1').contains('Confirmed Email').should('be.visible');
        cy.get('img[alt="Email Confirmation"]').should('be.visible');
        cy.get('.text-xl').contains('Your email has been successfully confirmed').should('be.visible');
    });

    it('devrait afficher tous les avatars', () => {
        cy.get('img[src*="avatars"]').should('have.length', 4);
    });
});