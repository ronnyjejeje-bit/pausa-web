import { PROPERTY_TYPES, Property, PropertyType } from '../../shared/models/property.model';
import { NewListing } from '../../shared/models/new-listing';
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

/** Cuerpo de POST /alojamientos (AlojamientoRequestDto). Los campos vacíos se omiten. */
export interface AlojamientoRequest {
  titulo: string;
  ciudad: string;
  precioPorNoche: number;
  capacidadMaxima: number;
  tipo?: string;
  region?: string;
  dormitorios?: number;
  camas?: number;
  banos?: number;
  tarifaLimpieza?: number;
  descripcion?: string;
  direccion?: string;
  imagenUrl?: string;
}

export function toRequest(d: NewListing): AlojamientoRequest {
  const text = (s: string) => s.trim() || undefined;
  const num = (n: number | null) => (n === null ? undefined : n);
  return {
    titulo: d.title.trim(),
    ciudad: d.city.trim(),
    precioPorNoche: d.pricePerNight,
    capacidadMaxima: d.maxGuests,
    tipo: d.type ?? undefined,
    region: text(d.region),
    dormitorios: num(d.bedrooms),
    camas: num(d.beds),
    banos: num(d.bathrooms),
    tarifaLimpieza: num(d.cleaningFee),
    descripcion: text(d.description),
    direccion: text(d.address),
    imagenUrl: text(d.imageUrl),
  };
}

/** Para el modo demostración: construye la propiedad como si el servidor la hubiera guardado. */
export function draftToProperty(d: NewListing, id: string): Property {
  return {
    ...toProperty({
      id: 0,
      titulo: d.title.trim(),
      descripcion: d.description.trim() || null,
      ciudad: d.city.trim(),
      direccion: d.address.trim() || null,
      precioPorNoche: d.pricePerNight,
      capacidadMaxima: d.maxGuests,
      imagenUrl: d.imageUrl.trim() || null,
      activo: true,
      tipo: d.type,
      region: d.region.trim() || null,
      dormitorios: d.bedrooms,
      camas: d.beds,
      banos: d.bathrooms,
      tarifaLimpieza: d.cleaningFee,
    }),
    id,
  };
}