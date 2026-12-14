import { Routes } from '@angular/router';

// Projets
import { ProjectListComponent } from './features/projects/components/project-list/project-list';
import { ProjectCreateComponent } from './features/projects/components/project-create/project-create';
import { ProjectDetails } from './features/projects/components/project-details/project-details';
import { ProjectEdit } from './features/projects/components/project-edit/project-edit';
import { TaskCreate } from './features/projects/components/task-create/task-create';
import { TaskEdit } from './features/projects/components/task-edit/task-edit';

// Utilisateurs
import { UserListComponent } from './features/users/components/user-list/user-list';
import { UserDetails } from './features/users/components/user-details/user-details';

// Favoris et page 404
import { FavoritesPage } from './features/favorites/components/favorites-page/favorites-page';
import { NotFound } from './shared/components/not-found/not-found';

export const routes: Routes = [
  // Redirection vers les projets
  {
    path: '',
    redirectTo: 'projects',
    pathMatch: 'full',
  },

  // Création d'un projet
  {
    path: 'projects/new',
    component: ProjectCreateComponent,
  },

  // Modification d'un projet
  {
    path: 'projects/:id/edit',
    component: ProjectEdit,
  },

  // Détails du projet avec routes enfants
  {
    path: 'projects/:id',
    component: ProjectDetails,

    children: [
      // Création d'une tâche
      {
        path: 'tasks/new',
        component: TaskCreate,
      },

      // Modification d'une tâche
      {
        path: 'tasks/:taskId/edit',
        component: TaskEdit,
      },
    ],
  },

  // Liste des projets
  {
    path: 'projects',
    component: ProjectListComponent,
  },

  // Profil utilisateur
  {
    path: 'users/:id',
    component: UserDetails,
  },

  // Liste des utilisateurs
  {
    path: 'users',
    component: UserListComponent,
  },

  // Favoris
  {
    path: 'favorites',
    component: FavoritesPage,
  },

  // Page 404
  {
    path: '**',
    component: NotFound,
  },
];
