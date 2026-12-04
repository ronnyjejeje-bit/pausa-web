import { InjectionToken } from '@angular/core';

/** Version de produccion: sustituye a api-config.ts en el build de produccion (ver angular.json). */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => 'https://verbose-space-palm-tree-69jv954w594hxv7v-8080.app.github.dev/api/v1',
});

/** Conectado al backend desplegado en contenedor Docker. */
export const USE_MOCK_API = false;