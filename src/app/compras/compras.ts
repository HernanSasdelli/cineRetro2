import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { Pedido, Descuento } from './pedido';

@Injectable({ providedIn: 'root' })
export class Compras {
  private sb = inject(Supabase).cliente;

  async traerOcupadas(funcionId: number): Promise<string[]> {
    const { data, error } = await this.sb.from('entradas').select('fila, numero').eq('funcion_id', funcionId);
    if (error) throw error;
    const ocupadas: string[] = [];
    for (const entrada of data) {
      ocupadas.push(entrada.fila + entrada.numero);
    }
    return ocupadas;
  }

  async comprar(funcionId: number, butacas: string[], correo: string, usarCredito: boolean): Promise<string> {
    const { data, error } = await this.sb.rpc('comprar', {
      p_funcion_id: funcionId,
      p_butacas: butacas,
      p_email: correo,
      p_items: [],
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
}