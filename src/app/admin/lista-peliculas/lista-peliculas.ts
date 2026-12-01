import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Peliculas } from '../../peliculas/peliculas';
import { Pelicula } from '../../peliculas/pelicula';

@Component({
  imports: [RouterLink],
  selector: 'app-lista-peliculas',
  styleUrl: './lista-peliculas.css',
  templateUrl: './lista-peliculas.html',
})
export class ListaPeliculas implements OnInit {
  private peliculasService = inject(Peliculas);

  peliculas = signal<Pelicula[]>([]);
  error = signal('');

  async ngOnInit() {
    await this.cargarPeliculas();
  }

  async cargarPeliculas() {
    try {
      this.peliculas.set(await this.peliculasService.traerTodasLasPeliculas());
    } catch {
      this.error.set('No se pudieron cargar las películas.');
    }
  }

  async btnCambiarVisibilidad(p: Pelicula) {
    try {
      await this.peliculasService.cambiarVisibilidad(p.id, !p.activa);
      await this.cargarPeliculas();
    } catch {
      this.error.set('No se pudo cambiar la visibilidad.');
    }
  }
}