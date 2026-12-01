import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Candy } from '../../candy/candy';
import { Producto } from '../../candy/producto';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-lista-productos',
  styleUrl: './lista-productos.css',
  templateUrl: './lista-productos.html',
})
export class ListaProductos implements OnInit {
  private candyService = inject(Candy);

  productos = signal<Producto[]>([]);
  mensaje = signal('');
  error = signal('');

  async ngOnInit() {
    await this.cargarProductos();
  }

  async cargarProductos() {
    try {
      this.productos.set(await this.candyService.traerProductos());
    } catch {
      this.error.set('No se pudieron cargar los productos.');
    }
  }

  async btnGuardarPrecio(producto: Producto, valor: string) {
    this.mensaje.set('');
    this.error.set('');
    const precio = Number(valor);
    if (precio <= 0) {
      this.error.set('El precio tiene que ser mayor a 0.');
      return;
    }
    try {
      await this.candyService.cambiarPrecioProducto(producto.id, precio);
      await this.cargarProductos();
      this.mensaje.set('Precio de ' + producto.nombre + ' guardado.');
    } catch {
      this.error.set('No se pudo guardar el precio.');
    }
  }

  async btnCambiarEstadoProducto(producto: Producto) {
    this.mensaje.set('');
    this.error.set('');
    try {
      await this.candyService.cambiarEstadoProducto(producto.id, !producto.activo);
      await this.cargarProductos();
    } catch {
      this.error.set('No se pudo cambiar el estado del producto.');
    }
  }
}