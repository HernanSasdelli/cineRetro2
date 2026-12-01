import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toDataURL } from 'qrcode';
import { Compras } from '../../compras/compras';
import { Pedido } from '../../compras/pedido';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-entrada',
  styleUrl: './entrada.css',
  templateUrl: './entrada.html',
})
export class Entrada implements OnInit {
  private ruta = inject(ActivatedRoute);
  private comprasService = inject(Compras);

  pedido = signal<Pedido | null>(null);
  qr = signal('');
  error = signal('');

  async ngOnInit() {
    const codigo = this.ruta.snapshot.paramMap.get('codigo') ?? '';
    try {
      this.pedido.set(await this.comprasService.traerPedido(codigo));
      await this.armarQr(codigo);
    } catch {
      this.error.set('No encontramos esa entrada.');
    }
  }

  async armarQr(codigo: string) {
    const link = location.origin + '/validar/' + codigo;
    this.qr.set(await toDataURL(link, { width: 220, margin: 1 }));
  }

  btnImprimir() {
    window.print();
  }
}