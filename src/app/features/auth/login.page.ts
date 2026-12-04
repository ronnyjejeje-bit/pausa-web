import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { USE_MOCK_API } from '../../core/api/api-config';
import { AuthService, DEMO_PASSWORD } from '../../core/auth/auth.service';
import { ToastService } from '../../shared/ui/toast.service';

@Component({
  selector: 'pausa-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="container page">
      <h1>Iniciar sesión</h1>
      @if (mock) {
        <p class="notice">
          Modo demostración. Cuentas: admin@pausa.pe, host@pausa.pe o user@pausa.pe, con la contraseña {{ demoPassword }}.
          <span class="quick">
            <button type="button" class="chip" (click)="fill('admin@pausa.pe')">Admin</button>
            <button type="button" class="chip" (click)="fill('host@pausa.pe')">Host</button>
            <button type="button" class="chip" (click)="fill('user@pausa.pe')">User</button>
          </span>
        </p>
      }
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <label>Correo
          <input type="email" formControlName="email" autocomplete="username" />
          @if (bad('email')) { <small class="err">Escribe un correo válido.</small> }
        </label>
        <label>Contraseña
          <input type="password" formControlName="password" autocomplete="current-password" />
          @if (bad('password')) { <small class="err">Escribe tu contraseña.</small> }
        </label>
        @if (error()) { <p class="err" role="alert">{{ error() }}</p> }
        <button type="submit" class="btn btn--primary btn--lg" [disabled]="sending()">
          {{ sending() ? 'Ingresando…' : 'Ingresar' }}
        </button>
      </form>
      <p class="alt">¿No tienes cuenta? <a routerLink="/registro">Crear cuenta</a></p>
    </section>
  `,
  styles: `
    .page { display: grid; gap: var(--space-3); padding-block: var(--space-6) 0; max-width: 28rem; }
    h1 { font-size: var(--text-xl); }
    form { display: grid; gap: var(--space-4); }
    label { display: grid; gap: 0.25rem; font-size: var(--text-sm); font-weight: 500; }
    input { width: 100%; padding: 0.6rem 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);
      font: inherit; color: var(--color-ink); background: var(--color-surface); }
    .err { color: #b3261e; font-size: var(--text-xs); font-weight: 400; }
    .notice { padding: 0.6rem 0.9rem; border-radius: var(--radius-sm); background: var(--color-surface-alt); color: var(--color-ink-soft); font-size: var(--text-xs); }
    .quick { display: flex; gap: var(--space-2); margin-top: var(--space-2); }
    .chip { padding: 0.25rem 0.7rem; border: 1px solid var(--color-border); border-radius: var(--radius-pill); background: var(--color-surface); font: inherit; }
    .alt { font-size: var(--text-sm); color: var(--color-ink-soft); }
    button[type='submit'] { width: fit-content; }
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  protected readonly mock = USE_MOCK_API;
  protected readonly demoPassword = DEMO_PASSWORD;
  protected readonly sending = signal(false);
  protected readonly error = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected bad(name: 'email' | 'password'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  protected fill(email: string): void {
    this.form.setValue({ email, password: DEMO_PASSWORD });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.sending()) return;
    this.sending.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (u) => {
        this.sending.set(false);
        this.toast.show(`Bienvenido, ${u.nombre}.`, 'success');
        const v = this.route.snapshot.queryParamMap.get('volver');
        void this.router.navigateByUrl(v && v.startsWith('/') && !v.startsWith('//') ? v : '/');
      },
      error: (e: Error) => {
        this.sending.set(false);
        this.error.set(e.message);
      },
    });
  }
}
