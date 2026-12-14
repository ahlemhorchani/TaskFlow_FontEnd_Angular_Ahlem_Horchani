import { Component, inject, input, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';

import { Task } from '../../models/task.model';
import { TaskFormComponent } from '../task-form/task-form';

@Component({
  selector: 'app-task-edit',
  standalone: true,
  imports: [CommonModule, TaskFormComponent],
  templateUrl: './task-edit.html',
})
export class TaskEdit implements OnInit {
  // Paramètres récupérés depuis l'URL
  id = input.required<string>();
  taskId = input.required<string>();

  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private router = inject(Router);

  task = signal<Task | null>(null);
  loading = signal(true);
  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);
  statusMessage = signal<string | null>(null);

  // Chargement après initialisation des inputs
  ngOnInit(): void {
    this.loadTask();
  }

  loadTask(): void {
    const projectId = Number(this.id());
    const taskId = Number(this.taskId());

    this.projectService.getProjectById(projectId).subscribe({
      next: (project) => {
        const foundTask = project.tasks?.find((t) => Number(t.id) === taskId);

        if (!foundTask) {
          this.errorMessage.set('Tâche introuvable.');
        } else {
          this.task.set({ ...foundTask });
        }

        this.loading.set(false);
      },

      error: () => {
        this.errorMessage.set('Erreur lors du chargement de la tâche.');
        this.loading.set(false);
      },
    });
  }

  onSubmit(updatedTask: Task): void {
    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.taskService.updateTask(this.taskId(), updatedTask, Number(this.id())).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.router.navigate(['/projects', this.id()]);
      },

      error: () => {
        this.isSubmitting.set(false);
        this.errorMessage.set('Erreur lors de la modification de la tâche.');
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/projects', this.id()]);
  }
}
