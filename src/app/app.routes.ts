import { Routes } from '@angular/router';
import { ActionsPage } from './pages/actions.page';
import { StatsPage } from './pages/stats.page';
import { TodayPage } from './pages/today.page';
import { ValueEntryPage } from './pages/value-entry.page';

export const routes: Routes = [
  { path: '', component: TodayPage },
  { path: 'value/:id', component: ValueEntryPage },
  { path: 'stats', component: StatsPage },
  { path: 'actions', component: ActionsPage },
  { path: 'actions/:id', component: ActionsPage },
  { path: '**', redirectTo: '' },
];
