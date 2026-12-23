import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { ArchivioService } from './core/archivio.service';

/** Al primo avvio si passa dalle domande su gusti e cucina. */
const configurato = () => inject(ArchivioService).configurato() || inject(Router).createUrlTree(['/benvenuto']);

export const routes: Routes = [
  {
    path: 'benvenuto',
    title: 'Benvenuti | FoodBern',
    loadComponent: () => import('./features/benvenuto/benvenuto').then((m) => m.BenvenutoComponent),
  },
  {
    path: '',
    canActivateChild: [configurato],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Menù | FoodBern',
        loadComponent: () => import('./features/menu/menu').then((m) => m.MenuComponent),
      },
      {
        path: 'scegli/:data/:momento',
        title: 'Scegli | FoodBern',
        loadComponent: () => import('./features/scegli/scegli').then((m) => m.ScegliComponent),
      },
      {
        path: 'ricette',
        title: 'Ricette | FoodBern',
        loadComponent: () => import('./features/ricettario/ricettario').then((m) => m.RicettarioComponent),
      },
      {
        path: 'ricette/:id',
        title: 'Ricetta | FoodBern',
        loadComponent: () => import('./features/ricetta/ricetta').then((m) => m.RicettaComponent),
      },
      {
        path: 'cucina/:id',
        title: 'In cucina | FoodBern',
        loadComponent: () => import('./features/cucina/cucina').then((m) => m.CucinaComponent),
      },
      {
        path: 'spesa',
        title: 'Spesa | FoodBern',
        loadComponent: () => import('./features/spesa/spesa').then((m) => m.SpesaComponent),
      },
      {
        path: 'preferenze',
        title: 'Preferenze | FoodBern',
        loadComponent: () => import('./features/preferenze/preferenze').then((m) => m.PreferenzeComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
