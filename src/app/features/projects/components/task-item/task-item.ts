import { Component, input, output } from '@angular/core';

import { CommonModule, DatePipe, NgClass, NgStyle } from '@angular/common';

import { RouterLink } from '@angular/router';

import { Task, TaskStatus } from '../../models/task.model';

import { TruncatePipe } from '../../../../shared/pipes/truncate.pipe';
import { DeadlinePipe } from '../../../../shared/pipes/deadline.pip';

import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { OverdueDirective } from '../../../../shared/directives/overdue.directive';
import { TooltipDirective } from '../../../../shared/directives/tooltip.directive';

export interface TaskStatusChangeEvent {
  taskId: string | number;
  newStatus: TaskStatus;
}

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    NgClass,
    NgStyle,
    RouterLink,
    TruncatePipe,
    DeadlinePipe,
    HighlightDirective,
    OverdueDirective,
    TooltipDirective,
  ],
  templateUrl: './task-item.html',
  styleUrl: './task-item.css',
})
export class TaskItemComponent {
  // Inputs
  task = input.required<Task>();
  showAssignee = input<boolean>(false);
  assigneeName = input<string | null>(null);

  // Nouvel input : identifiant du projet parent
  projectId = input<string | number | null>(null);

  // Outputs
  deleteTask = output<string | number>();
  taskStatusChange = output<TaskStatusChangeEvent>();

  private readonly statusCycle: Record<TaskStatus, TaskStatus> = {
    'En attente': 'En cours',
    'En cours': 'Terminé',
    Terminé: 'En attente',
  };

  // Changer le statut
  onCycleStatus(): void {
    const current = this.task();

    const nextStatus = this.statusCycle[current.status] ?? 'En attente';

    this.taskStatusChange.emit({
      taskId: current.id,
      newStatus: nextStatus,
    });
  }

  // Classe du badge de statut
  getStatusBadgeClass(status: TaskStatus): string {
    switch (status) {
      case 'Terminé':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';

      case 'En cours':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';

      case 'En attente':
        return 'bg-amber-100 text-amber-800 border-amber-200';

      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  }

  // Classe du badge de priorité
  getPriorityBadgeClass(priority: Task['priority']): string {
    switch (priority) {
      case 'Haute':
        return 'bg-red-100 text-red-700 font-bold border-red-200';

      case 'Moyenne':
        return 'bg-orange-100 text-orange-700 font-semibold border-orange-200';

      case 'Basse':
        return 'bg-slate-100 text-slate-600 font-normal border-slate-200';

      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  }

  // Style de la date d'échéance
  getDueDateStyle(task: Task): Record<string, string> {
    if (!task.dueDate) {
      return { color: '#94a3b8' };
    }

    if (task.status === 'Terminé') {
      return { color: '#059669', fontWeight: '600' };
    }

    const due = new Date(task.dueDate).getTime();
    const now = Date.now();

    if (!Number.isNaN(due) && due < now) {
      return { color: '#dc2626', fontWeight: '700' };
    }

    return { color: '#475569' };
  }

  // Supprimer une tâche
  onDelete(): void {
    this.deleteTask.emit(this.task().id);
  }
}
