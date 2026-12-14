import { Component, inject, input, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, switchMap, tap, catchError, of } from 'rxjs';

import { Project } from '../../models/project.model';
import { ProjectService } from '../../../../core/services/project.service';

@Component({
  selector: 'app-project-details',
  standalone: true,

  // RouterOutlet permet d'afficher TaskCreate et TaskEdit
  imports: [RouterOutlet],

  styleUrl: './project-details.css',
  templateUrl: './project-details.html',
})
export class ProjectDetails {
  // Identifiant récupéré depuis l'URL
  id = input.required<string>();

  // Injection du service
  private projectService = inject(ProjectService);

  // Données du projet
  project = signal<Project | null>(null);

  // État du chargement
  loading = signal<boolean>(false);

  // Message d'erreur
  errorMessage = signal<string | null>(null);

  constructor() {
    // Observer les changements de l'identifiant dans l'URL
    toObservable(this.id)
      .pipe(
        distinctUntilChanged(),

        tap(() => {
          this.loading.set(true);
          this.errorMessage.set(null);
          this.project.set(null);
        }),

        // Annuler la requête précédente si l'identifiant change
        switchMap((id) => {
          const projectId = Number(id);

          if (!Number.isInteger(projectId) || projectId <= 0) {
            this.errorMessage.set('Identifiant du projet invalide.');
            return of(null);
          }

          return this.projectService.getProjectById(projectId).pipe(
            catchError((err) => {
              this.errorMessage.set(
                err.status === 404 ? 'Projet introuvable.' : 'Erreur lors du chargement du projet.',
              );

              return of(null);
            }),
          );
        }),

        takeUntilDestroyed(),
      )
      .subscribe((project) => {
        this.project.set(project);
        this.loading.set(false);
      });
  }
}
