import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PropertyRepository } from '../../data/repositories/property.repository';
import { OfferPage } from './offer.page';

describe('OfferPage', () => {
  const create = vi.fn(() => of(null));

  beforeEach(async () => {
    create.mockClear();
    await TestBed.configureTestingModule({
      imports: [OfferPage],
      providers: [provideRouter([]), { provide: PropertyRepository, useValue: { create } }],
    }).compileComponents();
  });

  const setup = () => {
    const fixture = TestBed.createComponent(OfferPage);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const set = (name: string, value: string) => {
      const el = host.querySelector(`[formControlName="${name}"]`) as HTMLInputElement;
      el.value = value;
      el.dispatchEvent(new Event('input'));
    };
    const submit = () => {
      host.querySelector('form')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
    };
    return { host, set, submit };
  };

  it('no envia nada si faltan los campos obligatorios y muestra los errores', () => {
    const { host, submit } = setup();
    submit();
    expect(create).not.toHaveBeenCalled();
    expect(host.querySelectorAll('.err').length).toBeGreaterThanOrEqual(4);
  });

  it('con los obligatorios llama a create con los datos del formulario', () => {
    const { set, submit } = setup();
    set('title', 'Casa de prueba');
    set('city', 'Lima');
    set('pricePerNight', '220');
    set('maxGuests', '4');
    set('bathrooms', '1');
    submit();
    expect(create).toHaveBeenCalledTimes(1);
    const arg = (create.mock.calls[0] as unknown[])[0] as Record<string, unknown>;
    expect(arg['title']).toBe('Casa de prueba');
    expect(arg['pricePerNight']).toBe(220);
    expect(arg['maxGuests']).toBe(4);
    expect(arg['type']).toBeNull();
  });
});