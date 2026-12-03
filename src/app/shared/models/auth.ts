export type Rol = 'USER' | 'HOST' | 'ADMIN';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface Sesion {
  token: string;
  usuario: Usuario;
}

export interface RegistroDatos {
  nombre: string;
  email: string;
  password: string;
  rol: 'USER' | 'HOST';
}
