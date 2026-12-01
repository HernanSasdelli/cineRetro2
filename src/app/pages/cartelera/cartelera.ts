import { Component, signal, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Genero, Pelicula } from '../../peliculas/pelicula';
import { Peliculas } from '../../peliculas/peliculas';
import { TarjetaPelicula } from '../../peliculas/tarjeta-pelicula/tarjeta-pelicula';
import { Destacada } from '../../directivas/destacada';
import { FormsModule } from '@angular/forms';
import { FiltrarPeliculasPipe } from '../../pipes/filtrar-peliculas-pipe';
import { Auth } from '../../compartidos/auth';
import { Alertas } from '../../alertas/alertas';
import { Notificaciones } from '../../compartidos/notificaciones';
import { Avisos } from '../../alertas/avisos';
import { Aviso } from '../../alertas/aviso';
import { ListaEspera } from '../../lista-espera/lista-espera';

@Component({
  imports: [TarjetaPelicula, Destacada, FormsModule, FiltrarPeliculasPipe, RouterLink],
  selector: 'app-cartelera',
  styleUrl: './cartelera.css',
  templateUrl: './cartelera.html',
})
export class Cartelera implements OnInit {
  private peliculasService = inject(Peliculas);
  private router = inject(Router);
  private auth = inject(Auth);
  private alertasService = inject(Alertas);
  private notificacionesService = inject(Notificaciones);
  private avisosService = inject(Avisos);
  private listaEsperaService = inject(ListaEspera);

  peliculas = signal<Pelicula[]>([]);
  masVendidas = signal<Pelicula[]>([]);
  cargando = signal(true);
  error = signal('');
  generos = signal<Genero[]>([]);
  textoBuscado = signal('');
  generoElegido = signal<number | null>(null);
  avisos = signal<Pelicula[]>([]);
  misAvisos = signal<Aviso[]>([]);

  async ngOnInit() {
    try {
      this.peliculas.set(await this.peliculasService.traerPeliculas());
      await this.cargarMasVendidas();
      this.generos.set(await this.peliculasService.traerGeneros());
      await this.cargarAvisos();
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

  buscarPuesto(p: Pelicula): number {
    return this.masVendidas().indexOf(p) + 1;
  }

  async cargarAvisos() {
    await this.auth.revisarSesion;
    if (!this.auth.perfil()) {
      return;
    }
    const ids = await this.alertasService.traerAlertasPendientes();
    const avisos: Pelicula[] = [];
    for (const p of this.peliculas()) {
      if (ids.includes(p.id) && this.peliculasService.calcularEstado(p) !== 'proximamente') {
        avisos.push(p);
      }
    }
    this.avisos.set(avisos);
    await this.cargarMisAvisos();
    await this.mostrarNotificaciones();
  }

  async cargarMisAvisos() {
    await this.listaEsperaService.revisarEsperas();
    this.misAvisos.set(await this.avisosService.traerMisAvisos());
  }

  async btnCerrarMiAviso(aviso: Aviso) {
    await this.avisosService.marcarAvisoLeido(aviso.id);
    const quedan: Aviso[] = [];
    for (const a of this.misAvisos()) {
      if (a.id !== aviso.id) {
        quedan.push(a);
      }
    }
    this.misAvisos.set(quedan);
  }

  async mostrarNotificaciones() {
    if (this.avisos().length === 0 && this.misAvisos().length === 0) {
      return;
    }
    await this.notificacionesService.pedirPermiso();
    for (const p of this.avisos()) {
      this.notificacionesService.mostrarNotificacion('¡Ya salió a la venta!', p.titulo);
    }
    for (const aviso of this.misAvisos()) {
      this.notificacionesService.mostrarNotificacion('Cine Retro', aviso.mensaje);
    }
  }

  async btnCerrarAviso(pelicula: Pelicula) {
    await this.alertasService.marcarAlertaAvisada(pelicula.id);
    const quedan: Pelicula[] = [];
    for (const p of this.avisos()) {
      if (p.id !== pelicula.id) {
        quedan.push(p);
      }
    }
    this.avisos.set(quedan);
  }

  filtrarPorEstado(estado: string): Pelicula[] {
    const lista: Pelicula[] = [];
    for (const p of this.peliculas()) {
      if (this.peliculasService.calcularEstado(p) === estado) {
        lista.push(p);
      }
    }
    return lista;
  }
}