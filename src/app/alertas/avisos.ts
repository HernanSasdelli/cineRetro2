import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { Aviso } from './aviso';

@Injectable({ providedIn: 'root' })
export class Avisos {
  private sb = inject(Supabase).cliente;

  async traerMisAvisos(): Promise<Aviso[]> {
    const { data, error } = await this.sb.from('avisos').select('id, mensaje, link, creado_en').eq('leido', false).order('creado_en');
    if (error) throw error;
    return data as Aviso[];
  }

  async marcarAvisoLeido(id: number) {
    const { error } = await this.sb.from('avisos').update({ leido: true }).eq('id', id);
    if (error) throw error;
  }
}