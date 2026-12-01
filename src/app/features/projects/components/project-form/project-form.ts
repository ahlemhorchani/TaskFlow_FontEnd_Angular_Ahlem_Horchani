// features/projects/components/project-form/project-form.component.ts
import { Component, effect, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Project, ProjectStatus } from '../../models/project.model';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css',
})
export class ProjectFormComponent {
  projectToEdit = input<Project | null>(null);
  projectSubmitted = output<Project>();

  readonly statuses: ProjectStatus[] = ['En attente', 'En cours', 'Terminé'];
  project: Project = this.createEmptyProject();

  constructor() {
    effect(() => {
      const incoming = this.projectToEdit();
      if (incoming) {
        this.project = {
          ...incoming,
          tasks: incoming.tasks ? [...incoming.tasks] : [],
        };
      } else {
        this.project = this.createEmptyProject();
      }
    });
  }

  get isEditMode(): boolean {
    return this.projectToEdit() !== null;
  }

  private createEmptyProject(): Project {
    return {
      id: 0,
      name: '',
      description: '',
      status: 'En attente',
      tasks: [],
      startDate: '',
      budget: 0,
    };
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const existing = this.projectToEdit();
    const result: Project = {
      ...this.project,
      id: existing ? existing.id : this.project.id || Date.now(),
      tasks: existing ? existing.tasks : this.project.tasks,
      budget: Number(this.project.budget),
    };

    console.log('Projet soumis :', result);
    this.projectSubmitted.emit(result);

    const resetState = this.createEmptyProject();
    form.resetForm(resetState);
    this.project = resetState;
  }
}
