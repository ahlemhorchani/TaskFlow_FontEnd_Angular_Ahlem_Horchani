import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
  standalone: true,
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit: number = 50, suffix: string = '...'): string {
    // Si la valeur est absente, on retourne une chaîne vide
    if (!value) {
      return '';
    }

    // Si le texte est plus court ou égal à la limite, il reste inchangé
    if (value.length <= limit) {
      return value;
    }

    // On coupe le texte à la limite, on retire les espaces de fin, et on ajoute le suffixe
    return value.substring(0, limit).trimEnd() + suffix;
  }
}
