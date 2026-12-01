import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Peliculas } from '../peliculas';
import { Pelicula } from '../pelicula';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Funciones } from '../../funciones/funciones';
import { FuncionConDatos } from '../../funciones/funcion';
import { Resenas } from '../../resenas/resenas';
import { Resena } from '../../resenas/resena';
import { DuracionPipe } from '../../pipes/duracion-pipe';
import { EstrellasPipe } from '../../pipes/estrellas-pipe';

import { Auth } from '../../compartidos/auth';
import { Alertas } from '../../alertas/alertas';

@Component({
  imports: [RouterLink, CurrencyPipe, DatePipe, DuracionPipe, EstrellasPipe],
  selector: 'app-detalle-pelicula',
  styleUrl: './detalle-pelicula.css',
  templateUrl: './detalle-pelicula.html',
})
export class DetallePelicula implements OnInit {
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);
  private peliculasService = inject(Peliculas);
  private funcionesService = inject(Funciones);
  private resenasService = inject(Resenas);

  private alertasService = inject(Alertas);
  auth = inject(Auth);

  pelicula = signal<Pelicula | null>(null);
  funciones = signal<FuncionConDatos[]>([]);
  diaElegido = signal('');
  resenas = signal<Resena[]>([]);
  tieneAlerta = signal(false);

  ngOnInit() {
    this.ruta.paramMap.subscribe(async params => {
      const id = params.get('id');
      if (id === null) return;

      try {
        this.pelicula.set(await this.peliculasService.traerUnaPelicula(Number(id)));
        await this.cargarFunciones(Number(id));
        await this.cargarResenas(Number(id));
        await this.cargarMiAlerta(Number(id));
      } catch {
        this.router.navigate(['/no-encontrada']);
      }
    });
  }

  async cargarFunciones(id: number) {
    this.funciones.set(await this.funcionesService.traerFuncionesDePelicula(id));
    const dias = this.diasConFunciones();
    if (dias.length > 0) {
      this.diaElegido.set(dias[0]);
    }
  }

  async cargarResenas(id: number) {
    this.resenas.set(await this.resenasService.traerResenas(id));
  }

  diaDeLaFuncion(funcion: FuncionConDatos): string {
    const fecha = new Date(funcion.inicio);
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return fecha.getFullYear() + '-' + mes + '-' + dia;
  }

  diasConFunciones(): string[] {
    const dias: string[] = [];
    for (const funcion of this.funciones()) {
      const dia = this.diaDeLaFuncion(funcion);
      if (!dias.includes(dia)) {
        dias.push(dia);
      }
    }
    return dias;
  }

  funcionesDelDia(): FuncionConDatos[] {
    const delDia: FuncionConDatos[] = [];
    for (const funcion of this.funciones()) {
      if (this.diaDeLaFuncion(funcion) === this.diaElegido()) {
        delDia.push(funcion);
      }
    }
    return delDia;
  }

  btnElegirDia(dia: string) {
    this.diaElegido.set(dia);
  }

  btnElegirFuncion(funcion: FuncionConDatos) {
    this.router.navigate(['/compra', funcion.id]);
  }

  calcularPromedio(): number {
    let suma = 0;
    for (const resena of this.resenas()) {
      suma = suma + resena.estrellas;
    }
    return suma / this.resenas().length;
  }
  calcularEstado(): string {
    const pelicula = this.pelicula();
    if (!pelicula) {
      return 'cartelera';
    }
    return this.peliculasService.calcularEstado(pelicula);
  }

  calcularInicioPreventa(pelicula: Pelicula): Date {
    return this.peliculasService.calcularInicioPreventa(pelicula);
  }

  async cargarMiAlerta(id: number) {
    await this.auth.revisarSesion;
    if (!this.auth.perfil()) {
      return;
    }
    this.tieneAlerta.set(await this.alertasService.traerMiAlerta(id));
  }

  async btnCambiarAlerta(pelicula: Pelicula) {
    if (this.tieneAlerta()) {
      await this.alertasService.quitarAlerta(pelicula.id);
      this.tieneAlerta.set(false);
    } else {
      await this.alertasService.activarAlerta(pelicula.id);
      this.tieneAlerta.set(true);
    }
  }



  sinPoster(e: Event) {
    (e.target as HTMLImageElement).src = '/placeholder.svg';
  }
}