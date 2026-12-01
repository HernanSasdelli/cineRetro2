import { Component, inject, OnInit, signal } from '@angular/core';
import { Auth } from '../../compartidos/auth';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Compras } from '../../compras/compras';
import { MovimientoCuenta } from '../../compras/pedido';
import { Canjes } from '../../canjes/canjes';
import { Canje, Recompensa } from '../../canjes/canje';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-perfil',
  styleUrl: './perfil.css',
  templateUrl: './perfil.html',
})
export class Perfil implements OnInit {
  auth = inject(Auth);
  private comprasService = inject(Compras);
  private canjesService = inject(Canjes);

  movimientosCuenta = signal<MovimientoCuenta[]>([]);
  error = signal('');
  recompensas = signal<Recompensa[]>([]);
  misCanjes = signal<Canje[]>([]);
  mensajeCanje = signal('');

  async ngOnInit() {
    await this.cargarMovimientosCuenta();
    await this.cargarCanjes();
  }

  async cargarCanjes() {
    try {
      this.recompensas.set(await this.canjesService.traerRecompensasActivas());
      this.misCanjes.set(await this.canjesService.traerMisCanjes());
    } catch {
      this.error.set('No se pudieron cargar los canjes.');
    }
  }

  async btnCanjear(recompensa: Recompensa) {
    if (!confirm('¿Canjear ' + recompensa.puntos + ' puntos por ' + recompensa.nombre + '?')) {
      return;
    }
    this.mensajeCanje.set('');
    this.error.set('');
    try {
      const codigo = await this.canjesService.canjear(recompensa.id);
      await this.cargarMovimientosCuenta();
      await this.cargarCanjes();
      this.mensajeCanje.set('¡Listo! Tu código de canje es ' + codigo + '. Mostralo en el cine.');
    } catch (e: any) {
      this.error.set(e.message ?? 'No se pudo hacer el canje.');
    }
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