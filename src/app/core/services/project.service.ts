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
}
