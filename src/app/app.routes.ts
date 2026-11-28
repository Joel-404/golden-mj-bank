import { Routes } from '@angular/router';

import { LoginMovil } from './app-movil/login-movil/login-movil';
import { Login } from './auth/login/login';
import { DashboardCajero } from './cajero/dashboard-cajero/dashboard-cajero';
import { DashboardMovil } from './app-movil/dashboard-movil/dashboard-movil';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'login-movil', component: LoginMovil },
  { path: 'cajero', component: DashboardCajero },
  { path: 'movil', component: DashboardMovil }
];
