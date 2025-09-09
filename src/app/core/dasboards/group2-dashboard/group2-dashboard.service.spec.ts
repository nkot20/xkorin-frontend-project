import { TestBed } from '@angular/core/testing';

import { Group2DashboardService } from './group2-dashboard.service';

describe('Group2DashboardService', () => {
  let service: Group2DashboardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Group2DashboardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
