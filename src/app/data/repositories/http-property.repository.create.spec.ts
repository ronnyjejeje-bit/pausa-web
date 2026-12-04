import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NewListing } from '../../shared/models/new-listing';
import { Property } from '../../shared/models/property.model';
import { ToastService } from '../../shared/ui/toast.service';
import { HttpPropertyRepository } from './http-property.repository';

const URL = 'http://localhost:8080/api/v1/alojamientos';

const draft: NewListing = {
  title: 'Casa', city: 'Lima', pricePerNight: 200, maxGuests: 4, type: null, region: '',
  bedrooms: null, beds: null, bathrooms: null, cleaningFee: null, description: '', address: '', imageUrl: '',
};

describe('HttpPropertyRepository.create', () => {
  let repo: HttpPropertyRepository;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HttpPropertyRepository, provideHttpClient(), provideHttpClientTesting()],
    });
    repo = TestBed.inject(HttpPropertyRepository);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

   it('envia un POST y devuelve la propiedad creada', () => {
    const results: (Property | null)[] = [];
    repo.create(draft).subscribe((r) => results.push(r));
    const req = http.expectOne(URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ titulo: 'Casa', ciudad: 'Lima', precioPorNoche: 200, capacidadMaxima: 4 });
    req.flush({ id: 9, titulo: 'Casa', descripcion: null, ciudad: 'Lima', direccion: null, precioPorNoche: 200,
      capacidadMaxima: 4, imagenUrl: null, activo: true });
    expect(results.length).toBe(1);
    expect(results[0]?.id).toBe('9');
    expect(TestBed.inject(ToastService).toasts().length).toBe(0);
  });

  it('con un 400 muestra el mensaje del servidor y devuelve null', () => {
    let result: Property | null | 'pendiente' = 'pendiente';
    repo.create(draft).subscribe((r) => (result = r));
    http.expectOne(URL).flush(
      { status: 400, error: 'Bad Request', message: 'tipo: El tipo debe ser: apartment, house, cabin, villa o boutique' },
      { status: 400, statusText: 'Bad Request' },
    );
    expect(result).toBeNull();
    const toasts = TestBed.inject(ToastService).toasts();
    expect(toasts.length).toBe(1);
    expect(toasts[0].message).toContain('tipo');
  });

  it('sin conexion devuelve null y muestra el aviso generico', () => {
    let result: Property | null | 'pendiente' = 'pendiente';
    repo.create(draft).subscribe((r) => (result = r));
    http.expectOne(URL).error(new ProgressEvent('error'));
    expect(result).toBeNull();
    expect(TestBed.inject(ToastService).toasts().length).toBe(1);
  });
});