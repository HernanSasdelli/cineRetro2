import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Compras } from '../../compras/compras';
import { Pedido } from '../../compras/pedido';

@Component({
  imports: [DatePipe, ReactiveFormsModule],
  selector: 'app-validar',
  styleUrl: './validar.css',
  templateUrl: './validar.html',
})
export class Validar implements OnInit {
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);
  private comprasService = inject(Compras);

  pedido = signal<Pedido | null>(null);
  mensaje = signal('');
  error = signal('');
  procesando = signal(false);

  codigo = new FormControl('', [Validators.required, Validators.minLength(5)]);

  async ngOnInit() {
    const codigo = this.ruta.snapshot.paramMap.get('codigo');
    if (codigo) {
      await this.buscarEntrada(codigo);
    }
  }

  sacarCodigoDelLink(texto: string): string {
    const partes = texto.trim().split('/validar/');
    return partes[partes.length - 1];
  }

  async buscarEntrada(texto: string) {
    this.error.set('');
    this.mensaje.set('');
    this.pedido.set(null);
    const codigo = this.sacarCodigoDelLink(texto);
    try {
      if (codigo.length <= 6) {
        this.pedido.set(await this.comprasService.traerPedidoPorCodigoCorto(codigo.toUpperCase()));
      } else {
        this.pedido.set(await this.comprasService.traerPedido(codigo));
      }
    } catch {
      this.error.set('No existe una entrada con ese código.');
    }
  }

  async btnBuscarEntrada() {
    await this.buscarEntrada(this.codigo.value!);
  }

  estadoHorario(): string {
    const pedido = this.pedido();
    if (!pedido) {
      return 'ok';
    }
    const inicio = new Date(pedido.inicio).getTime();
    const quinceMinutos = 15 * 60 * 1000;
    const fin = inicio + pedido.duracion_min * 60 * 1000;
    const ahora = Date.now();
    if (ahora < inicio - quinceMinutos) {
      return 'temprano';
    }
    if (ahora > fin) {
      return 'terminada';
    }
    return 'ok';
  }

  async btnValidarEntrada() {
    const pedido = this.pedido();
    if (!pedido) {
      return;
    }
    this.procesando.set(true);
    this.error.set('');
    try {
      this.pedido.set(await this.comprasService.validarEntrada(pedido.codigo));
      this.mensaje.set('Entrada validada. Puede pasar.');
    } catch (e: any) {
      this.error.set(e.message ?? 'No se pudo validar la entrada.');
    } finally {
      this.procesando.set(false);
    }
  }

  async btnEntregarCandy() {
    const pedido = this.pedido();
    if (!pedido) {
      return;
    }
    this.procesando.set(true);
    this.error.set('');
    try {
      this.pedido.set(await this.comprasService.entregarCandy(pedido.codigo));
      this.mensaje.set('Candy entregado.');
    } catch (e: any) {
      this.error.set(e.message ?? 'No se pudo entregar el candy.');
    } finally {
      this.procesando.set(false);
    }
  }

  btnOtraEntrada() {
    this.pedido.set(null);
    this.mensaje.set('');
    this.error.set('');
    this.codigo.reset();
    this.router.navigate(['/validar']);
  }
}