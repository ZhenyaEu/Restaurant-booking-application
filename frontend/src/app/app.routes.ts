import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin-guard';
import { waiterGuard } from './core/guards/waiter-guard';
import { notWaiterGuard } from './core/guards/not-waiter-guard';
import { customerGuard } from './core/guards/customer-guard';


export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then(m => m.Home)
  },
  {
    path: 'restaurants',
    canActivate: [notWaiterGuard],
    loadComponent: () => import('./pages/restaurants/restaurants').then(m => m.RestaurantsComponent)
  },
  {
    path: 'restaurants/:id',
    canActivate: [notWaiterGuard],
    loadComponent: () => import('./pages/restaurant-detail/restaurant-detail').then(m => m.RestaurantDetailComponent)
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about').then(m => m.About)
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/admin').then(m => m.AdminComponent)
  },
  {
    path: 'orders',
    canActivate: [waiterGuard],
    loadComponent: () => import('./pages/orders/orders').then(m => m.OrdersComponent)
  },
  {
    path: 'reservations',
    canActivate: [waiterGuard],
    loadComponent: () => import('./pages/reservations/reservations').then(m => m.ReservationsComponent)
  },
  {
    path: 'profile',
    canActivate: [customerGuard],
    loadComponent: () => import('./pages/profile/profile').then(m => m.ProfileComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
