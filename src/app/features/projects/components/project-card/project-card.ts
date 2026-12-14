import { Component, inject, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Project } from '../../models/project.model';
import { Task, TaskStatus } from '../../models/task.model';
import { TaskListComponent } from '../task-list/task-list';
import { TaskStatusChangeEvent } from '../task-item/task-item';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { RouterLink } from '@angular/router';
export interface ProjectTaskStatusChangeEvent {
  projectId: string | number;
  taskId: string | number;
  newStatus: TaskStatus;
}

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [CommonModule, TaskListComponent, RouterLink],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css',
})
export class ProjectCardComponent {
  project = input.required<Project>();
  showAssignee = input<boolean>(true);
  assigneesMap = input<Record<string, string>>({});

  // Filtre reçu depuis ProjectList
  taskStatusFilter = input<'all' | 'En cours' | 'Terminé'>('all');

  // Événements
  projectSelected = output<Project>();
  editRequested = output<Project>();
  addTaskRequested = output<Project>();

  taskEditRequested = output<{
    projectId: string | number;
    task: Task;
  }>();

  taskStatusChange = output<ProjectTaskStatusChangeEvent>();

  taskDeleteRequested = output<{
    projectId: string | number;
    taskId: string | number;
  }>();

  favoritesService = inject(FavoritesService);

  // Favoris
  toggleFavorite(): void {
    this.favoritesService.toggle(this.project().id);
  }

  isFavorite(): boolean {
    return this.favoritesService.isFavorite(this.project().id);
  }

  // Nombre de tâches terminées
  completedTasksCount = computed(() => {
    const tasks = this.project()?.tasks ?? [];

    return tasks.filter((task) => task.status === 'Terminé').length;
  });

  // Progression du projet
  progressPercentage = computed(() => {
    const tasks = this.project()?.tasks ?? [];

    if (tasks.length === 0) {
      return 0;
    }

    return Math.round((this.completedTasksCount() / tasks.length) * 100);
  });

  completionRate = computed(() => {
    return this.progressPercentage() / 100;
  });

  // Coût moyen par tâche
  averageTaskCost = computed(() => {
    const proj = this.project();
    const tasks = proj?.tasks;

    if (!tasks || tasks.length === 0) {
      return 0;
    }

    return proj.budget / tasks.length;
  });

  // Filtrer les tâches
  filteredTasks = computed(() => {
    const tasks = this.project()?.tasks ?? [];
    const filter = this.taskStatusFilter();

    if (filter === 'all') {
      return tasks;
    }

    return tasks.filter((task) => task.status === filter);
  });

  // Afficher les trois premières tâches filtrées
  affichagetranche = computed(() => {
    return this.filteredTasks().slice(0, 3);
  });

  // Trier les tâches filtrées par priorité
  affichagePrioritaire = computed(() => {
    const tasks = this.filteredTasks();

    const priorityOrder: { [key: string]: number } = {
      Urgent: 0,
      Haute: 1,
      Moyenne: 2,
      Basse: 3,
    };

    return [...tasks].sort((a, b) => {
      const pA = priorityOrder[a.priority] ?? 99;
      const pB = priorityOrder[b.priority] ?? 99;

      return pA - pB;
    });
  });

  // Couleur de la barre de progression
  barColor = computed(() => {
    const percentage = this.progressPercentage();

    if (percentage < 34) {
      return '#ef4444';
    }

    if (percentage <= 66) {
      return '#f59e0b';
    }

    return '#22c55e';
  });

  // Changement du statut d'une tâche
  onTaskStatusChange(event: TaskStatusChangeEvent): void {
    this.taskStatusChange.emit({
      projectId: this.project().id,
      taskId: event.taskId,
      newStatus: event.newStatus,
    });
  }

  // Sélection du projet
  selectProject(): void {
    this.projectSelected.emit({ ...this.project() });
  }

  // Modification du projet
  onEditClick(): void {
    this.editRequested.emit({ ...this.project() });
  }

  // Ajout d'une tâche
  onAddTaskClick(): void {
    this.addTaskRequested.emit({ ...this.project() });
  }

  // Modification d'une tâche
  onTaskEdit(task: Task): void {
    this.taskEditRequested.emit({
      projectId: this.project().id,
      task: { ...task },
    });
  }

  // Suppression d'une tâche
  onTaskDelete(taskId: string | number): void {
    this.taskDeleteRequested.emit({
      projectId: this.project().id,
      taskId: taskId,
    });
  }

  // Classe CSS selon le statut du projet
  getProjectStatusClass(status: string): string {
    switch (status) {
      case 'Terminé':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';

      case 'En cours':
        return 'bg-amber-100 text-amber-800 border-amber-200';

      case 'En attente':
        return 'bg-slate-100 text-slate-700 border-slate-200';

      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  }
}
