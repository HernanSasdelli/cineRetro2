import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Funciones } from '../../funciones/funciones';
import { Precio } from '../../funciones/funcion';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-lista-precios',
  styleUrl: './lista-precios.css',
  templateUrl: './lista-precios.html',
})
export class ListaPrecios implements OnInit {
  private funcionesService = inject(Funciones);

  precios = signal<Precio[]>([]);
  mensaje = signal('');
  error = signal('');

  async ngOnInit() {
    await this.cargarPrecios();
  }

  async cargarPrecios() {
    try {
      this.precios.set(await this.funcionesService.traerPrecios());
    } catch {
      this.error.set('No se pudieron cargar los precios.');
    }
  }

  async btnGuardarPrecio(formato: string, valor: string) {
    this.mensaje.set('');
    this.error.set('');
    const precio = Number(valor);
    if (precio <= 0) {
      this.error.set('El precio tiene que ser mayor a 0.');
      return;
    }
    try {
      await this.funcionesService.guardarPrecio(formato, precio);
      await this.cargarPrecios();
      this.mensaje.set('Precio de ' + formato + ' guardado.');
    } catch {
      this.error.set('No se pudo guardar el precio.');
    }
  }
}