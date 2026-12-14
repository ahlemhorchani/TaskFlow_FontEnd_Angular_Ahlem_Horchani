import { Component, effect, input, output, signal, computed } from '@angular/core';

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
  // ==============================
  // 1. INPUTS : données du parent
  // ==============================

  projectToEdit = input<Project | null>(null);

  isSubmitting = input<boolean>(false);

  statusMessage = input<string | null>(null);

  errorMessage = input<string | null>(null);

  // ==============================
  // 2. OUTPUTS : événements vers parent
  // ==============================

  projectSubmitted = output<Project>();

  cancelled = output<void>();

  // ==============================
  // 3. PROPRIÉTÉS DU COMPOSANT
  // ==============================

  readonly statuses: ProjectStatus[] = ['En attente', 'En cours', 'Terminé'];

  project: Project = this.createEmptyProject();

  localSubmitting = signal<boolean>(false);

  // ==============================
  // 4. COMPUTED : mode et chargement
  // ==============================

  isEditMode = computed(() => this.projectToEdit() !== null);

  saving = computed(() => this.isSubmitting() || this.localSubmitting());

  // ==============================
  // 5. CONSTRUCTOR : synchronisation
  // ==============================

  constructor() {
    // Charger le projet reçu du parent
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

    // Réinitialiser le chargement local
    // lorsque le parent termine l'opération
    effect(() => {
      if (!this.isSubmitting()) {
        this.localSubmitting.set(false);
      }
    });
  }

  // ==============================
  // 6. CRÉATION D'UN PROJET VIDE
  // ==============================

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

  // ==============================
  // 7. ANNULER LE FORMULAIRE
  // ==============================

  onCancel(form: NgForm): void {
    const resetState = this.createEmptyProject();

    form.resetForm(resetState);

    this.project = resetState;

    this.localSubmitting.set(false);

    this.cancelled.emit();
  }

  // ==============================
  // 8. SOUMETTRE LE FORMULAIRE
  // ==============================

  onSubmit(form: NgForm): void {
    // Vérifier la validité et le chargement
    if (form.invalid || this.saving()) {
      form.control.markAllAsTouched();

      return;
    }

    // Activer le chargement local
    this.localSubmitting.set(true);

    // Récupérer le projet existant en mode modification
    const existing = this.projectToEdit();

    // Construire le projet à envoyer au parent
    const result: Project = {
      ...this.project,

      id: existing ? existing.id : this.project.id || Date.now(),

      tasks: existing ? [...(existing.tasks ?? [])] : [...(this.project.tasks ?? [])],

      budget: Number(this.project.budget),
    };

    // Envoyer le projet au parent
    this.projectSubmitted.emit(result);

    // Réinitialiser le formulaire
    const resetState = this.createEmptyProject();

    form.resetForm(resetState);

    this.project = resetState;
  }
}
