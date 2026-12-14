import { Component, OnInit, effect, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { UserService } from '../../../../core/services/user.service';

export interface UserOption {
  id: number;
  name: string;
}

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
})
export class TaskFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);

  projectId = input<string | number | null>(null);
  taskToEdit = input<Task | null>(null);
  isSubmitting = input<boolean>(false);
  statusMessage = input<string | null>(null);
  errorMessage = input<string | null>(null);

  taskSubmitted = output<Task>();
  cancelled = output<void>();

  readonly priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];
  readonly statuses: TaskStatus[] = ['En attente', 'En cours', 'Terminé'];

  users = signal<UserOption[]>([]);
  localSubmitting = signal<boolean>(false);

  taskForm: FormGroup = this.fb.group({
    id: [0],
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.maxLength(200)]],
    priority: ['Moyenne' as TaskPriority, [Validators.required]],
    status: ['En attente' as TaskStatus, [Validators.required]],
    dueDate: ['', [Validators.required]],
    assigneeId: [null as number | null],
  });

  constructor() {
    effect(() => {
      const task = this.taskToEdit();
      if (task) {
        const formattedDate = task.dueDate ? String(task.dueDate).slice(0, 10) : '';
        this.taskForm.patchValue({
          id: task.id,
          title: task.title,
          description: task.description ?? '',
          priority: task.priority,
          status: task.status,
          dueDate: formattedDate,
          assigneeId: task.assigneeId ?? null,
        });
      } else {
        this.resetToDefaults();
      }
    });

    effect(() => {
      if (!this.isSubmitting()) {
        this.localSubmitting.set(false);
      }
    });
  }

  ngOnInit(): void {
    this.userService.getUsers().subscribe({
      next: (data: UserOption[]) => {
        this.users.set(data);
      },
      error: (err) => {
        console.error('Erreur chargement utilisateurs :', err);
      },
    });
  }

  get isEditMode(): boolean {
    return this.taskToEdit() !== null;
  }

  get saving(): boolean {
    return this.isSubmitting() || this.localSubmitting();
  }

  private resetToDefaults(): void {
    this.taskForm.reset({
      id: 0,
      title: '',
      description: '',
      priority: 'Moyenne',
      status: 'En attente',
      dueDate: '',
      assigneeId: null,
    });
  }

  onCancel(): void {
    this.resetToDefaults();
    this.localSubmitting.set(false);
    this.cancelled.emit();
  }

  /*
  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const raw = this.taskForm.getRawValue();
    const editing = this.taskToEdit();

    const submittedTask: Task = {
      id: editing ? editing.id : raw.id || Date.now(),
      title: raw.title.trim(),
      description: (raw.description ?? '').trim(),
      priority: raw.priority,
      status: raw.status,
      dueDate: raw.dueDate,
      ...(raw.assigneeId !== null && raw.assigneeId !== ''
        ? { assigneeId: Number(raw.assigneeId) }
        : {}),
    };

    console.log('Données de la tâche (getRawValue) :', raw);
    console.log('Tâche soumise :', submittedTask);

    this.taskSubmitted.emit(submittedTask);
    this.resetToDefaults();
  }
  */
  onSubmit(): void {
    if (this.taskForm.invalid || this.saving) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.localSubmitting.set(true);

    const raw = this.taskForm.getRawValue();
    const editing = this.taskToEdit();

    const submittedTask: Task = {
      id: editing ? editing.id : raw.id || Date.now(),
      title: raw.title.trim(),
      description: (raw.description ?? '').trim(),
      priority: raw.priority,
      status: raw.status,
      dueDate: raw.dueDate,
      ...(raw.assigneeId !== null && raw.assigneeId !== ''
        ? { assigneeId: Number(raw.assigneeId) }
        : {}),
    };

    console.log('Données de la tâche (getRawValue) :', raw);
    console.log('Tâche soumise :', submittedTask);

    this.taskSubmitted.emit(submittedTask);
    this.resetToDefaults();
  }
}
