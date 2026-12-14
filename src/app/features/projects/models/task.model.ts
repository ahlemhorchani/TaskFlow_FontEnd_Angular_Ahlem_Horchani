// Types personnalisés pour les valeurs spécifiques
export type TaskPriority = 'Haute' | 'Moyenne' | 'Basse';
export type TaskStatus = 'En attente' | 'En cours' | 'Terminé';

// Interface représentant une tâche
export interface Task {
  id: string | number;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  assigneeId?: string | number | null;
}
