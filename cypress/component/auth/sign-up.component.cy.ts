import { AuthSignUpComponent } from '../../src/app/modules/auth/sign-up/sign-up.component';
import { MountConfig } from 'cypress/angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { Store, StoreModule } from '@ngrx/store';
import { categoryReducer } from '../../src/app/state/category/category.reducer';
import { AuthService } from 'app/core/auth/auth.service';
import { SubCategoryService } from 'app/core/subCategory/sub-category.service';
import { ProfilService } from 'app/core/profil/profil.service';
import { of } from 'rxjs';

describe('AuthSignUpComponent', () => {
  // Données de test basées sur l'exemple fourni
  const testUser = {
    email: "erwin.bidzana@institutsaintjean.org",
    password: "justfeel1vibe",
    type: "company",
    agreements: true,
    company: "M For M Overalls",
    username: "Main Event",
    profil: "66a4f56afdf0aad5017efe61",
    subcategory: "66684db1d7f3576b9988e834"
  };

  const mockSubCategories = [
    { _id: "66684db1d7f3576b9988e834", label: "Category Test" }
  ];

  const mockProfils = [
    { profil: { _id: "66a4f56afdf0aad5017efe61", en: "Test Profile" } }
  ];

  const authServiceMock = {
    signUp: cy.stub().resolves({ success: true })
  };

  const mountConfig: MountConfig<AuthSignUpComponent> = {
    providers: [
      { provide: AuthService, useValue: authServiceMock },
      {
        provide: SubCategoryService,
        useValue: { 
          getSubCategoriesByCategoryAndLanguage: cy.stub().returns(of(mockSubCategories))
        }
      },
      {
        provide: ProfilService,
        useValue: { getProfils: cy.stub().returns(of(mockProfils)) }
      },
      {
        provide: Store,
        useValue: { 
          select: cy.stub().returns(of({ _id: '1', type: 'company' }))
        }
      }
    ],
    imports: [
      BrowserAnimationsModule,
      ReactiveFormsModule,
      MatFormFieldModule,
      MatInputModule,
      MatSelectModule,
      MatCheckboxModule,
      HttpClientModule,
      RouterTestingModule,
      StoreModule.forRoot({ category: categoryReducer })
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
  };

  beforeEach(() => {
    cy.mount(AuthSignUpComponent, mountConfig);
  });

  describe('Validation du formulaire', () => {
    it('devrait valider le format email institutionnel', () => {
      cy.get('[data-cy="email-input"]')
        .type(testUser.email)
        .should('have.value', testUser.email);
    });

    it('devrait accepter un mot de passe valide', () => {
      cy.get('[data-cy="password-input"]')
        .type(testUser.password)
        .should('have.value', testUser.password);
    });

    it('devrait remplir le formulaire complet avec succès', () => {
      // Remplir tous les champs
      cy.get('[data-cy="email-input"]').type(testUser.email);
      cy.get('[data-cy="password-input"]').type(testUser.password);
      cy.get('[data-cy="name-input"]').type(testUser.username);
      cy.get('[data-cy="company-input"]').type(testUser.company);

      // Sélectionner le profil
      cy.get('[data-cy="profile-select"]').click();
      cy.get(`mat-option[value="${testUser.profil}"]`).click();

      // Sélectionner la sous-catégorie
      cy.get('[data-cy="subcategory-select"]').click();
      cy.get(`mat-option[value="${testUser.subcategory}"]`).click();

      // Cocher les accords
      cy.get('[data-cy="agreements-checkbox"]').click();

      // Vérifier que le bouton est activé
      cy.get('[data-cy="submit-button"]').should('not.be.disabled');
    });

    it('devrait soumettre le formulaire avec succès', () => {
      // Remplir le formulaire
      cy.get('[data-cy="email-input"]').type(testUser.email);
      cy.get('[data-cy="password-input"]').type(testUser.password);
      cy.get('[data-cy="name-input"]').type(testUser.username);
      cy.get('[data-cy="company-input"]').type(testUser.company);
      cy.get('[data-cy="profile-select"]').click();
      cy.get(`mat-option[value="${testUser.profil}"]`).click();
      cy.get('[data-cy="subcategory-select"]').click();
      cy.get(`mat-option[value="${testUser.subcategory}"]`).click();
      cy.get('[data-cy="agreements-checkbox"]').click();

      // Soumettre le formulaire
      cy.get('[data-cy="submit-button"]').click();

      // Vérifier l'appel au service avec les bonnes données
      cy.wrap(authServiceMock.signUp).should('have.been.calledWith', {
        email: testUser.email,
        password: testUser.password,
        username: testUser.username,
        company: testUser.company,
        type: testUser.type,
        profil: testUser.profil,
        subcategory: testUser.subcategory,
        agreements: testUser.agreements
      });

      // Vérifier la redirection
      cy.url().should('include', '/confirmation-required');
    });
  });

  describe('Gestion des erreurs', () => {
    it('devrait afficher une erreur si le formulaire est soumis avec un email invalide', () => {
      cy.get('[data-cy="email-input"]').type('invalid-email');
      cy.get('[data-cy="submit-button"]').click();
      cy.get('[data-cy="error-message"]').should('be.visible');
    });

    it('devrait afficher une erreur si le mot de passe est trop faible', () => {
      cy.get('[data-cy="password-input"]').type('weak');
      cy.get('[data-cy="submit-button"]').click();
      cy.get('mat-error').should('be.visible');
    });
  });
});