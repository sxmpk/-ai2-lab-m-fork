import { Routes } from '@angular/router';
import { Archive } from './archive/archive';
import { Tasks } from './tasks/tasks';

export const routes: Routes = [
  { path: 'tasks', component: Tasks },
  { path: 'archive', component: Archive },
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
];
