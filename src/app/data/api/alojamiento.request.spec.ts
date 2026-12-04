import { describe, expect, it } from 'vitest';
import { NewListing } from '../../shared/models/new-listing';
import { draftToProperty, toRequest } from './alojamiento.mapper';

const base: NewListing = {
  title: '  Casa  ', city: 'Lima', pricePerNight: 200, maxGuests: 4, type: null, region: '',
  bedrooms: null, beds: null, bathrooms: null, cleaningFee: null, description: '', address: '', imageUrl: '',
};

describe('toRequest', () => {
  it('omite los campos vacios y recorta el texto', () => {
    const r = toRequest(base);
    expect(r).toEqual({ titulo: 'Casa', ciudad: 'Lima', precioPorNoche: 200, capacidadMaxima: 4 });
    expect(Object.values(r).includes('')).toBe(false);
  });

  it('incluye los campos opcionales cuando existen, incluso el cero', () => {
    const r = toRequest({ ...base, type: 'house', region: 'Piura', bedrooms: 0, beds: 3, bathrooms: 1, cleaningFee: 30 });
    expect(r.tipo).toBe('house');
    expect(r.region).toBe('Piura');
    expect(r.dormitorios).toBe(0);
    expect(r.camas).toBe(3);
    expect(r.banos).toBe(1);
    expect(r.tarifaLimpieza).toBe(30);
  });
});

describe('draftToProperty', () => {
  it('crea una propiedad con el id indicado', () => {
    const p = draftToProperty({ ...base, type: 'cabin', bedrooms: 2 }, 'demo-1');
    expect(p.id).toBe('demo-1');
    expect(p.title).toBe('Casa');
    expect(p.type).toBe('cabin');
    expect(p.bedrooms).toBe(2);
  });
});