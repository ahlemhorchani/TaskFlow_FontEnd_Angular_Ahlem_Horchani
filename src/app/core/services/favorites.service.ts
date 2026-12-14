import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  // Liste des identifiants des projets favoris
  private favorites = signal<(string | number)[]>([]);

  // Nombre total de favoris
  count = computed(() => this.favorites().length);

  // Ajouter ou retirer un projet des favoris
  toggle(projectId: string | number): void {
    this.favorites.update((currentFavorites) => {
      if (currentFavorites.includes(projectId)) {
        // Le projet existe déjà : on le retire
        return currentFavorites.filter((id) => id !== projectId);
      } else {
        // Le projet n'existe pas : on l'ajoute
        return [...currentFavorites, projectId];
      }
    });
  }

  // Vérifier si un projet est favori
  isFavorite(projectId: string | number): boolean {
    return this.favorites().includes(projectId);
  }
}
