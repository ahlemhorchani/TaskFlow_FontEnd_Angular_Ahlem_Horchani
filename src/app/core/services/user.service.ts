import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, finalize, throwError } from 'rxjs';
import { User } from '../../features/users/models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private serviceId: string;
  private httpClient = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/users';

  // 1. Déclaration des Signals pour le chargement et les erreurs
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  constructor() {
    this.serviceId = Math.random().toString(36).substring(2, 9);
    console.log(`[UserService] Instance créée avec l'ID : ${this.serviceId}`);
  }

  getUsers(): Observable<User[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.httpClient.get<User[]>(this.apiUrl).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.error.set('Erreur lors du chargement des utilisateurs.');
        this.loading.set(false);
        return throwError(() => err);
      }),
    );
  }

  getUserById(id: number): Observable<User> {
    this.loading.set(true);
    this.error.set(null);

    return this.httpClient.get<User>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.error.set(`Erreur lors de la récupération de l'utilisateur ${id}.`);
        this.loading.set(false);
        return throwError(() => err);
      }),
    );
  }
}
