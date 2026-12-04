import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '../../shared/models/auth';
import { ToastService } from '../../shared/ui/toast.service';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn() ? true : router.createUrlTree(['/ingresar'], { queryParams: { volver: state.url } });
};

export const roleGuard = (...roles: Rol[]): CanActivateFn => (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/ingresar'], { queryParams: { volver: state.url } });
  }
  if (auth.hasRole(...roles)) return true;
  inject(ToastService).show('No tienes permiso para entrar a esa sección.', 'error');
  return router.createUrlTree(['/']);
};
