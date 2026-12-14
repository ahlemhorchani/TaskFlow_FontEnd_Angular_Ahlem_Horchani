import { Component } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * 1. Validateur : Vérifie que le texte ne contient pas uniquement des espaces.
 */
export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    // Si le champ est vide, on laisse Validators.required gérer l'erreur
    if (!value) {
      return null;
    }

    const isOnlyWhitespace = typeof value === 'string' && value.trim().length === 0;
    return isOnlyWhitespace ? { whitespace: true } : null;
  };
}

/**
 * 2. Validateur : Vérifie que la date d'échéance est >= à la date actuelle (aujourd'hui).
 */
export function futureOrTodayDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    // Si aucune date n'est saisie, pas d'erreur ici
    if (!value) {
      return null;
    }

    // Normaliser les deux dates à minuit (00:00:00) pour comparer uniquement les jours
    const selectedDate = new Date(value);
    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate < today ? { pastDate: true } : null;
  };
}

/**
 * 3. Validateur de groupe (Cross-field) :
 * Si le statut est "Terminé", la date d'échéance doit obligatoirement être renseignée.
 */
export function completedTaskRequiresDueDateValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const status = group.get('status')?.value;
    const dueDate = group.get('dueDate')?.value;

    // Vérifier si le statut correspond à "Terminé" (adaptez la valeur selon votre select/enum)
    const isCompleted = status === 'Terminé' || status === 'DONE' || status === 'completed';

    if (isCompleted && !dueDate) {
      return { completedWithoutDueDate: true };
    }

    return null;
  };
}

@Component({
  imports: [],
  selector: 'app-task-validation',
  styleUrl: './task-validation.css',
  templateUrl: './task-validation.html',
})
export class TaskValidation {}
