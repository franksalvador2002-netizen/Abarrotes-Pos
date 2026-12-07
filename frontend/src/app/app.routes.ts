
import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { Dashboard } from './features/dashboard/dashboard';
import { Ventas } from './features/ventas/ventas';
import { Productos } from './features/productos/productos';
import { Categorias } from './features/categorias/categorias';
import { Inventario } from './features/inventario/inventario';
import { Clientes } from './features/clientes/clientes';
import { Reportes } from './features/reportes/reportes';
import { Login } from './features/login/login';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Login sin protección
  { path: 'login', component: Login },

  // Rutas protegidas
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'ventas', component: Ventas },
      { path: 'productos', component: Productos },
      { path: 'categorias', component: Categorias },
      { path: 'inventario', component: Inventario },
      { path: 'clientes', component: Clientes },
      { path: 'reportes', component: Reportes },
    ],
  },

  // Cualquier otra ruta → login
  { path: '**', redirectTo: 'login' },
];
