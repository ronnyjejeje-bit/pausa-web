import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { USE_MOCK_API } from '../../core/api/api-config';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../shared/ui/toast.service';

@Component({
  selector: 'pausa-register',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="container page">
      <h1>Crear cuenta</h1>
      @if (mock) {
        <p class="notice">Modo demostración: la cuenta vive solo en esta sesión y no se guarda en la base de datos.</p>
      }
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <label>Nombre
          <input formControlName="nombre" maxlength="100" autocomplete="name" />
          @if (bad('nombre')) { <small class="err">Escribe tu nombre.</small> }
        </label>
        <label>Correo
          <input type="email" formControlName="email" autocomplete="username" />
          @if (bad('email')) { <small class="err">Escribe un correo válido.</small> }
        </label>
        <label>Contraseña (mínimo 8 caracteres)
          <input type="password" formControlName="password" autocomplete="new-password" />
          @if (bad('password')) { <small class="err">Debe tener entre 8 y 72 caracteres.</small> }
        </label>
        <label>Quiero usar Pausa como
          <select formControlName="rol">
            <option value="USER">Viajero (USER)</option>
            <option value="HOST">Anfitrión (HOST)</option>
          </select>
        </label>
        @if (error()) { <p class="err" role="alert">{{ error() }}</p> }
        <button type="submit" class="btn btn--primary btn--lg" [disabled]="sending()">
          {{ sending() ? 'Creando…' : 'Crear cuenta' }}
        </button>
      </form>
      <p class="alt">¿Ya tienes cuenta? <a routerLink="/ingresar">Iniciar sesión</a></p>
    </section>
  `,
  styles: `
    .page { display: grid; gap: var(--space-3); padding-block: var(--space-6) 0; max-width: 28rem; }
    h1 { font-size: var(--text-xl); }
    form { display: grid; gap: var(--space-4); }
    label { display: grid; gap: 0.25rem; font-size: var(--text-sm); font-weight: 500; }
    input, select { width: 100%; padding: 0.6rem 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);
      font: inherit; color: var(--color-ink); background: var(--color-surface); }
    .err { color: #b3261e; font-size: var(--text-xs); font-weight: 400; }
    .notice { padding: 0.6rem 0.9rem; border-radius: var(--radius-sm); background: var(--color-surface-alt); color: var(--color-ink-soft); font-size: var(--text-xs); }
    .alt { font-size: var(--text-sm); color: var(--color-ink-soft); }
    button[type='submit'] { width: fit-content; }
  `,
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly mock = USE_MOCK_API;
  protected readonly sending = signal(false);
  protected readonly error = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    rol: ['USER' as 'USER' | 'HOST'],
  });

  protected bad(name: 'nombre' | 'email' | 'password'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  protected submit(): void {
    const v = this.form.getRawValue();
    if (this.form.invalid || !v.nombre.trim()) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.sending()) return;
    this.sending.set(true);
    this.error.set('');
    this.auth.register(v).subscribe({
      next: (u) => {
        this.sending.set(false);
        this.toast.show(`Cuenta creada. Bienvenido, ${u.nombre}.`, 'success');
        void this.router.navigateByUrl('/');
      },
      error: (e: Error) => {
        this.sending.set(false);
        this.error.set(e.message);
      },
    });
  }
}
