import { Component, inject, OnInit, signal } from '@angular/core';
import { Auth } from '../../compartidos/auth';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Compras } from '../../compras/compras';
import { MovimientoCuenta } from '../../compras/pedido';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-perfil',
  styleUrl: './perfil.css',
  templateUrl: './perfil.html',
})
export class Perfil implements OnInit {
  auth = inject(Auth);
  private comprasService = inject(Compras);

  movimientosCuenta = signal<MovimientoCuenta[]>([]);
  error = signal('');

  async ngOnInit() {
    await this.cargarMovimientosCuenta();
  }

  async cargarMovimientosCuenta() {
    try {
      this.movimientosCuenta.set(await this.comprasService.traerMisMovimientosCuenta());
    } catch {
      this.error.set('No se pudieron cargar tus movimientos.');
    }
  }

  calcularSaldo(tipo: string): number {
    let saldo = 0;
    for (const movimiento of this.movimientosCuenta()) {
      if (movimiento.tipo === tipo) {
        saldo = saldo + movimiento.monto;
      }
    }
    return saldo;
  }
//me aparecia el saldo y los puntos en el empleado
  esCliente(): boolean {
    return this.auth.perfil()?.rol === 'cliente';
  }
  //para estilizar la vista del perfil
  iniciales(): string {
    const perfil = this.auth.perfil();
    if (!perfil) {
      return '';
    }
    return perfil.nombre.charAt(0) + perfil.apellido.charAt(0);
  }
}