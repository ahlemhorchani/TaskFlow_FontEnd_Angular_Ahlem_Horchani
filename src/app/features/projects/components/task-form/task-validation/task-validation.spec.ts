import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskValidation } from './task-validation';

describe('TaskValidation', () => {
  let component: TaskValidation;
  let fixture: ComponentFixture<TaskValidation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskValidation],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskValidation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
