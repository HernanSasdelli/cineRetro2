export interface MiEspera {
  funcion_id: number;
  titulo: string;
  inicio: string;
  estado: 'esperando' | 'avisado';
  posicion: number;
}