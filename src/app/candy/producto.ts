export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  tipo: 'producto' | 'combo';
  categoria: string | null;
  precio: number;
  imagen_url: string;
  banner_url: string | null;
  activo: boolean;
}

export interface DatosProducto {
  nombre: string;
  descripcion: string;
  tipo: 'producto' | 'combo';
  categoria: string | null;
  precio: number;
  imagen_url: string;
  banner_url: string | null;
}
export interface ItemCandy {
  producto: Producto;
  cantidad: number;
}