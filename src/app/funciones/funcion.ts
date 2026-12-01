export interface Sala {
  id: number;
  nombre: string;
  activa: boolean;
}

export interface Precio {
  formato: string;
  precio: number;
}

export interface Funcion {
  id: number;
  pelicula_id: number;
  sala_id: number;
  inicio: string;
  formato: string;
  idioma: string;
  precio: number;
}

export interface FuncionConDatos extends Funcion {
  peliculas: { titulo: string; restriccion_edad?: number; fecha_estreno?: string | null; precio_preventa?: number | null };
  salas: { nombre: string };
}

export interface DatosFuncion {
  pelicula_id: number;
  sala_id: number;
  inicio: string;
  formato: string;
  idioma: string;
  precio: number;
}