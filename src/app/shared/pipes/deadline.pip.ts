import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'deadline',
  standalone: true,
})
export class DeadlinePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) {
      return "Pas d'échéance";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(value);
    dueDate.setHours(0, 0, 0, 0);

    // Calcul de la différence en jours
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Aujourd'hui";
    } else if (diffDays === 1) {
      return 'Demain';
    } else if (diffDays > 1) {
      return `Dans ${diffDays} jours`;
    } else {
      // Date passée (en retard)
      const overdueDays = Math.abs(diffDays);
      if (overdueDays === 1) {
        return 'En retard de 1 jour';
      } else {
        return `En retard de ${overdueDays} jours`;
      }
    }
  }
}
