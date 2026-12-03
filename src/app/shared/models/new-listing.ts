import { PropertyType } from './property.model';

/** Datos que el formulario «Ofrece tu espacio» entrega al repositorio. */
export interface NewListing {
  title: string;
  city: string;
  pricePerNight: number;
  maxGuests: number;
  type: PropertyType | null;
  region: string;
  bedrooms: number | null;
  beds: number | null;
  bathrooms: number | null;
  cleaningFee: number | null;
  description: string;
  address: string;
  imageUrl: string;
}