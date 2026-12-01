import { Component, inject,OnInit,signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Peliculas } from '../../peliculas/peliculas';
import { DatosPelicula, Genero } from '../../peliculas/pelicula';
import { Propuestas } from '../../propuestas/propuestas';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-form-pelicula',
  styleUrl: './form-pelicula.css',
  templateUrl: './form-pelicula.html',
})
export class FormPelicula implements OnInit {
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);
  private peliculasService = inject(Peliculas);
  private propuestasService = inject(Propuestas);

  id = this.ruta.snapshot.paramMap.get('id');
  propuestaId = this.ruta.snapshot.queryParamMap.get('propuesta');

  generos = signal<Genero[]>([]);
  generosElegidos = signal<number[]>([]);
  guardando = signal(false);
  error = signal('');
  guardado = false;

  form = new FormGroup({
    titulo: new FormControl('', [Validators.required, Validators.maxLength(120)]),
    sinopsis: new FormControl('', [Validators.required, Validators.maxLength(600)]),
    duracion_min: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(400)]),
    restriccion_edad: new FormControl(0),
    imagen_url: new FormControl(''),
    fecha_estreno: new FormControl(''),
    tiene_preventa: new FormControl(false),
    precio_preventa: new FormControl<number | null>(null),
  });

  cargarDatosDePropuesta() {
    const titulo = this.ruta.snapshot.queryParamMap.get('titulo');
    const sinopsis = this.ruta.snapshot.queryParamMap.get('sinopsis');
    if (titulo) {
      this.form.patchValue({ titulo: titulo, sinopsis: sinopsis ?? '' });
    }
  }

  async ngOnInit() {
    try {
      this.generos.set(await this.peliculasService.traerGeneros());

      if (this.id) {
        const p = await this.peliculasService.traerUnaPelicula(Number(this.id));
        this.form.setValue({
          titulo: p.titulo,
          sinopsis: p.sinopsis,
          duracion_min: p.duracion_min,
          restriccion_edad: p.restriccion_edad,
          imagen_url: p.imagen_url ?? '',
          fecha_estreno: p.fecha_estreno ?? '',
          tiene_preventa: p.tiene_preventa,
          precio_preventa: p.precio_preventa,
        });
        const ids: number[] = [];
        for (const g of p.generos) {
          ids.push(g.id);
        }
        this.generosElegidos.set(ids);
      } else {
        this.cargarDatosDePropuesta();
      }
    } catch {
      this.error.set('No se pudo cargar la película.');
    }
  }

  btnElegirGenero(id: number) {
    const actuales = this.generosElegidos();
    if (actuales.includes(id)) {
      const nuevos: number[] = [];
      for (const g of actuales) {
        if (g !== id) {
          nuevos.push(g);
        }
      }
      this.generosElegidos.set(nuevos);
    } else {
      this.generosElegidos.set([...actuales, id]);
    }
  }

  async btnGuardar() {
    this.error.set('');
    this.guardando.set(true);
    const v = this.form.value;
    const datos: DatosPelicula = {
      titulo: v.titulo!,
      sinopsis: v.sinopsis!,
      duracion_min: v.duracion_min!,
      restriccion_edad: v.restriccion_edad!,
      imagen_url: v.imagen_url || null,
      fecha_estreno: v.fecha_estreno || null,
      tiene_preventa: v.tiene_preventa!,
      precio_preventa: v.tiene_preventa ? v.precio_preventa! : null,
    };
    try {
      if (this.id) {
        await this.peliculasService.editarPelicula(Number(this.id), datos, this.generosElegidos());
      } else {
        await this.peliculasService.crearPelicula(datos, this.generosElegidos());
        await this.aceptarPropuesta();
      }
      this.guardado = true;
      this.router.navigate(['/admin/peliculas']);
    } catch {
      this.error.set('No se pudo guardar la película.');
    } finally {
      this.guardando.set(false);
    }
  }

  async aceptarPropuesta() {
    if (!this.propuestaId) {
      return;
    }
    await this.propuestasService.cambiarEstadoPropuesta(Number(this.propuestaId), 'aceptada');
    alert('Película creada y propuesta aceptada.');
  }
}