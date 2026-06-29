import { Routes } from '@angular/router';
import { StorefrontComponent } from './storefront';
import { LibraryComponent } from './library';
import { AdminComponent } from './admin';

export const routes: Routes = [
  { path: 'store', component: StorefrontComponent },
  { path: 'library', component: LibraryComponent },
  { path: 'admin', component: AdminComponent },
  { path: '', redirectTo: '/store', pathMatch: 'full' },
  { path: '**', redirectTo: '/store' }
];

