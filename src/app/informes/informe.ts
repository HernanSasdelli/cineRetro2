export interface DiaInforme {
  fecha: string;
  entradas: number;
  total: number;
}

export interface PeliculaInforme {
  titulo: string;
  entradas: number;
  total: number;
}

export interface CandyInforme {
  nombre: string;
  cantidad: number;
  total: number;
}

export interface Informe {
  dias: DiaInforme[];
  peliculas: PeliculaInforme[];
  candy: CandyInforme[];
  total: number;
  entradas: number;
}

export interface LineaLog {
  id: number;
  quien: string;
  accion: string;
  detalle: string;
  creado_en: string;
}