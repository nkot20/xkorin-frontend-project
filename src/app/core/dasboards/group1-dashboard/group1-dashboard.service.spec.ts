import { TestBed } from '@angular/core/testing';

import { Group1DashboardService } from './group1-dashboard.service';

describe('Group1DashboardService', () => {
  let service: Group1DashboardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Group1DashboardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
