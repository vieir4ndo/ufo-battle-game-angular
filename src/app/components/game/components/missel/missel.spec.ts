import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Missel } from './missel';

describe('Missel', () => {
  let component: Missel;
  let fixture: ComponentFixture<Missel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Missel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Missel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
