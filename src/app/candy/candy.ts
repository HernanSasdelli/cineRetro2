import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { DatosProducto, Producto } from './producto';

@Injectable({ providedIn: 'root' })
export class Candy {
  private sb = inject(Supabase).cliente;

  async traerProductos(): Promise<Producto[]> {
    const { data, error } = await this.sb.from('productos').select('*').order('tipo').order('nombre');
    if (error) throw error;
    return data as Producto[];
  }

  async traerProductosActivos(): Promise<Producto[]> {
    const { data, error } = await this.sb.from('productos').select('*').eq('activo', true).order('nombre');
    if (error) throw error;
    return data as Producto[];
  }

  async crearProducto(datos: DatosProducto) {
    const { error } = await this.sb.from('productos').insert(datos);
    if (error) throw error;
  }

  async cambiarPrecioProducto(id: number, precio: number) {
    const { error } = await this.sb.from('productos').update({ precio: precio }).eq('id', id);
    if (error) throw error;
  }

  async cambiarEstadoProducto(id: number, activo: boolean) {
    const { error } = await this.sb.from('productos').update({ activo: activo }).eq('id', id);
    if (error) throw error;
  }
}