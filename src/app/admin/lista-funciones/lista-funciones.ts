import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Funciones } from '../../funciones/funciones';
import { FuncionConDatos } from '../../funciones/funcion';
import { ListaEspera } from '../../lista-espera/lista-espera';


@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-lista-funciones',
  styleUrl: './lista-funciones.css',
  templateUrl: './lista-funciones.html',
})
export class ListaFunciones implements OnInit {
  private funcionesService = inject(Funciones);
  private listaEsperaService = inject(ListaEspera);

  funciones = signal<FuncionConDatos[]>([]);
  error = signal('');
  mensaje = signal('');
  esperasPorFuncion = signal<number[]>([]);

  async ngOnInit() {
    await this.cargarFunciones();
  }

  async cargarFunciones() {
    try {
      this.funciones.set(await this.funcionesService.traerProximasFunciones());
      this.esperasPorFuncion.set(await this.listaEsperaService.traerEsperasPorFuncion());
    } catch {
      this.error.set('No se pudieron cargar las funciones.');
    }
  }

  contarEnEspera(funcionId: number): number {
    let cantidad = 0;
    for (const id of this.esperasPorFuncion()) {
      if (id === funcionId) {
        cantidad = cantidad + 1;
      }
    }
    return cantidad;
  }

  async btnEliminarFuncion(f: FuncionConDatos) {
    if (!confirm('¿Eliminar la función de ' + f.peliculas.titulo + '?')) {
      return;
    }
    this.error.set('');
    this.mensaje.set('');
    try {
      await this.funcionesService.eliminarFuncion(f.id);
      await this.cargarFunciones();
    } catch (e: any) {
      if (e.code === '23503') {
        await this.cancelarFuncionConVentas(f);
      } else {
        this.error.set('No se pudo eliminar la función.');
      }
    }
  }

  async cancelarFuncionConVentas(f: FuncionConDatos) {
    if (!confirm('La función tiene entradas vendidas. ¿Cancelarla y devolver el total como crédito a los clientes?')) {
      return;
    }
    try {
      const compras = await this.funcionesService.cancelarFuncion(f.id);
      await this.cargarFunciones();
      this.mensaje.set('Función cancelada. Se devolvieron ' + compras + ' compras como crédito.');
    } catch {
      this.error.set('No se pudo cancelar la función.');
    }
  }
}