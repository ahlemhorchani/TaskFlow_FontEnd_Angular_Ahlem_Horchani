// core/services/task.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { Project } from '../../features/projects/models/project.model';
import { Task } from '../../features/projects/models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private http = inject(HttpClient);
  private projectsUrl = 'http://localhost:3000/projects';

  addTask(projectId: string | number, task: Task): Observable<Task> {
    return this.http.get<Project>(`${this.projectsUrl}/${projectId}`).pipe(
      switchMap((project) => {
        const currentTasks = project.tasks ?? [];
        const createdTask: Task = {
          ...task,
          id: task.id ?? Date.now(),
        };
        const updatedTasks = [...currentTasks, createdTask];

        return this.http
          .patch<Project>(`${this.projectsUrl}/${projectId}`, { tasks: updatedTasks })
          .pipe(map(() => createdTask));
      }),
      catchError((err) => this.handleError(err, "l'ajout de la tâche")),
    );
  }

  updateTask(
    taskId: string | number,
    updatedTask: Task,
    projectId?: string | number,
  ): Observable<Task> {
    const normalizedTask: Task = {
      ...updatedTask,
      id: taskId,
    };

    if (projectId !== undefined && projectId !== null) {
      return this.updateTaskInProject(projectId, taskId, normalizedTask);
    }

    // Fallback si seul taskId est passé : recherche le projet contenant la tâche
    return this.http.get<Project[]>(this.projectsUrl).pipe(
      switchMap((projects) => {
        const ownerProject = projects.find((p) =>
          (p.tasks ?? []).some((t) => String(t.id) === String(taskId)),
        );
        if (!ownerProject) {
          return throwError(() => new Error(`Aucune tâche trouvée avec l'identifiant ${taskId}.`));
        }
        return this.updateTaskInProject(ownerProject.id, taskId, normalizedTask);
      }),
      catchError((err) => this.handleError(err, 'la modification de la tâche')),
    );
  }

  private updateTaskInProject(
    projectId: string | number,
    taskId: string | number,
    normalizedTask: Task,
  ): Observable<Task> {
    return this.http.get<Project>(`${this.projectsUrl}/${projectId}`).pipe(
      switchMap((project) => {
        const currentTasks = project.tasks ?? [];
        const nextTasks = currentTasks.map((t) =>
          String(t.id) === String(taskId) ? { ...t, ...normalizedTask, id: t.id } : t,
        );

        return this.http
          .patch<Project>(`${this.projectsUrl}/${projectId}`, { tasks: nextTasks })
          .pipe(map(() => normalizedTask));
      }),
      catchError((err) => this.handleError(err, 'la modification de la tâche')),
    );
  }

  private handleError(error: HttpErrorResponse | Error, context: string): Observable<never> {
    if (!(error instanceof HttpErrorResponse)) {
      return throwError(() => error);
    }
    console.error(`Erreur lors de ${context} :`, error);
    const message =
      error.status === 0
        ? 'Serveur inaccessible (vérifiez json-server sur le port 3000).'
        : `Échec lors de ${context} (code ${error.status}).`;
    return throwError(() => new Error(message));
  }
}
