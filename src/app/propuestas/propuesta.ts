export interface Propuesta {
  id: number;
  titulo: string;
  descripcion: string;
  motivo: string;
  estado: 'pendiente' | 'aceptada' | 'rechazada';
  creado_en: string;
}