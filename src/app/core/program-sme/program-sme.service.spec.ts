import { TestBed } from '@angular/core/testing';

import { ProgramSmeService } from './program-sme.service';

describe('ProgramSmeService', () => {
  let service: ProgramSmeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProgramSmeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
