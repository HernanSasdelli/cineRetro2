import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';

@Injectable({ providedIn: 'root' })
export class Alertas {
  private sb = inject(Supabase).cliente;

  async traerMiAlerta(peliculaId: number): Promise<boolean> {
    const { data, error } = await this.sb.from('alertas').select('pelicula_id').eq('pelicula_id', peliculaId);
    if (error) throw error;
    return data.length > 0;
  }

  async activarAlerta(peliculaId: number) {
    const { error } = await this.sb.from('alertas').insert({ pelicula_id: peliculaId });
    if (error) throw error;
  }

  async quitarAlerta(peliculaId: number) {
    const { error } = await this.sb.from('alertas').delete().eq('pelicula_id', peliculaId);
    if (error) throw error;
  }

  async traerAlertasPendientes(): Promise<number[]> {
    const { data, error } = await this.sb.from('alertas').select('pelicula_id').eq('avisada', false);
    if (error) throw error;
    const ids: number[] = [];
    for (const alerta of data) {
      ids.push(alerta.pelicula_id);
    }
    return ids;
  }

  async marcarAlertaAvisada(peliculaId: number) {
    const { error } = await this.sb.from('alertas').update({ avisada: true }).eq('pelicula_id', peliculaId);
    if (error) throw error;
  }
}