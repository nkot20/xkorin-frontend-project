
import { SecurityComponent } from '../../src/app/modules/settings/security/security.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

describe('SecurityComponent', () => {
    const mountConfig: MountConfig<SecurityComponent> = {
        imports: [ReactiveFormsModule, MatSlideToggleModule]
    };

    it('devrait mettre à jour le mot de passe', () => {
        cy.get('input[formControlName="currentPassword"]').type('OldPass123');
        cy.get('input[formControlName="newPassword"]').type('NewPass123!');

        cy.intercept('POST', '/api/auth/change-password', {
            statusCode: 200
        }).as('changePassword');

        cy.get('button[type="submit"]').click();
        cy.wait('@changePassword');
    });

    it('devrait gérer les préférences de sécurité', () => {
        cy.get('mat-slide-toggle[formControlName="twoStep"]').click();
        cy.get('mat-slide-toggle[formControlName="askPasswordChange"]').click();
        
        cy.intercept('PATCH', '/api/auth/security-preferences', {
            statusCode: 200
        }).as('updatePreferences');

        cy.get('button[type="submit"]').click();
        cy.wait('@updatePreferences');
    });
});