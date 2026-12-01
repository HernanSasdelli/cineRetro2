export interface Cupon {
  id: number;
  nombre: string;
  porcentaje: number;
  solo_primera_compra: boolean;
  edad_minima: number | null;
  activo: boolean;
}

export interface DatosCupon {
  nombre: string;
  porcentaje: number;
  solo_primera_compra: boolean;
  edad_minima: number | null;
}