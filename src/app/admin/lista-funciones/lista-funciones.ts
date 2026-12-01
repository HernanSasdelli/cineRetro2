import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Funciones } from '../../funciones/funciones';
import { FuncionConDatos } from '../../funciones/funcion';


@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-lista-funciones',
  styleUrl: './lista-funciones.css',
  templateUrl: './lista-funciones.html',
})
export class ListaFunciones implements OnInit {
  private funcionesService = inject(Funciones);

  funciones = signal<FuncionConDatos[]>([]);
  error = signal('');

  async ngOnInit() {
    await this.cargarFunciones();
  }

  async cargarFunciones() {
    try {
      this.funciones.set(await this.funcionesService.traerProximasFunciones());
    } catch {
      this.error.set('No se pudieron cargar las funciones.');
    }
  }

  async btnEliminarFuncion(f: FuncionConDatos) {
    if (!confirm('¿Eliminar la función de ' + f.peliculas.titulo + '?')) {
      return;
    }
    this.error.set('');
    try {
      await this.funcionesService.eliminarFuncion(f.id);
      await this.cargarFunciones();
    } catch (e: any) {
      if (e.code === '23503') {
        this.error.set('No se puede eliminar: ya tiene entradas vendidas.');
      } else {
        this.error.set('No se pudo eliminar la función.');
      }
    }
  }
}