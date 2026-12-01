import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { Propuestas } from '../../propuestas/propuestas';
import { Propuesta } from '../../propuestas/propuesta';

@Component({
  imports: [DatePipe],
  selector: 'app-lista-propuestas',
  styleUrl: './lista-propuestas.css',
  templateUrl: './lista-propuestas.html',
})
export class ListaPropuestas implements OnInit {
  private propuestasService = inject(Propuestas);
  private router = inject(Router);

  propuestas = signal<Propuesta[]>([]);
  error = signal('');

  async ngOnInit() {
    await this.cargarPropuestas();
  }

  async cargarPropuestas() {
    try {
      this.propuestas.set(await this.propuestasService.traerPropuestasPendientes());
    } catch {
      this.error.set('No se pudieron cargar las propuestas.');
    }
  }

  btnAceptarPropuesta(propuesta: Propuesta) {
    this.router.navigate(['/admin/peliculas/nueva'], { queryParams: { propuesta: propuesta.id, titulo: propuesta.titulo, sinopsis: propuesta.descripcion } });
  }

  async btnRechazarPropuesta(propuesta: Propuesta) {
    if (!confirm('¿Rechazar la propuesta de ' + propuesta.titulo + '?')) {
      return;
    }
    try {
      await this.propuestasService.cambiarEstadoPropuesta(propuesta.id, 'rechazada');
      await this.cargarPropuestas();
    } catch {
      this.error.set('No se pudo rechazar la propuesta.');
    }
  }
}