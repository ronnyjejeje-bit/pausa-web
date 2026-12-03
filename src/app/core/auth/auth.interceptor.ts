import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL } from '../api/api-config';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const base = inject(API_BASE_URL);
  const token = auth.token();
  const isApi = req.url.startsWith(base);
  const isAuthCall = req.url.includes('/auth/login') || req.url.includes('/auth/register');

  const request = token && isApi && !isAuthCall
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(request).pipe(
    catchError((e: unknown) => {
      if (e instanceof HttpErrorResponse && e.status === 401 && isApi && token && !isAuthCall) {
        auth.expireSession();
      }
      return throwError(() => e);
    }),
  );
};
