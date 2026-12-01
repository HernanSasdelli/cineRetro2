import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { Resena } from './resena';

@Injectable({ providedIn: 'root' })
export class Resenas {
  private sb = inject(Supabase).cliente;

  async traerResenas(peliculaId: number): Promise<Resena[]> {
    const { data, error } = await this.sb.rpc('resenas_de_pelicula', { p_pelicula_id: peliculaId });
    if (error) throw error;
    return data as Resena[];
  }

  async publicarResena(peliculaId: number, estrellas: number, comentario: string) {
    const { error } = await this.sb.from('resenas').insert({
      pelicula_id: peliculaId,
      estrellas: estrellas,
      comentario: comentario || null,
    });
    if (error) throw error;
  }
}