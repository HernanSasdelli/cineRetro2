import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Peliculas } from '../../peliculas/peliculas';
import { Pelicula } from '../../peliculas/pelicula';
import { Funciones } from '../../funciones/funciones';
import { Precio, Sala, DatosFuncion } from '../../funciones/funcion';

@Component({
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  selector: 'app-form-funcion',
  styleUrl: './form-funcion.css',
  templateUrl: './form-funcion.html',
})
export class FormFuncion implements OnInit {
  private peliculasService = inject(Peliculas);
  private funcionesService = inject(Funciones);

  peliculas = signal<Pelicula[]>([]);
  salas = signal<Sala[]>([]);
  precios = signal<Precio[]>([]);
  dias = signal<number[]>([new Date().getDay()]);
  creadas = signal<{ fecha: Date; sala: string }[]>([]);
  sinSala = signal<Date[]>([]);
  terminado = signal(false);
  guardando = signal(false);
  error = signal('');

  nombresDias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  ordenDias = [1, 2, 3, 4, 5, 6, 0];
  horarios = ['15:30', '18:00', '20:00', '22:30'];
  formatos = ['2D', '3D', '4D', '5D'];
  proximosDias = this.armarProximosDias();

  form = new FormGroup({
    pelicula_id: new FormControl<number | null>(null, [Validators.required]),
    desde: new FormControl(this.aTexto(new Date()), [Validators.required]),
    semanas: new FormControl(1),
    hora: new FormControl('', [Validators.required]),
    formato: new FormControl('2D', [Validators.required]),
    idioma: new FormControl('castellano', [Validators.required]),
    precio: new FormControl(0, [Validators.required, Validators.min(1)]),
  });

  // traigo todo lo que necesita el form para arrancar: pelis, salas y precios
  async ngOnInit() {
    try {
      this.peliculas.set(await this.peliculasService.traerPeliculas());
      this.salas.set(await this.funcionesService.traerSalas());
      this.precios.set(await this.funcionesService.traerPrecios());
      this.btnElegirFormato('2D');
    } catch {
      this.error.set('No se pudieron cargar las películas o las salas.');
    }
  }

  // paso una fecha al texto que usa el form: 2026-11-30
  aTexto(fecha: Date): string {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return fecha.getFullYear() + '-' + mes + '-' + dia;
  }

  // armo los botones de los proximos 7 dias para no usar calendario
  armarProximosDias() {
    const lista = [];
    for (let numeroDeDia = 0; numeroDeDia < 7; numeroDeDia++) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() + numeroDeDia);
      let etiqueta = this.nombresDias[fecha.getDay()] + ' ' + fecha.getDate();
      if (numeroDeDia === 0) {
        etiqueta = 'Hoy';
      }
      lista.push({ fecha: this.aTexto(fecha), etiqueta: etiqueta });
    }
    return lista;
  }

  // elijo desde que dia arranco y dejo marcado ese dia de la semana
  btnElegirDesde(fecha: string) {
    this.form.controls.desde.setValue(fecha);
    this.dias.set([new Date(fecha + 'T00:00').getDay()]);
  }

  // si el dia ya estaba marcado lo saco, si no lo agrego
  btnElegirDia(dia: number) {
    if (this.dias().includes(dia)) {
      this.quitarDia(dia);
    } else {
      this.agregarDia(dia);
    }
  }

  // agrego el dia a los marcados
  agregarDia(dia: number) {
    this.dias.set([...this.dias(), dia]);
  }

  // dejo todos los dias menos el que toque
  quitarDia(dia: number) {
    const quedan: number[] = [];
    for (const marcado of this.dias()) {
      if (marcado !== dia) {
        quedan.push(marcado);
      }
    }
    this.dias.set(quedan);
  }

  // elijo el horario de la funcion
  btnElegirHora(hora: string) {
    this.form.controls.hora.setValue(hora);
  }

  // elijo el formato y le pongo el precio que tiene cargado ese formato
  btnElegirFormato(formato: string) {
    this.form.controls.formato.setValue(formato);
    this.form.controls.precio.setValue(this.buscarPrecio(formato));
  }

  // busco el precio del formato en la tabla precios, si no esta va 0
  buscarPrecio(formato: string): number {
    for (const precio of this.precios()) {
      if (precio.formato === formato) {
        return precio.precio;
      }
    }
    return 0;
  }

  // armo la fecha de "desde" mas N dias, con la hora elegida
  armarFecha(numeroDeDia: number): Date {
    const valores = this.form.value;
    const fecha = new Date(valores.desde + 'T' + valores.hora);
    fecha.setDate(fecha.getDate() + numeroDeDia);
    return fecha;
  }

  // sirve si el dia esta marcado y todavia no paso
  esFechaValida(fecha: Date): boolean {
    return this.dias().includes(fecha.getDay()) && fecha > new Date();
  }

  // recorro todas las semanas elegidas y me quedo con las fechas que sirven
  calcularFechas(): Date[] {
    const valores = this.form.value;
    const totalDias = valores.semanas! * 7;
    const fechas: Date[] = [];
    for (let numeroDeDia = 0; numeroDeDia < totalDias; numeroDeDia++) {
      const fecha = this.armarFecha(numeroDeDia);
      if (this.esFechaValida(fecha)) {
        fechas.push(fecha);
      }
    }
    return fechas;
  }

  // armo lo que se guarda en la base para una funcion
  armarDatosFuncion(fecha: Date, salaId: number): DatosFuncion {
    const valores = this.form.value;
    return {
      pelicula_id: valores.pelicula_id!,
      sala_id: salaId,
      inicio: fecha.toISOString(),
      formato: valores.formato!,
      idioma: valores.idioma!,
      precio: valores.precio!,
    };
  }

  // pruebo crear la funcion en una sala. si se pisa con otra la base tira 23P01 y devuelvo false
  async intentarCrearEnSala(fecha: Date, sala: Sala): Promise<boolean> {
    try {
      await this.funcionesService.crearFuncion(this.armarDatosFuncion(fecha, sala.id));
      return true;
    } catch (e: any) {
      if (e.code === '23P01') {
        return false;
      }
      throw e;
    }
  }

  // pruebo sala por sala hasta que una acepte, si ninguna acepta devuelvo null
  async crearEnSalaLibre(fecha: Date): Promise<string | null> {
    for (const sala of this.salas()) {
      if (await this.intentarCrearEnSala(fecha, sala)) {
        return sala.nombre;
      }
    }
    return null;
  }

  // creo todas y anoto cuales entraron y cuales no tuvieron sala
  async crearTodasLasFunciones(fechas: Date[]) {
    const creadas: { fecha: Date; sala: string }[] = [];
    const sinSala: Date[] = [];
    for (const fecha of fechas) {
      const sala = await this.crearEnSalaLibre(fecha);
      if (sala) {
        creadas.push({ fecha: fecha, sala: sala });
      } else {
        sinSala.push(fecha);
      }
    }
    this.creadas.set(creadas);
    this.sinSala.set(sinSala);
  }

  // boton crear: calculo las fechas, las creo y muestro como quedo
  async btnCrearFunciones() {
    this.error.set('');
    const fechas = this.calcularFechas();
    if (fechas.length === 0) {
      this.error.set('No hay salas disponibles con esos días y ese horario.');
      return;
    }
    this.guardando.set(true);
    try {
      await this.crearTodasLasFunciones(fechas);
      this.terminado.set(true);
    } catch {
      this.error.set('No se pudieron crear las funciones.');
    } finally {
      this.guardando.set(false);
    }
  }
}