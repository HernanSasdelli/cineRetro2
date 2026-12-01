import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ItemCandy, Producto } from '../../candy/producto';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-elegir-candy',
  styleUrl: './elegir-candy.css',
  templateUrl: './elegir-candy.html',
})
export class ElegirCandy {
  productos = input.required<Producto[]>();
  candyElegido = input.required<ItemCandy[]>();
  puedeAgregarCombo = input.required<boolean>();
  cambioCantidadCandy = output<{ producto: Producto; cambio: number }>();

  categorias = ['Pochoclos', 'Bebidas', 'Golosinas'];

  filtrarCombos(): Producto[] {
    const combos: Producto[] = [];
    for (const producto of this.productos()) {
      if (producto.tipo === 'combo') {
        combos.push(producto);
      }
    }
    return combos;
  }

  filtrarPorCategoria(categoria: string): Producto[] {
    const lista: Producto[] = [];
    for (const producto of this.productos()) {
      if (producto.categoria === categoria) {
        lista.push(producto);
      }
    }
    return lista;
  }

  cantidadElegida(producto: Producto): number {
    for (const item of this.candyElegido()) {
      if (item.producto.id === producto.id) {
        return item.cantidad;
      }
    }
    return 0;
  }

  btnSumar(producto: Producto) {
    this.cambioCantidadCandy.emit({ producto: producto, cambio: 1 });
  }

  btnRestar(producto: Producto) {
    this.cambioCantidadCandy.emit({ producto: producto, cambio: -1 });
  }
}