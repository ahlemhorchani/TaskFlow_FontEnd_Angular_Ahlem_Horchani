// features/tasks/components/task-form/task-form.component.ts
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

  // 6) Réception de la tâche à modifier (ou null en mode création)
  taskToEdit = input<Task | null>(null);

  // 6) Émission des données validées vers le composant parent
  taskSubmitted = output<Task>();

  readonly priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];
  readonly statuses: TaskStatus[] = ['En attente', 'En cours', 'Terminé'];

  // 1) Liste des utilisateurs récupérée depuis UserService
  users = signal<UserOption[]>([]);

  // 1) & 2) FormGroup construit avec FormBuilder et valeurs par défaut
  taskForm: FormGroup = this.fb.group({
    id: [0],
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.maxLength(200)]],
    priority: ['Moyenne' as TaskPriority, [Validators.required]],
    status: ['En attente' as TaskStatus, [Validators.required]],
    dueDate: ['', [Validators.required]],
    assigneeId: [null as number | null], // Facultatif
  });

  constructor() {
    // 6) Préremplissage avec patchValue() en mode modification, ou réinitialisation en mode création
    effect(() => {
      const task = this.taskToEdit();
      if (task) {
        this.taskForm.patchValue({
          id: task.id,
          title: task.title,
          description: task.description ?? '',
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate,
          assigneeId: task.assigneeId ?? null,
        });
      } else {
        this.resetToDefaults();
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

  // 5) Soumission du formulaire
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
}
