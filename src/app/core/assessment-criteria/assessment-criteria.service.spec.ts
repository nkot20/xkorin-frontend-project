import { TestBed } from '@angular/core/testing';

import { AssessmentCriteriaService } from './assessment-criteria.service';

describe('AssessmentCriteriaService', () => {
  let service: AssessmentCriteriaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssessmentCriteriaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
