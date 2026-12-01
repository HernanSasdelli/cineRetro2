import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { Cupon, DatosCupon } from './cupon';

@Injectable({ providedIn: 'root' })
export class Cupones {
  private sb = inject(Supabase).cliente;

  async traerCupones(): Promise<Cupon[]> {
    const { data, error } = await this.sb.from('cupones').select('*').order('id');
    if (error) throw error;
    return data as Cupon[];
  }

  async crearCupon(datos: DatosCupon) {
    const { error } = await this.sb.from('cupones').insert(datos);
    if (error) throw error;
  }

  async cambiarEstadoCupon(id: number, activo: boolean) {
    const { error } = await this.sb.from('cupones').update({ activo: activo }).eq('id', id);
    if (error) throw error;
  }
}