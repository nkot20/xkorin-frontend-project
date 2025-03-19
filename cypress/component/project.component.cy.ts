import { TestBed } from '@angular/core/testing';
import { ProjectComponent } from 'app/modules/admin/dashboards/project/project.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Observable, of } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslationService } from 'app/core/transloco/translation.service';
import { AdvancedTranslationService } from 'app/core/transloco/advanced-translation.service';


describe('ProjectComponent', () => {
  
  const userServiceMock = {
    user$: of({
      id: 'test-user-id',
      name: 'Test User',
      email: 'test@example.com',
      avatar: 'assets/images/avatars/img.png'
    }),
    userValue: {
      id: 'test-user-id',
      name: 'Test User',
      email: 'test@example.com',
      avatar: 'assets/images/avatars/img.png'
    }
  };

  const programServiceMock = {
    getAffiliatedProgramsByUsagerId: () => of({
      programs: [
        {
          _id: 'prog1',
          name: 'Programme Test 1',
          logoProgram: 'school',
          status: 'Actif'
        },
        {
          _id: 'prog2',
          name: 'Programme Test 2',
          logoProgram: 'business',
          status: 'Inactif'
        }
      ]
    })
  };

  const examServiceMock = {
    getTotalExamForUsager: () => of({ count: 25 }),
    getTotalCountExamForPopulation: () => of({ totalEvaluations: 800 }),
    getAuditPercentage: () => of({ auditedPercentage: 60, nonAuditedPercentage: 30 }),
    getUsagerAuditPercentage: () => of({ auditedPercentage: 70, nonAuditedPercentage: 20 }),
    getValueIndiceUsagerByProgram: () => of({ totalCci: 82, averageCci: 3 }),
    getValueIndicePopulationByProgram: () => of({ indice: 75 }),
    getGlobalMonthlyMaxCci: () => of([
      { month: 'Jan', maxCci: 90 },
      { month: 'Feb', maxCci: 92 }
    ]),
    getGlobalMonthlyMinCci: () => of([
      { month: 'Jan', minCci: 40 },
      { month: 'Feb', minCci: 42 }
    ]),
    getGlobalMonthlyUsagerCci: () => of([
      { month: 'Jan', totalCci: 70 },
      { month: 'Feb', totalCci: 72 }
    ]),
    getGlobalMonthlyAvgCci: () => of([
      { month: 'Jan', avgCci: 60 },
      { month: 'Feb', avgCci: 62 }
    ])
  };

  const translationServiceMock = {
    getCurrentLang: () => 'fr',
    loadTranslations: () => {}
  };

  const advancedTranslationServiceMock = {
    watchComponentChanges: () => {}
  };

  beforeEach(() => {
    
    TestBed.configureTestingModule({
      imports: [
        BrowserAnimationsModule,
        RouterTestingModule,
        HttpClientTestingModule,
        TranslocoModule,
        ProjectComponent
      ],
      providers: [
        { provide: 'UserService', useValue: userServiceMock },
        { provide: 'ProgramService', useValue: programServiceMock },
        { provide: 'ExamService', useValue: examServiceMock },
        { provide: 'ImprintService', useValue: { getImprints: () => of([]) } },
        { provide: 'ProjectService', useValue: { getData: () => of({ data: {} }) } },
        { provide: TranslationService, useValue: translationServiceMock },
        { provide: AdvancedTranslationService, useValue: advancedTranslationServiceMock },
        { provide: TRANSLOCO_SCOPE, useValue: 'dashboard' }
      ]
    }).compileComponents();

    
    cy.mount(ProjectComponent, {
      providers: [
        { provide: 'UserService', useValue: userServiceMock },
        { provide: 'ProgramService', useValue: programServiceMock },
        { provide: 'ExamService', useValue: examServiceMock },
        { provide: 'ImprintService', useValue: { getImprints: () => of([]) } },
        { provide: 'ProjectService', useValue: { getData: () => of({ data: {} }) } },
        { provide: TranslationService, useValue: translationServiceMock },
        { provide: AdvancedTranslationService, useValue: advancedTranslationServiceMock },
        { provide: TRANSLOCO_SCOPE, useValue: 'dashboard' }
      ]
    });
  });

  it('devrait initialiser correctement le composant', () => {
    
    cy.get('.text-2xl.md\\:text-5xl').should('exist');
  });

  it('devrait afficher les données d\'évaluation dans les cartes', () => {
    
    cy.get('mat-card').first().within(() => {
      cy.get('.text-3xl.font-bold').first().should('contain', '25');
      cy.get('.text-green-600').first().should('contain', '70');
    });
  });

  it('devrait afficher les programmes affiliés', () => {
    
    cy.get('.font-medium').should('have.length', 2);
    cy.get('.font-medium').first().should('contain', 'Programme Test 1');
    cy.get('.font-medium').eq(1).should('contain', 'Programme Test 2');
  });

  it('devrait initialiser le graphique du cycle de vie', () => {
    
    cy.get('#lifecycleChart').should('exist');
  });

  it('devrait permettre de sélectionner un programme', () => {
    
    cy.get('.flex.items-center.p-4').first().click();
    
    
    cy.get('.flex.items-center.p-4').first().should('have.class', 'bg-blue-500');
  });
});