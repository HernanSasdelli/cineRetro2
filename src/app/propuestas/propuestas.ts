import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { Propuesta } from './propuesta';

@Injectable({ providedIn: 'root' })
export class Propuestas {
  private sb = inject(Supabase).cliente;

  async enviarPropuesta(titulo: string, descripcion: string, motivo: string) {
    const { error } = await this.sb.from('propuestas').insert({ titulo: titulo, descripcion: descripcion, motivo: motivo });
    if (error) throw error;
  }

  async traerMisPropuestas(): Promise<Propuesta[]> {
    const { data, error } = await this.sb.from('propuestas').select('*').order('creado_en', { ascending: false });
    if (error) throw error;
    return data as Propuesta[];
  }

  async traerPropuestasPendientes(): Promise<Propuesta[]> {
    const { data, error } = await this.sb.from('propuestas').select('*').eq('estado', 'pendiente').order('creado_en');
    if (error) throw error;
    return data as Propuesta[];
  }

  async cambiarEstadoPropuesta(id: number, estado: 'aceptada' | 'rechazada') {
    const { error } = await this.sb.from('propuestas').update({ estado: estado }).eq('id', id);
    if (error) throw error;
  }
}