import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParticipantsEmptyComponent } from './participants-empty.component';

describe('ParticipantsEmptyComponent', () => {
  let component: ParticipantsEmptyComponent;
  let fixture: ComponentFixture<ParticipantsEmptyComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ParticipantsEmptyComponent]
    });
    fixture = TestBed.createComponent(ParticipantsEmptyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
