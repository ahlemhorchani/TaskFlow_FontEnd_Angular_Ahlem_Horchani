import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Task } from '../../models/task.model';

import { TaskItemComponent, TaskStatusChangeEvent } from '../task-item/task-item';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, TaskItemComponent],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskListComponent {
  // Inputs
  tasks = input.required<Task[]>();
  showAssignee = input<boolean>(false);
  assigneesMap = input<Record<string, string>>({});

  // Nouvel input : identifiant du projet parent
  projectId = input<string | number | null>(null);

  // Outputs
  editTask = output<Task>();
  taskStatusChange = output<TaskStatusChangeEvent>();
  deleteTask = output<string | number>();

  // Modifier une tâche
  onEdit(task: Task): void {
    this.editTask.emit({ ...task });
  }

  // Changer le statut
  onChildStatusChange(event: TaskStatusChangeEvent): void {
    this.taskStatusChange.emit(event);
  }

  // Supprimer une tâche
  onDeleteTask(taskId: string | number): void {
    this.deleteTask.emit(taskId);
  }

  // Récupérer le nom de l'utilisateur assigné
  getAssigneeName(task: Task): string | null {
    if (task.assigneeId === undefined || task.assigneeId === null) {
      return null;
    }

    return this.assigneesMap()[String(task.assigneeId)] ?? null;
  }
}
