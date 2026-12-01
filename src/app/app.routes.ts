import { Routes } from '@angular/router';
import { conSesionGuard } from './guards/con-sesion-guard';
import { sinSesionGuard } from './guards/sin-sesion-guard';
import { soloAdminGuard } from './guards/solo-admin-guard';
import { salirFormGuard } from './guards/salir-form-guard';
import { rolGuard } from './guards/rol-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'cartelera', pathMatch: 'full' },
  {
    path: 'cartelera',
    loadComponent: () => import('./pages/cartelera/cartelera').then(m => m.Cartelera),
  },
  {  
    path: 'login',
    canActivate: [sinSesionGuard],
    loadComponent: () => import('./pages/login/login').then(m => m.Login),
  },
  {
    path: 'registro',
    canActivate: [sinSesionGuard],
    canDeactivate: [salirFormGuard],
    loadComponent: () => import('./pages/registro/registro').then(m => m.Registro),
  },
      {
    path: 'pelicula/:id', 
    loadComponent: () => import('./peliculas/detalle-pelicula/detalle-pelicula').then(m => m.DetallePelicula),
  },
  {
    path: 'compra/:funcionId',
    loadComponent: () => import('./pages/compra/compra').then(m => m.Compra),
  },
  {
    path: 'entrada/:codigo',
    loadComponent: () => import('./pages/entrada/entrada').then(m => m.Entrada),
  },
  {
    path: 'perfil',
    canActivate: [conSesionGuard],
    loadComponent: () => import('./pages/perfil/perfil').then(m => m.Perfil),
  },
  // {
  //   path: 'admin',
  //   canActivate: [conSesionGuard, rolGuard],
  //   data: { roles: ['admin'] },
  //   loadComponent: () => import('./admin/panel/panel').then(m => m.Panel),
  // },


  {
    path: 'admin',
    canActivate: [conSesionGuard],
    canActivateChild: [rolGuard],
    loadComponent: () => import('./admin/panel/panel').then(m => m.Panel),
    children: [
      { path: '', redirectTo: 'peliculas', pathMatch: 'full' },
      {
        path: 'peliculas',
        data: { roles: ['admin'] },
        loadComponent: () => import('./admin/lista-peliculas/lista-peliculas').then(m => m.ListaPeliculas),
      },
      {
        path: 'peliculas/nueva',
        data: { roles: ['admin'] },
        loadComponent: () => import('./admin/form-pelicula/form-pelicula').then(m => m.FormPelicula),
      },

            {
        path: 'funciones',
        data: { roles: ['admin'] },
        loadComponent: () => import('./admin/lista-funciones/lista-funciones').then(m => m.ListaFunciones),
      },
      {
        path: 'funciones/nueva',
        data: { roles: ['admin'] },
        loadComponent: () => import('./admin/form-funcion/form-funcion').then(m => m.FormFuncion),
      },
            {
        path: 'precios',
        data: { roles: ['admin'] },
        loadComponent: () => import('./admin/lista-precios/lista-precios').then(m => m.ListaPrecios),
      },
      {
        path: 'cupones',
        data: { roles: ['admin'] },
        loadComponent: () => import('./admin/lista-cupones/lista-cupones').then(m => m.ListaCupones),
      },
      {
        path: 'cupones/nuevo',
        data: { roles: ['admin'] },
        loadComponent: () => import('./admin/form-cupon/form-cupon').then(m => m.FormCupon),
      },
      {
        path: 'peliculas/:id',
        data: { roles: ['admin'] },
        loadComponent: () => import('./admin/form-pelicula/form-pelicula').then(m => m.FormPelicula),
      },
    ],
  },


  {
    path: '**',
    loadComponent: () => import('./pages/no-encontrada/no-encontrada').then(m => m.NoEncontrada),
  },

];