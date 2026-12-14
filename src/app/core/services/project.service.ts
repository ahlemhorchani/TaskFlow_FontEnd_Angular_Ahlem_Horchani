import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Project } from '../../features/projects/models/project.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private serviceId: string;
  private httpClient = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/projects';

  // 1. Déclaration des Signals pour le chargement et les erreurs
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  constructor() {
    this.serviceId = Math.random().toString(36).substring(2, 9);
    console.log(`[ProjectService] Instance créée avec l'ID : ${this.serviceId}`);
  }

  getProjects(): Observable<Project[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.httpClient.get<Project[]>(this.apiUrl).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.error.set('Erreur lors du chargement des projets.');
        this.loading.set(false);
        return throwError(() => err);
      }),
    );
  }

  addProject(project: Project): Observable<Project> {
    this.loading.set(true);
    this.error.set(null);

    const payload: Omit<Project, 'id'> & { tasks: Project['tasks'] } = {
      name: project.name,
      description: project.description,
      status: project.status,
      startDate: project.startDate,
      budget: Number(project.budget),
      tasks: project.tasks ?? [],
    };

    return this.httpClient.post<Project>(this.apiUrl, payload).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.error.set("Erreur lors de l'ajout du projet.");
        this.loading.set(false);
        return throwError(() => err);
      }),
    );
  }
  getProjectById(id: string | number): Observable<Project> {
    this.loading.set(true);
    this.error.set(null);

    return this.httpClient.get<Project>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.error.set('Erreur lors du chargement du projet.');
        this.loading.set(false);
        return throwError(() => err);
      }),
    );
  }

  updateProject(id: string | number, project: Partial<Project>): Observable<Project> {
    this.loading.set(true);
    this.error.set(null);

    const payload: Partial<Project> = {
      ...project,
      ...(project.budget !== undefined ? { budget: Number(project.budget) } : {}),
    };

    return this.httpClient.patch<Project>(`${this.apiUrl}/${id}`, payload).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.error.set('Erreur lors de la modification du projet.');
        this.loading.set(false);
        return throwError(() => err);
      }),
    );
  }
}
