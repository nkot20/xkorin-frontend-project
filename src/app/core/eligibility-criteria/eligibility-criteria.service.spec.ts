import { TestBed } from '@angular/core/testing';

import { EligibilityCriteriaService } from './eligibility-criteria.service';

describe('EligibilityCriteriaService', () => {
  let service: EligibilityCriteriaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EligibilityCriteriaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
