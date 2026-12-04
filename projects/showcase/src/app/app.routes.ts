import { Routes } from '@angular/router';
import { showcasePages } from './showcase-pages';

export const routes: Routes = [
  {
    path: 'getting-started',
    title: 'Getting Started | ngx-daisy',
    loadComponent: () =>
      import('./getting-started/getting-started').then((page) => page.GettingStarted),
  },
  {
    path: 'themes',
    title: 'Theme Builder | ngx-daisy',
    loadComponent: () => import('./theme-builder/theme-builder').then((page) => page.ThemeBuilder),
  },
  { path: '', pathMatch: 'full', redirectTo: 'buttons' },
  { path: 'steppers', pathMatch: 'full', redirectTo: '/steps#stepper-playground' },
  ...showcasePages.map((page) => ({
    path: page.path,
    title: page.title,
    loadComponent: page.loadComponent,
  })),
  { path: '**', redirectTo: 'buttons' },
];
