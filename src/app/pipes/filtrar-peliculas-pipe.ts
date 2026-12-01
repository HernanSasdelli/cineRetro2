import { Pipe, PipeTransform } from '@angular/core';
import { Pelicula } from '../peliculas/pelicula';

@Pipe({
  name: 'filtrarPeliculas',
})
export class FiltrarPeliculasPipe implements PipeTransform {
  transform(peliculas: Pelicula[], textoBuscado: string, generoElegido: number | null): Pelicula[] {
    return peliculas.filter((pelicula) =>
      this.coincideTitulo(pelicula, textoBuscado) && this.tieneGenero(pelicula, generoElegido)
    );
  }

  coincideTitulo(pelicula: Pelicula, textoBuscado: string): boolean {
    if (!textoBuscado) {
      return true;
    }
    return pelicula.titulo.toLowerCase().includes(textoBuscado.toLowerCase());
  }

  tieneGenero(pelicula: Pelicula, generoElegido: number | null): boolean {
    if (generoElegido === null) {
      return true;
    }
    return pelicula.generos.some((genero) => genero.id === generoElegido);
  }
}