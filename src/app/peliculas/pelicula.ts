export interface Genero {
  id: number;
  nombre: string;
}

export interface Pelicula {
  id: number;
  titulo: string;
  sinopsis: string;
  duracion_min: number;
  restriccion_edad: number;
  imagen_url: string | null;
  activa: boolean;
  fecha_estreno: string | null;
  tiene_preventa: boolean;
  precio_preventa: number | null;
  generos: Genero[];
}
export interface DatosPelicula {
  titulo: string;
  sinopsis: string;
  duracion_min: number;
  restriccion_edad: number;
  imagen_url: string | null;
  fecha_estreno: string | null;
  tiene_preventa: boolean;
  precio_preventa: number | null;
}