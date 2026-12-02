import { PROPERTY_TYPES, Property, PropertyType } from '../../shared/models/property.model';

/** AlojamientoResponseDto del backend. */
export interface AlojamientoDto {
  id: number;
  titulo: string;
  descripcion: string | null;
  ciudad: string;
  direccion: string | null;
  precioPorNoche: number | string;
  capacidadMaxima: number;
  imagenUrl: string | null;
  activo: boolean | null;
  tipo?: string | null;
  region?: string | null;
  dormitorios?: number | null;
  camas?: number | null;
  banos?: number | null;
  tarifaLimpieza?: number | string | null;
}

const toType = (t: string | null | undefined): PropertyType | null =>
  t && (PROPERTY_TYPES as string[]).includes(t) ? (t as PropertyType) : null;

/**
 * Convención: 0, '' y [] significan "el backend no proporciona este dato".
 * La interfaz oculta esos valores en lugar de mostrar cifras inventadas.
 */
export function toProperty(a: AlojamientoDto): Property {
  const region = (a.region ?? '').trim();
  return {
    id: String(a.id),
    title: a.titulo,
    tagline: a.direccion ?? '',
    description: a.descripcion ?? '',
    type: toType(a.tipo),
    city: a.ciudad,
    // Si coincide con la ciudad se omite, para no mostrar "Lima, Lima".
    region: region.toLowerCase() === a.ciudad.trim().toLowerCase() ? '' : region,
    country: 'Perú',
    pricePerNight: Number(a.precioPorNoche),
    cleaningFee: Number(a.tarifaLimpieza ?? 0),
    rating: 0,
    reviewCount: 0,
    maxGuests: a.capacidadMaxima,
    bedrooms: a.dormitorios ?? 0,
    beds: a.camas ?? 0,
    bathrooms: a.banos ?? 0,
    amenities: [],
    images: a.imagenUrl ? [a.imagenUrl] : [],
    host: { name: 'Anfitrión', since: 0 },
    rules: [],
  };
}
