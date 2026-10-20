import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Project } from '../../models/project.model';
import { TaskListComponent } from '../task-list/task-list';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [CommonModule, TaskListComponent],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css',
})
export class ProjectCardComponent {
  project = input.required<Project>();

  // 1. Calcul du taux de réalisation
  completionRate = computed(() => {
    const tasks = this.project()?.tasks;
    if (!tasks || tasks.length === 0) {
      return 0;
    }
    const completedTasks = tasks.filter((task) => task.status === 'Terminé').length;
    return completedTasks / tasks.length;
  });

  // 2. Calcul du coût moyen par tâche
  averageTaskCost = computed(() => {
    const proj = this.project();
    const tasks = proj?.tasks;
    if (!tasks || tasks.length === 0) {
      return 0;
    }
    return proj.budget / tasks.length;
  });

  // 3. Premier signal : Tranche des 3 premières tâches (Index 0 à 3)
  affichagetranche = computed(() => {
    const tasks = this.project()?.tasks;
    if (!tasks || tasks.length === 0) {
      return [];
    }
    return tasks.slice(0, 3); // Corrigé de 1,4 à 0,3 pour avoir les 3 premières
  });

  // 4. Second signal : Tri de toutes les tâches par priorité
  affichagePrioritaire = computed(() => {
    const tasks = this.project()?.tasks;
    if (!tasks || tasks.length === 0) {
      return [];
    }

    const priorityOrder: { [key: string]: number } = {
      Haute: 1,
      Moyenne: 2,
      Basse: 3,
      Urgent: 0,
    };

    return [...tasks].sort((a, b) => {
      const pA = priorityOrder[a.priority] !== undefined ? priorityOrder[a.priority] : 99;
      const pB = priorityOrder[b.priority] !== undefined ? priorityOrder[b.priority] : 99;

      return pA - pB; // Correction de la ligne cassée
    });
  });

  projectSelected = output<Project>();

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }

  // Accesseur / Signal calculé pour la couleur de la barre de progression
  barColor = computed(() => {
    const percentage = this.completionRate() * 100;
    if (percentage < 34) {
      return '#ef4444'; // Rouge
    } else if (percentage <= 66) {
      return '#f59e0b'; // Orange
    } else {
      return '#22c55e'; // Vert
    }
  });

  // Différenciation visuelle des statuts de projets
  getProjectStatusClass(status: string): string {
    switch (status) {
      case 'Terminé':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'En cours':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'En attente':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  }
}
