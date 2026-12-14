import { Component, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { distinctUntilChanged, switchMap, tap, catchError, of } from 'rxjs';

import { User } from '../../models/user.model';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styleUrl: './user-details.css',
  templateUrl: './user-details.html',
})
export class UserDetails {
  // Identifiant récupéré depuis l'URL
  id = input.required<string>();

  // Injection du service
  private userService = inject(UserService);

  // Utilisateur récupéré depuis JSON Server
  user = signal<User | null>(null);

  // États du chargement
  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  constructor() {
    // Observer les changements de l'identifiant
    toObservable(this.id)
      .pipe(
        distinctUntilChanged(),

        tap(() => {
          this.loading.set(true);
          this.user.set(null);
          this.errorMessage.set(null);
        }),

        // Charger l'utilisateur correspondant à l'ID
        switchMap((id) => {
          const userId = Number(id);

          if (!Number.isInteger(userId) || userId <= 0) {
            this.errorMessage.set('Identifiant utilisateur invalide.');
            return of(null);
          }

          return this.userService.getUserById(userId).pipe(
            catchError((err) => {
              this.errorMessage.set(
                err.status === 404
                  ? 'Utilisateur introuvable.'
                  : 'Erreur lors du chargement de l’utilisateur.',
              );

              return of(null);
            }),
          );
        }),

        takeUntilDestroyed(),
      )
      .subscribe((user) => {
        this.user.set(user);
        this.loading.set(false);
      });
  }
}
