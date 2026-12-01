import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { Pedido, Descuento, MovimientoCuenta,MiPelicula} from './pedido';



//para poder suscribirse y que SP avise..
import { RealtimeChannel } from '@supabase/supabase-js';
import { Component, OnInit, signal, OnDestroy } from '@angular/core';



@Injectable({ providedIn: 'root' })
export class Compras {
  private sb = inject(Supabase).cliente;

    private canalButacas: RealtimeChannel | null = null;

  escucharButacas(funcionId: number, alCambiar: () => void) {
    this.canalButacas = this.sb
      .channel('butacas-' + funcionId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'entradas', filter: 'funcion_id=eq.' + funcionId }, () => alCambiar())
      .subscribe();
  }

  dejarDeEscucharButacas() {
    if (this.canalButacas) {
      this.sb.removeChannel(this.canalButacas);
      this.canalButacas = null;
    }
  }

  async traerOcupadas(funcionId: number): Promise<string[]> {
    const { data, error } = await this.sb.from('entradas').select('fila, numero').eq('funcion_id', funcionId);
    if (error) throw error;
    const ocupadas: string[] = [];
    for (const entrada of data) {
      ocupadas.push(entrada.fila + entrada.numero);
    }
    return ocupadas;
  }

  async comprar(funcionId: number, butacas: string[], correo: string, items: { id: number; cantidad: number }[], usarCredito: boolean): Promise<string> {
    const { data, error } = await this.sb.rpc('comprar', {
      p_funcion_id: funcionId,
      p_butacas: butacas,
      p_email: correo,
      p_items: items,
      p_usar_credito: usarCredito,
    });
    if (error) throw error;
    return data as string;
  }

  async traerPedido(codigo: string): Promise<Pedido> {
    const { data, error } = await this.sb.rpc('ver_pedido', { p_codigo: codigo });
    if (error) throw error;
    if (!data) throw new Error('No existe esa compra');
    return data as Pedido;
  }

  async traerMiDescuento(): Promise<Descuento | null> {
    const { data, error } = await this.sb.rpc('mi_descuento');
    if (error) throw error;
    return data as Descuento | null;
  }

  async traerMiCredito(): Promise<number> {
    const { data, error } = await this.sb.from('movimientos').select('monto').eq('tipo', 'credito');
    if (error) throw error;
    let credito = 0;
    for (const movimiento of data) {
      credito = credito + movimiento.monto;
    }
    return credito;
  }
  async traerPedidoPorCodigoCorto(codigoCorto: string): Promise<Pedido> {
    const { data, error } = await this.sb.rpc('ver_pedido_corto', { p_corto: codigoCorto });
    if (error) throw error;
    if (!data) throw new Error('No existe esa compra');
    return data as Pedido;
  }

  async validarEntrada(codigo: string): Promise<Pedido> {
    const { data, error } = await this.sb.rpc('validar_entrada', { p_codigo: codigo });
    if (error) throw error;
    return data as Pedido;
  }

  async entregarCandy(codigo: string): Promise<Pedido> {
    const { data, error } = await this.sb.rpc('entregar_candy', { p_codigo: codigo });
    if (error) throw error;
    return data as Pedido;
  }

  async traerMisMovimientosCuenta(): Promise<MovimientoCuenta[]> {
    const { data, error } = await this.sb
      .from('movimientos')
      .select('id, tipo, monto, motivo, creado_en')
      .order('creado_en', { ascending: false });
    if (error) throw error;
    return data as MovimientoCuenta[];
  }


  async traerMisPeliculas(): Promise<MiPelicula[]> {
    const { data, error } = await this.sb.rpc('mis_peliculas');
    if (error) throw error;
    return data as MiPelicula[];
  }

  async cancelarCompra(codigo: string) {
    const { error } = await this.sb.rpc('cancelar_compra', { p_codigo: codigo });
    if (error) throw error;
  }
}