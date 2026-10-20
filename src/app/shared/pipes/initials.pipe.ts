import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'initials',
  standalone: true,
})
export class InitialsPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    // Si la valeur est absente, on retourne "?"
    if (!value || value.trim() === '') {
      return '?';
    }

    // On découpe le nom par les espaces et on garde les deux premiers mots
    const words = value.trim().split(/\s+/).slice(0, 2);

    // On extrait la première lettre de chaque mot en majuscule
    const initials = words.map((word) => word.charAt(0).toUpperCase()).join('');

    return initials || '?';
  }
}
