export interface ItemPedido {
  nombre: string;
  tipo: 'producto' | 'combo';
  cantidad: number;
}

export interface Pedido {
  codigo: string;
  codigo_corto: string;
  email: string;
  pelicula: string;
  sala: string;
  inicio: string;
  formato: string;
  idioma: string;
  butacas: string[];
  total: number;
  descuento: number;
  credito_usado: number;
  restriccion_edad: number;
  items: ItemPedido[];
  usada_en: string | null;
  candy_entregado_en: string | null;
  cancelada_en: string | null;
}

export interface Descuento {
  nombre: string;
  porcentaje: number;
}