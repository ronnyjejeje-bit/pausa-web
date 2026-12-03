import { Observable } from 'rxjs';
import { NewListing } from '../../shared/models/new-listing';
import { Property } from '../../shared/models/property.model';
import { SearchCriteria } from '../../shared/models/search-criteria';

/** Contrato de datos: los componentes no saben si hay API real o datos simulados. */
export abstract class PropertyRepository {
  abstract search(criteria: SearchCriteria): Observable<Property[]>;
  abstract getById(id: string): Observable<Property | undefined>;
  abstract getByIds(ids: string[]): Observable<Property[]>;
  abstract getFeatured(limit: number): Observable<Property[]>;
  abstract getUnavailableDates(id: string): Observable<string[]>;
  /** Publica un alojamiento. Devuelve null si no se pudo crear (el aviso ya se mostró). */
  abstract create(draft: NewListing): Observable<Property | null>;
}