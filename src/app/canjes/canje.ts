export interface Recompensa {
  id: number;
  nombre: string;
  puntos: number;
  activa: boolean;
}

export interface Canje {
  id: number;
  nombre: string;
  puntos: number;
  codigo: string;
  creado_en: string;
}