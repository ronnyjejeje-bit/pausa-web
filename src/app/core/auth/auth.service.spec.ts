import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';

const BASE = 'http://localhost:8080/api/v1';
const respuesta = { token: 't', usuario: { id: 2, nombre: 'Host', email: 'host@pausa.pe', rol: 'HOST' } };

describe('AuthService (API real)', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('login guarda la sesion y expone el rol', () => {
    let nombre = '';
    auth.login('host@pausa.pe', 'x').subscribe((u) => (nombre = u.nombre));
    const req = http.expectOne(`${BASE}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush(respuesta);
    expect(nombre).toBe('Host');
    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.hasRole('HOST')).toBe(true);
    expect(auth.hasRole('ADMIN')).toBe(false);
  });

  it('login con 401 devuelve un mensaje y no abre sesion', () => {
    let msg = '';
    auth.login('a@b.pe', 'mal').subscribe({ error: (e: Error) => (msg = e.message) });
    http.expectOne(`${BASE}/auth/login`).flush({ message: 'x' }, { status: 401, statusText: 'Unauthorized' });
    expect(msg).toContain('incorrectos');
    expect(auth.isLoggedIn()).toBe(false);
  });

  it('logout limpia la sesion', () => {
    auth.login('host@pausa.pe', 'x').subscribe();
    http.expectOne(`${BASE}/auth/login`).flush(respuesta);
    auth.logout();
    http.expectOne(`${BASE}/auth/logout`).flush(null, { status: 204, statusText: 'No Content' });
    expect(auth.isLoggedIn()).toBe(false);
    expect(auth.user()).toBeNull();
  });
});
