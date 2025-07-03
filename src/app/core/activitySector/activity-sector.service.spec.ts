import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivitySectorService } from './activity-sector.service';

describe('ActivitySectorService', () => {
  let service: ActivitySectorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(ActivitySectorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
}); 