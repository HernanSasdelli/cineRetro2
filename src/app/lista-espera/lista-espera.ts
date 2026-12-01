import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { MiEspera } from './espera';

@Injectable({ providedIn: 'root' })
export class ListaEspera {
  private sb = inject(Supabase).cliente;

  async anotarme(funcionId: number) {
    const { error: errorBorrar } = await this.sb.from('lista_espera').delete().eq('funcion_id', funcionId).in('estado', ['vencido', 'compro']);
    if (errorBorrar) throw errorBorrar;
    const { error } = await this.sb.from('lista_espera').insert({ funcion_id: funcionId });
    if (error) throw error;
  }

  async salirDeLaLista(funcionId: number) {
    const { error } = await this.sb.from('lista_espera').delete().eq('funcion_id', funcionId);
    if (error) throw error;
  }

  async estoyAnotado(funcionId: number): Promise<boolean> {
    const { data, error } = await this.sb.from('lista_espera').select('id').eq('funcion_id', funcionId).in('estado', ['esperando', 'avisado']);
    if (error) throw error;
    return data.length > 0;
  }

  async traerMisEsperas(): Promise<MiEspera[]> {
    const { data, error } = await this.sb.rpc('mis_esperas');
    if (error) throw error;
    return data as MiEspera[];
  }

  async traerEsperasPorFuncion(): Promise<number[]> {
    const { data, error } = await this.sb.from('lista_espera').select('funcion_id').in('estado', ['esperando', 'avisado']);
    if (error) throw error;
    const ids: number[] = [];
    for (const espera of data) {
      ids.push(espera.funcion_id);
    }
    return ids;
  }

  async revisarEsperas() {
    const { error } = await this.sb.rpc('revisar_esperas');
    if (error) throw error;
  }
}