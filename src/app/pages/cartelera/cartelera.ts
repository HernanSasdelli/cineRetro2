import { Component, signal, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Pelicula } from '../../peliculas/pelicula';
import { Peliculas } from '../../peliculas/peliculas';
import { TarjetaPelicula } from '../../peliculas/tarjeta-pelicula/tarjeta-pelicula';
import { Destacada } from '../../directivas/destacada';

@Component({
  imports: [TarjetaPelicula, Destacada],
  selector: 'app-cartelera',
  styleUrl: './cartelera.css',
  templateUrl: './cartelera.html',
})
export class Cartelera implements OnInit {
  private peliculasService = inject(Peliculas);
  private router = inject(Router);

  peliculas = signal<Pelicula[]>([]);
  masVendidas = signal<Pelicula[]>([]);
  cargando = signal(true);
  error = signal('');

  async ngOnInit() {
    try {
      this.peliculas.set(await this.peliculasService.traerPeliculas());
      await this.cargarMasVendidas();
    } catch {
      this.error.set('No se pudo cargar la cartelera.');
    } finally {
      this.cargando.set(false);
    }
  }
/*TRAE UNA LISTA APARTE CON LAS MAS VENDIDAS
  async cargarMasVendidas() {
    try {
      const ids = await this.peliculasService.traerIdsMasVendidas();
      const lista: Pelicula[] = [];
      for (const id of ids) {
        for (const p of this.peliculas()) {
          if (p.id === id) {
            lista.push(p);
          }
        }
      }
      this.masVendidas.set(lista);
    } catch {
      this.masVendidas.set([]);
    }
  }
*/
  recibirPelicula(p: Pelicula) {
    this.router.navigate(['/pelicula', p.id]);
  }



  /// MAS VENDIDAS

  //Pide IDS a la base, x un lado las destacasdas, por el otro el resto 
  async cargarMasVendidas() {
    try {
      const ids = await this.peliculasService.traerIdsMasVendidas();
      const destacadas = this.buscarDestacadas(ids);
      const resto = this.buscarResto(destacadas);
      this.masVendidas.set(destacadas);
      this.peliculas.set([...destacadas, ...resto]);
    } catch {
      this.masVendidas.set([]);
    }
  }
//solo trae los ids destacadas
  buscarDestacadas(ids: number[]): Pelicula[] {
    const destacadas: Pelicula[] = [];
    for (const id of ids) {
      for (const p of this.peliculas()) {
        if (p.id === id) {
          destacadas.push(p);
        }
      }
    }
    return destacadas;
  }

  //trae todas las demas pelculas
  buscarResto(destacadas: Pelicula[]): Pelicula[] {
    const resto: Pelicula[] = [];
    for (const p of this.peliculas()) {
      if (!destacadas.includes(p)) {
        resto.push(p);
      }
    }
    return resto;
  }









}

