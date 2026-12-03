import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PropertyRepository } from '../../data/repositories/property.repository';
import { PROPERTY_TYPES, PROPERTY_TYPE_LABELS, PropertyType } from '../../shared/models/property.model';
import { ToastService } from '../../shared/ui/toast.service';

@Component({
  selector: 'pausa-offer',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="container page">
      <a class="back" routerLink="/">← Volver al inicio</a>
      <h1>Ofrece tu espacio</h1>
      <p class="lead">Cuéntanos lo básico de tu alojamiento. Los campos con * son obligatorios.</p>
      <p class="notice">Por ahora no hace falta iniciar sesión: las cuentas llegan en la versión 0.2.</p>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="grid">
          <label class="wide">Título *
            <input formControlName="title" maxlength="150" autocomplete="off" />
            @if (bad('title')) { <small class="err">Escribe un título (máximo 150 caracteres).</small> }
          </label>
          <label>Ciudad *
            <input formControlName="city" maxlength="100" autocomplete="off" />
            @if (bad('city')) { <small class="err">Indica la ciudad.</small> }
          </label>
          <label>Región
            <input formControlName="region" maxlength="100" autocomplete="off" />
          </label>
          <label>Precio por noche (S/) *
            <input type="number" formControlName="pricePerNight" min="1" step="1" />
            @if (bad('pricePerNight')) { <small class="err">Ingresa un precio mayor que 0.</small> }
          </label>
          <label>Huéspedes *
            <input type="number" formControlName="maxGuests" min="1" step="1" />
            @if (bad('maxGuests')) { <small class="err">Debe admitir al menos 1 huésped.</small> }
          </label>
          <label>Tipo
            <select formControlName="type">
              <option value="">Sin especificar</option>
              @for (t of types; track t) { <option [value]="t">{{ labels[t] }}</option> }
            </select>
          </label>
          <label>Dormitorios
            <input type="number" formControlName="bedrooms" min="0" step="1" />
            @if (bad('bedrooms')) { <small class="err">No puede ser negativo.</small> }
          </label>
          <label>Camas
            <input type="number" formControlName="beds" min="0" step="1" />
            @if (bad('beds')) { <small class="err">No puede ser negativo.</small> }
          </label>
          <label>Baños *
  <input type="number" formControlName="bathrooms" min="1" step="1" />
  @if (bad('bathrooms')) {
    <small class="err">Indica al menos un baño.</small>
  }
</label>
          <label>Tarifa de limpieza (S/)
            <input type="number" formControlName="cleaningFee" min="0" step="1" />
            @if (bad('cleaningFee')) { <small class="err">No puede ser negativa.</small> }
          </label>
          <label class="wide">Dirección
            <input formControlName="address" autocomplete="off" />
          </label>
          <label class="wide">URL de la imagen
            <input formControlName="imageUrl" placeholder="https://..." autocomplete="off" />
            @if (bad('imageUrl')) { <small class="err">Debe empezar por http:// o https://</small> }
          </label>
          <label class="wide">Descripción
            <textarea formControlName="description" rows="4"></textarea>
          </label>
        </div>
        <button type="submit" class="btn btn--primary btn--lg" [disabled]="sending()">
          {{ sending() ? 'Publicando…' : 'Publicar alojamiento' }}
        </button>
      </form>
    </section>
  `,
  styles: `
    .page { display: grid; gap: var(--space-3); padding-block: var(--space-5) 0; max-width: 46rem; }
    .back { width: fit-content; color: var(--color-ink-soft); font-size: var(--text-sm); text-decoration: none; }
    h1 { font-size: var(--text-xl); }
    .lead { color: var(--color-ink-soft); }
    .notice { padding: 0.6rem 0.9rem; border-radius: var(--radius-sm); background: var(--color-surface-alt); color: var(--color-ink-soft); font-size: var(--text-xs); }
    form { display: grid; gap: var(--space-4); }
    .grid { display: grid; gap: var(--space-3); grid-template-columns: 1fr 1fr; }
    .wide { grid-column: 1 / -1; }
    label { display: grid; gap: 0.25rem; align-content: start; font-size: var(--text-sm); font-weight: 500; }
    input, select, textarea { width: 100%; padding: 0.6rem 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);
      font: inherit; color: var(--color-ink); background: var(--color-surface); }
    .err { color: #b3261e; font-size: var(--text-xs); font-weight: 400; }
    button { width: fit-content; }
  `,
})
export class OfferPage {
  private readonly repo = inject(PropertyRepository);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly types = PROPERTY_TYPES;
  protected readonly labels = PROPERTY_TYPE_LABELS;
  protected readonly sending = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    city: ['', [Validators.required, Validators.maxLength(100)]],
    pricePerNight: [null as number | null, [Validators.required, Validators.min(0.01)]],
    maxGuests: [null as number | null, [Validators.required, Validators.min(1)]],
    type: ['' as PropertyType | ''],
    region: ['', Validators.maxLength(100)],
    bedrooms: [null as number | null, Validators.min(0)],
    beds: [null as number | null, Validators.min(0)],
    bathrooms: [null as number | null, [Validators.required, Validators.min(1)]],
    cleaningFee: [null as number | null, Validators.min(0)],
    description: [''],
    address: [''],
    imageUrl: ['', Validators.pattern(/^(https?:\/\/\S+)?$/)],
  });

  protected bad(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  protected submit(): void {
    const v = this.form.getRawValue();
    if (this.form.invalid || !v.title.trim() || !v.city.trim()) {
      this.form.markAllAsTouched();
      this.toast.show('Revisa los campos marcados.', 'error');
      return;
    }
    if (this.sending()) return;
    this.sending.set(true);
    this.repo
      .create({
        title: v.title,
        city: v.city,
        pricePerNight: v.pricePerNight as number,
        maxGuests: v.maxGuests as number,
        type: v.type || null,
        region: v.region,
        bedrooms: v.bedrooms,
        beds: v.beds,
        bathrooms: v.bathrooms,
        cleaningFee: v.cleaningFee,
        description: v.description,
        address: v.address,
        imageUrl: v.imageUrl,
      })
      .subscribe((p) => {
        this.sending.set(false);
        if (p) {
          this.toast.show('Alojamiento publicado correctamente.', 'success');
          void this.router.navigate(['/alojamiento', p.id]);
        }
      });
  }
}