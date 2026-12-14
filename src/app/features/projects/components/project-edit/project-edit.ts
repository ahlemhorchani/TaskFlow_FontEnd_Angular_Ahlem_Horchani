
import { Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  toObservable,
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  distinctUntilChanged,
  switchMap,
  tap,
  catchError,
  of,
} from 'rxjs';

import { Project } from '../../models/project.model';
import { ProjectService } from '../../../../core/services/project.service';
import { ProjectFormComponent } from '../project-form/project-form';

@Component({
  selector: 'app-project-edit',
  standalone: true,
  imports: [ProjectFormComponent, RouterLink],
  styleUrl: './project-edit.css',
  templateUrl: './project-edit.html',
})
export class ProjectEdit {

  // Identifiant récupéré depuis l'URL
  id = input.required<string>();

  // Injection des services
  protected projectService = inject(ProjectService);
  private router = inject(Router);

  // Données du projet
  project = signal<Project | null>(null);

  // États du composant
  loading = signal<boolean>(false);
  statusMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  constructor() {

    // Surveiller les changements de l'identifiant
    toObservable(this.id).pipe(

      distinctUntilChanged(),

      tap(() => {
        this.loading.set(true);
        this.project.set(null);
        this.errorMessage.set(null);
      }),

      // Charger le projet correspondant à l'ID
      switchMap((id) => {

        const projectId = Number(id);

        if (!Number.isInteger(projectId) || projectId <= 0) {
          this.errorMessage.set('Identifiant du projet invalide.');
          return of(null);
        }

        return this.projectService.getProjectById(projectId).pipe(

          catchError((err) => {
            this.errorMessage.set(
              err.status === 404
                ? 'Projet introuvable.'
                : 'Erreur lors du chargement du projet.'
            );

            return of(null);
          })

        );
      }),

      takeUntilDestroyed()

    ).subscribe((project) => {

      this.project.set(project);
      this.loading.set(false);

    });
  }

  // Enregistrer les modifications
  onProjectSubmitted(projectData: Project): void {

    this.errorMessage.set(null);
    this.statusMessage.set(null);

    this.projectService.updateProject(this.id(), projectData).subscribe({

      next: (updatedProject) => {
        this.project.set(updatedProject);

        this.statusMessage.set(
          'Projet modifié avec succès.'
        );

        // Retour aux détails du projet
        this.router.navigate(['/projects', this.id()]);
      },

      error: (err: Error) => {
        this.errorMessage.set(
          err.message || 'Erreur lors de la modification du projet.'
        );
      },

    });
  }

  // Annuler la modification
  onCancel(): void {
    this.router.navigate(['/projects', this.id()]);
  }
}
