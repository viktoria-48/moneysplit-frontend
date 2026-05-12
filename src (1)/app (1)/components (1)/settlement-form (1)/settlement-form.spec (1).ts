import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettlementForm } from './settlement-form';

describe('SettlementForm', () => {
  let component: SettlementForm;
  let fixture: ComponentFixture<SettlementForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettlementForm],
    }).compileComponents();

    fixture = TestBed.createComponent(SettlementForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
