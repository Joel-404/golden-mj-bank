import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardMovil } from './dashboard-movil';

describe('DashboardMovil', () => {
  let component: DashboardMovil;
  let fixture: ComponentFixture<DashboardMovil>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardMovil],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardMovil);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
