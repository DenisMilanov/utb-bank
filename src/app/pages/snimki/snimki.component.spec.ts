import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SnimkiComponent } from './snimki.component';

describe('SnimkiComponent', () => {
  let component: SnimkiComponent;
  let fixture: ComponentFixture<SnimkiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SnimkiComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SnimkiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
