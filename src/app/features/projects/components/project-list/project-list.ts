import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectCardComponent, ProjectTaskStatusChangeEvent } from '../project-card/project-card';
import { Project } from '../../models/project.model';
import { Task } from '../../models/task.model';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { UserService } from '../../../../core/services/user.service';
import { ProjectFormComponent } from '../project-form/project-form';
import { TaskFormComponent } from '../task-form/task-form';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [FormsModule, ProjectCardComponent, ProjectFormComponent, TaskFormComponent, RouterLink],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectListComponent implements OnInit {
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private userService = inject(UserService);

  // Filtre des tâches
  taskStatusFilter = signal<'all' | 'En cours' | 'Terminé'>('all');

  // Données
  projects = signal<Project[]>([]);
  assigneesMap = signal<Record<string, string>>({});
  searchTerm = signal<string>('');

  // Messages
  feedbackMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  // Formulaire projet
  showProjectForm = signal<boolean>(false);
  selectedProject = signal<Project | null>(null);

  // Formulaire tâche
  showTaskForm = signal<boolean>(false);
  targetProjectId = signal<string | number | null>(null);
  selectedTask = signal<Task | null>(null);

  // Recherche des projets
  filteredProjects = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();

    if (!term) {
      return this.projects();
    }

    return this.projects().filter((project) => project.name.toLowerCase().includes(term));
  });

  ngOnInit(): void {
    this.projectService.getProjects().subscribe({
      next: (projects: Project[]) => {
        this.projects.set(projects);
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message);
      },
    });

    this.userService.getUsers().subscribe({
      next: (users) => {
        const map: Record<string, string> = {};

        for (const u of users) {
          map[String(u.id)] = u.name;
        }

        this.assigneesMap.set(map);
      },
      error: (err) => {
        console.error('Erreur chargement utilisateurs :', err);
      },
    });
  }

  // Changement du statut d'une tâche
  onTaskStatusChange(event: ProjectTaskStatusChangeEvent): void {
    this.projects.update((currentList) =>
      currentList.map((project) => {
        if (String(project.id) !== String(event.projectId)) {
          return project;
        }

        const updatedTasks = (project.tasks ?? []).map((task) => {
          if (String(task.id) !== String(event.taskId)) {
            return task;
          }

          return {
            ...task,
            status: event.newStatus,
          };
        });

        return {
          ...project,
          tasks: updatedTasks,
        };
      }),
    );
  }

  onProjectSelected(project: Project): void {
    console.log('Projet sélectionné :', project);
  }

  // Afficher un message de confirmation
  private showConfirmation(message: string): void {
    this.errorMessage.set(null);
    this.feedbackMessage.set(message);

    setTimeout(() => {
      if (this.feedbackMessage() === message) {
        this.feedbackMessage.set(null);
      }
    }, 3500);
  }

  // Projets : création et modification
  openNewProjectForm(): void {
    this.selectedProject.set(null);
    this.errorMessage.set(null);
    this.showProjectForm.set(true);
  }

  selectProjectForEdit(project: Project): void {
    this.selectedProject.set({
      ...project,
      tasks: [...(project.tasks ?? [])],
    });

    this.errorMessage.set(null);
    this.showProjectForm.set(true);
  }

  closeProjectForm(): void {
    this.selectedProject.set(null);
    this.showProjectForm.set(false);
  }

  handleProjectSave(projectData: Project): void {
    const currentEdit = this.selectedProject();
    this.errorMessage.set(null);

    if (currentEdit) {
      this.projectService.updateProject(currentEdit.id, projectData).subscribe({
        next: (savedProject) => {
          this.projects.update((list) =>
            list.map((p) =>
              String(p.id) === String(currentEdit.id)
                ? {
                    ...p,
                    ...savedProject,
                    id: p.id,
                    tasks: savedProject.tasks ?? p.tasks ?? [],
                  }
                : p,
            ),
          );

          this.showConfirmation('Projet modifié avec succès.');
          this.closeProjectForm();
        },
        error: (err: Error) => {
          this.errorMessage.set(err.message);
        },
      });
    } else {
      this.projectService.addProject(projectData).subscribe({
        next: (createdProject) => {
          const normalizedProject: Project = {
            ...createdProject,
            tasks: createdProject.tasks ?? [],
          };

          this.projects.update((list) => [...list, normalizedProject]);

          this.showConfirmation('Projet ajouté avec succès.');
          this.closeProjectForm();
        },
        error: (err: Error) => {
          this.errorMessage.set(err.message);
        },
      });
    }
  }

  // Tâches : création et modification
  openAddTaskForm(project: Project): void {
    this.targetProjectId.set(project.id);
    this.selectedTask.set(null);
    this.errorMessage.set(null);
    this.showTaskForm.set(true);
  }

  openEditTaskForm(event: { projectId: string | number; task: Task }): void {
    this.targetProjectId.set(event.projectId);
    this.selectedTask.set({ ...event.task });
    this.errorMessage.set(null);
    this.showTaskForm.set(true);
  }

  closeTaskForm(): void {
    this.targetProjectId.set(null);
    this.selectedTask.set(null);
    this.showTaskForm.set(false);
  }

  handleTaskSubmitted(taskData: Task): void {
    const projectId = this.targetProjectId();
    const currentTask = this.selectedTask();

    if (projectId === null) {
      return;
    }

    this.errorMessage.set(null);

    if (currentTask) {
      this.taskService.updateTask(currentTask.id, taskData, projectId).subscribe({
        next: (savedTask) => {
          this.projects.update((list) =>
            list.map((project) => {
              if (String(project.id) !== String(projectId)) {
                return project;
              }

              const nextTasks = (project.tasks ?? []).map((t) =>
                String(t.id) === String(currentTask.id) ? { ...t, ...savedTask, id: t.id } : t,
              );

              return { ...project, tasks: nextTasks };
            }),
          );

          this.showConfirmation('Tâche modifiée avec succès.');
          this.closeTaskForm();
        },
        error: (err: Error) => {
          this.errorMessage.set(err.message);
        },
      });
    } else {
      this.taskService.addTask(projectId, taskData).subscribe({
        next: (createdTask) => {
          this.projects.update((list) =>
            list.map((project) => {
              if (String(project.id) !== String(projectId)) {
                return project;
              }

              return {
                ...project,
                tasks: [...(project.tasks ?? []), createdTask],
              };
            }),
          );

          this.showConfirmation('Tâche ajoutée avec succès.');
          this.closeTaskForm();
        },
        error: (err: Error) => {
          this.errorMessage.set(err.message);
        },
      });
    }
  }

  // Suppression d'une tâche dans le projet concerné
  onTaskDelete(event: { projectId: string | number; taskId: string | number }): void {
    this.projects.update((currentList) =>
      currentList.map((project) => {
        if (String(project.id) !== String(event.projectId)) {
          return project;
        }

        const updatedTasks = (project.tasks ?? []).filter(
          (task) => String(task.id) !== String(event.taskId),
        );

        return {
          ...project,
          tasks: updatedTasks,
        };
      }),
    );

    this.showConfirmation('Tâche supprimée avec succès.');
  }
}
