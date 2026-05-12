import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupBalances } from './group-balances';

describe('GroupBalances', () => {
  let component: GroupBalances;
  let fixture: ComponentFixture<GroupBalances>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupBalances],
    }).compileComponents();

    fixture = TestBed.createComponent(GroupBalances);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
