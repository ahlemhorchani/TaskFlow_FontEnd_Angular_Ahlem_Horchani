import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectFormComponent } from '../project-form/project-form';
import { ProjectService } from '../../../../core/services/project.service';
import { Project } from '../../models/project.model';

@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [ProjectFormComponent],
  templateUrl: './project-create.html',
})
export class ProjectCreateComponent {
  protected projectService = inject(ProjectService);
  private router = inject(Router);

  statusMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  onProjectSubmitted(projectData: Project): void {
    this.errorMessage.set(null);
    this.projectService.addProject(projectData).subscribe({
      next: () => {
        this.statusMessage.set('Projet créé avec succès.');
        this.router.navigate(['/projects']);
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message || 'Erreur lors de la création du projet.');
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/projects']);
  }
}
