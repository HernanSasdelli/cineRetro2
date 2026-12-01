import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { Informe, LineaLog } from './informe';

@Injectable({ providedIn: 'root' })
export class Informes {
  private sb = inject(Supabase).cliente;

  async traerInforme(desde: string, hasta: string): Promise<Informe> {
    const { data, error } = await this.sb.rpc('reporte', { p_desde: desde, p_hasta: hasta });
    if (error) throw error;
    return data as Informe;
  }

  async traerLog(): Promise<LineaLog[]> {
    const { data, error } = await this.sb.rpc('ver_log', { p_limite: 200 });
    if (error) throw error;
    return data as LineaLog[];
  }
}