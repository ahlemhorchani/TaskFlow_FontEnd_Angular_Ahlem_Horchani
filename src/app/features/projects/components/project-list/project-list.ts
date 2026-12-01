import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectCardComponent } from '../project-card/project-card';
import { Project } from '../../models/project.model';
import { Task } from '../../models/task.model'; // <-- Ajustez selon l'emplacement de task.model.ts
import { ProjectService } from '../../../../core/services/project.service';
import { ProjectFormComponent } from '../project-form/project-form';
import { TaskFormComponent } from '../task-form/task-form';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [FormsModule, ProjectCardComponent, ProjectFormComponent, TaskFormComponent],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectListComponent implements OnInit {
  // Injection du service
  private projectService = inject(ProjectService);

  // Initialisation avec un tableau vide (les données viendront du service)
  projects = signal<Project[]>([]);

  // Terme de recherche lié avec [(ngModel)]
  searchTerm = signal<string>('');

  // Signal calculé qui filtre les projets selon leur nom
  filteredProjects = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) {
      return this.projects();
    }
    return this.projects().filter((project) => project.name.toLowerCase().includes(term));
  });

  ngOnInit(): void {
    this.projectService.getProjects().subscribe((projects: Project[]) => {
      this.projects.set(projects);
    });
  }

  onProjectSelected(project: Project): void {
    console.log('Projet sélectionné :', project);
  }

  selectedProject: Project | null = null;

  selectForEdit(project: Project): void {
    this.selectedProject = project;
  }

  handleProjectSave(project: Project): void {
    console.log('Reçu du formulaire :', project);
    // Ici : ajouter si création, ou mettre à jour si modification
    this.selectedProject = null; // Repasse en mode création après sauvegarde
  }

  selectedTask: Task | null = null;

  handleTaskSubmitted(task: Task): void {
    console.log('Tâche reçue dans le parent :', task);
    this.selectedTask = null;
  }
}
