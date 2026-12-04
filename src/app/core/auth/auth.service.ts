import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, delay, map, of, tap, throwError } from 'rxjs';
import { RegistroDatos, Rol, Sesion, Usuario } from '../../shared/models/auth';
import { ToastService } from '../../shared/ui/toast.service';
import { API_BASE_URL, USE_MOCK_API } from '../api/api-config';

const KEY = 'pausa.sesion';
const MOCK_TOKEN = 'mock-token';
/** Solo para el modo demostración (GitHub Pages). No tiene relación con las cuentas reales del backend. */
export const DEMO_PASSWORD = 'demo1234';

interface AuthResponse { token: string; usuario: Usuario; }
type MockUser = Usuario & { password: string };

const DEMO_USERS: MockUser[] = [
  { id: 1, nombre: 'Administrador Pausa', email: 'admin@pausa.pe', rol: 'ADMIN', password: DEMO_PASSWORD },
  { id: 2, nombre: 'Anfitrión Demo', email: 'host@pausa.pe', rol: 'HOST', password: DEMO_PASSWORD },
  { id: 3, nombre: 'Usuario Demo', email: 'user@pausa.pe', rol: 'USER', password: DEMO_PASSWORD },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly toast = inject(ToastService);
  private readonly mock = USE_MOCK_API;
  private readonly extra: MockUser[] = [];

  private readonly state = signal<Sesion | null>(this.restore());
  readonly user = computed(() => this.state()?.usuario ?? null);
  readonly token = computed(() => this.state()?.token ?? null);
  readonly isLoggedIn = computed(() => this.state() !== null);

  constructor() {
    // Se difiere para no crear una dependencia circular con el interceptor (que inyecta este servicio).
    if (!this.mock && this.state()) {
      setTimeout(() => {
        this.http.get<Usuario>(`${this.base}/auth/me`).subscribe({
          next: (u) => this.state.update((s) => (s ? { ...s, usuario: u } : s)),
          error: () => { /* el interceptor limpia la sesión si fue un 401 */ },
        });
      });
    }
  }

  hasRole(...roles: Rol[]): boolean {
    const u = this.user();
    return !!u && roles.includes(u.rol);
  }

  login(email: string, password: string): Observable<Usuario> {
    if (this.mock) {
      const u = [...DEMO_USERS, ...this.extra].find(
        (x) => x.email === email.trim().toLowerCase() && x.password === password,
      );
      if (!u) return throwError(() => new Error('Correo o contraseña incorrectos.'));
      return of(this.mockSession(u)).pipe(delay(400));
    }
    return this.http.post<AuthResponse>(`${this.base}/auth/login`, { email, password }).pipe(
      tap((r) => this.save(r)),
      map((r) => r.usuario),
      catchError((e: unknown) => throwError(() => new Error(this.message(e)))),
    );
  }

  register(d: RegistroDatos): Observable<Usuario> {
    if (this.mock) {
      const email = d.email.trim().toLowerCase();
      if ([...DEMO_USERS, ...this.extra].some((x) => x.email === email)) {
        return throwError(() => new Error('Ese correo ya está registrado.'));
      }
      const u: MockUser = { id: 100 + this.extra.length, nombre: d.nombre.trim(), email, rol: d.rol, password: d.password };
      this.extra.push(u);
      this.toast.show('Modo demostración: la cuenta no se guarda en la base de datos.', 'info', 5000);
      return of(this.mockSession(u)).pipe(delay(400));
    }
    return this.http.post<AuthResponse>(`${this.base}/auth/register`, d).pipe(
      tap((r) => this.save(r)),
      map((r) => r.usuario),
      catchError((e: unknown) => throwError(() => new Error(this.message(e)))),
    );
  }

  logout(): void {
    if (!this.mock && this.token()) {
      this.http.post(`${this.base}/auth/logout`, null).subscribe({ error: () => undefined });
    }
    this.clear();
  }

  /** Lo llama el interceptor cuando el servidor responde 401 con una sesión abierta. */
  expireSession(): void {
    if (this.state()) {
      this.clear();
      this.toast.show('Tu sesión expiró. Vuelve a iniciar sesión.', 'info', 5000);
    }
  }

  listUsers(): Observable<Usuario[]> {
    if (this.mock) {
      return of([...DEMO_USERS, ...this.extra].map(({ password: _p, ...u }) => u));
    }
    return this.http.get<Usuario[]>(`${this.base}/admin/usuarios`);
  }

  private mockSession(u: MockUser): Usuario {
    const { password: _p, ...usuario } = u;
    this.save({ token: MOCK_TOKEN, usuario });
    return usuario;
  }

  private save(s: Sesion): void {
    this.state.set(s);
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sin almacenamiento: la sesión vive solo en memoria */ }
  }

  private clear(): void {
    this.state.set(null);
    try { localStorage.removeItem(KEY); } catch { /* ignorar */ }
  }

  private restore(): Sesion | null {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const s = JSON.parse(raw) as Sesion;
      if (!s?.token || !s.usuario?.rol || this.expired(s.token)) {
        localStorage.removeItem(KEY);
        return null;
      }
      return s;
    } catch {
      return null;
    }
  }

  private expired(token: string): boolean {
    if (token === MOCK_TOKEN) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }

  private message(e: unknown): string {
    if (!(e instanceof HttpErrorResponse) || e.status === 0) return 'No se pudo conectar con el servidor. ¿Está encendido el backend?';
    if (e.status === 401) return 'Correo o contraseña incorrectos.';
    return (e.error as { message?: string } | null)?.message ?? 'No se pudo completar la operación.';
  }
}
