import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { Canje, Recompensa } from './canje';

@Injectable({ providedIn: 'root' })
export class Canjes {
  private sb = inject(Supabase).cliente;

  async traerRecompensas(): Promise<Recompensa[]> {
    const { data, error } = await this.sb.from('recompensas').select('*').order('puntos');
    if (error) throw error;
    return data as Recompensa[];
  }

  async traerRecompensasActivas(): Promise<Recompensa[]> {
    const { data, error } = await this.sb.from('recompensas').select('*').eq('activa', true).order('puntos');
    if (error) throw error;
    return data as Recompensa[];
  }

  async crearRecompensa(nombre: string, puntos: number) {
    const { error } = await this.sb.from('recompensas').insert({ nombre: nombre, puntos: puntos });
    if (error) throw error;
  }

  async cambiarPuntosRecompensa(id: number, puntos: number) {
    const { error } = await this.sb.from('recompensas').update({ puntos: puntos }).eq('id', id);
    if (error) throw error;
  }

  async cambiarEstadoRecompensa(id: number, activa: boolean) {
    const { error } = await this.sb.from('recompensas').update({ activa: activa }).eq('id', id);
    if (error) throw error;
  }

  async canjear(recompensaId: number): Promise<string> {
    const { data, error } = await this.sb.rpc('canjear', { p_recompensa_id: recompensaId });
    if (error) throw error;
    return data as string;
  }

  async traerMisCanjes(): Promise<Canje[]> {
    const { data, error } = await this.sb.from('canjes').select('id, nombre, puntos, codigo, creado_en').order('creado_en', { ascending: false });
    if (error) throw error;
    return data as Canje[];
  }
}