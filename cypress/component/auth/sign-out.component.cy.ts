import { AuthSignOutComponent } from '../../../src/app/modules/auth/sign-out/sign-out.component';
import { MountConfig } from 'cypress/angular';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientModule } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AuthService } from 'app/core/auth/auth.service';

describe('AuthSignOutComponent', () => {
    const authServiceMock = {
        signOut: cy.stub().as('signOut')
    };

    const mountConfig: MountConfig<AuthSignOutComponent> = {
        imports: [RouterTestingModule, HttpClientModule, BrowserAnimationsModule],
        providers: [{ provide: AuthService, useValue: authServiceMock }]
    };

    beforeEach(() => {
        cy.visit('/auth/sign-out');
    });

    it('should display sign-out message and countdown', () => {
        cy.get('.text-4xl').should('contain', 'You have signed out!');
        cy.get('.font-medium').should('contain', 'Redirecting in');
    });

    it('should show sign-in link', () => {
        cy.get('[data-cy="sign-in-link"]')
            .should('exist')
            .should('have.attr', 'routerLink', '/sign-in');
    });

    it('should redirect after countdown', () => {
        cy.wait(5000);
        cy.url().should('include', '/home');
    });

    it('should update countdown text', () => {
        cy.get('[data-cy="countdown"]').invoke('text').then((text) => {
            const secondsInitial = parseInt(text);
            cy.wait(1000);
            cy.get('[data-cy="countdown"]').invoke('text').then((newText) => {
                const secondsAfter = parseInt(newText);
                expect(secondsAfter).to.equal(secondsInitial - 1);
            });
        });
    });
});