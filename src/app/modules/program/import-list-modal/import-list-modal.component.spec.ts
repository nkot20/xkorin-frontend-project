import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportListModalComponent } from './import-list-modal.component';

describe('ImportListModalComponent', () => {
  let component: ImportListModalComponent;
  let fixture: ComponentFixture<ImportListModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ImportListModalComponent]
    });
    fixture = TestBed.createComponent(ImportListModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
