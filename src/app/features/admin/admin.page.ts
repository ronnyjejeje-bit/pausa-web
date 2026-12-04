import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { Usuario } from '../../shared/models/auth';
import { ToastService } from '../../shared/ui/toast.service';

@Component({
  selector: 'pausa-admin',
  template: `
    <section class="container page">
      <h1>Panel de administración</h1>
      <p class="lead">Cuentas registradas. Solo visible para ADMIN.</p>
      <table>
        <thead><tr><th>ID</th><th>Nombre</th><th>Correo</th><th>Rol</th></tr></thead>
        <tbody>
          @for (u of users(); track u.id) {
            <tr><td>{{ u.id }}</td><td>{{ u.nombre }}</td><td>{{ u.email }}</td><td><strong>{{ u.rol }}</strong></td></tr>
          }
        </tbody>
      </table>
    </section>
  `,
  styles: `
    .page { display: grid; gap: var(--space-3); padding-block: var(--space-5) 0; }
    h1 { font-size: var(--text-xl); }
    .lead { color: var(--color-ink-soft); }
    table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); }
    th, td { text-align: left; padding: 0.6rem 0.75rem; border-bottom: 1px solid var(--color-border); }
    th { color: var(--color-ink-soft); font-weight: 600; }
  `,
})
export class AdminPage {
  protected readonly users = signal<Usuario[]>([]);

  constructor() {
    const toast = inject(ToastService);
    inject(AuthService).listUsers().subscribe({
      next: (l) => this.users.set(l),
      error: () => toast.show('No se pudo cargar la lista de usuarios.', 'error'),
    });
  }
}
