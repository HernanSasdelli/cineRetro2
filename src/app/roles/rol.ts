export interface RolAdmin {
  id: number;
  nombre: string;
  secciones: string[];
}

export interface UsuarioPersonal {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  rol_admin_id: number | null;
}

export interface Seccion {
  ruta: string;
  nombre: string;
}