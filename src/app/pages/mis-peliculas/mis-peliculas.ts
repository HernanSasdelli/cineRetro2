import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Compras } from '../../compras/compras';
import { MiPelicula } from '../../compras/pedido';

import { FormResena } from '../../resenas/form-resena/form-resena';
import { EstrellasPipe } from '../../pipes/estrellas-pipe';
import { ListaEspera } from '../../lista-espera/lista-espera';
import { MiEspera } from '../../lista-espera/espera';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink, FormResena,EstrellasPipe],
  selector: 'app-mis-peliculas',
  styleUrl: './mis-peliculas.css',
  templateUrl: './mis-peliculas.html',
})
export class MisPeliculas implements OnInit {
  private comprasService = inject(Compras);
  private listaEsperaService = inject(ListaEspera);

  misPeliculas = signal<MiPelicula[]>([]);
  mensaje = signal('');
  error = signal('');
  cancelando = signal(false);
  misEsperas = signal<MiEspera[]>([]);

  async ngOnInit() {
    await this.cargarMisPeliculas();
  }

  async cargarMisPeliculas() {
    try {
      this.misPeliculas.set(await this.comprasService.traerMisPeliculas());
      this.misEsperas.set(await this.listaEsperaService.traerMisEsperas());
    } catch {
      this.error.set('No se pudieron cargar tus películas.');
    }
  }

  filtrarProximas(): MiPelicula[] {
    const proximas: MiPelicula[] = [];
    for (const miPelicula of this.misPeliculas()) {
      if (!miPelicula.cancelada_en && new Date(miPelicula.inicio) > new Date()) {
        proximas.push(miPelicula);
      }
    }
    return proximas;
  }

  filtrarVistas(): MiPelicula[] {
    const vistas: MiPelicula[] = [];
    for (const miPelicula of this.misPeliculas()) {
      if (!miPelicula.cancelada_en && new Date(miPelicula.inicio) <= new Date()) {
        vistas.push(miPelicula);
      }
    }
    return vistas;
  }

  filtrarCanceladas(): MiPelicula[] {
    const canceladas: MiPelicula[] = [];
    for (const miPelicula of this.misPeliculas()) {
      if (miPelicula.cancelada_en) {
        canceladas.push(miPelicula);
      }
    }
    return canceladas;
  }

  puedeCancelar(miPelicula: MiPelicula): boolean {
    const dosHoras = 2 * 60 * 60 * 1000;
    return new Date(miPelicula.inicio).getTime() - Date.now() > dosHoras;
  }

  async btnCancelarCompra(miPelicula: MiPelicula) {
    if (!confirm('¿Cancelar la compra de ' + miPelicula.titulo + '? El total vuelve como crédito.')) {
      return;
    }
    this.mensaje.set('');
    this.error.set('');
    this.cancelando.set(true);
    try {
      await this.comprasService.cancelarCompra(miPelicula.codigo);
      await this.cargarMisPeliculas();
      this.mensaje.set('Compra cancelada. El total quedó como crédito en tu cuenta.');
    } catch (e: any) {
      this.error.set(e.message ?? 'No se pudo cancelar la compra.');
    } finally {
      this.cancelando.set(false);
    }
  }

   async btnSalirDeLaEspera(espera: MiEspera) {
    if (!confirm('¿Salir de la lista de espera de ' + espera.titulo + '?')) {
      return;
    }
    this.mensaje.set('');
    this.error.set('');
    try {
      await this.listaEsperaService.salirDeLaLista(espera.funcion_id);
      await this.cargarMisPeliculas();
      this.mensaje.set('Saliste de la lista de espera.');
    } catch {
      this.error.set('No se pudo salir de la lista de espera.');
    }
  }

  

  sinPoster(e: Event) {
    (e.target as HTMLImageElement).src = '/placeholder.svg';
  }
}