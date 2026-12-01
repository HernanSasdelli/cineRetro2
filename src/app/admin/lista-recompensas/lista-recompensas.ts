import { Component, inject, OnInit, signal } from '@angular/core';
import { Canjes } from '../../canjes/canjes';
import { Recompensa } from '../../canjes/canje';

@Component({
  imports: [],
  selector: 'app-lista-recompensas',
  styleUrl: './lista-recompensas.css',
  templateUrl: './lista-recompensas.html',
})
export class ListaRecompensas implements OnInit {
  private canjesService = inject(Canjes);

  recompensas = signal<Recompensa[]>([]);
  mensaje = signal('');
  error = signal('');

  async ngOnInit() {
    await this.cargarRecompensas();
  }

  async cargarRecompensas() {
    try {
      this.recompensas.set(await this.canjesService.traerRecompensas());
    } catch {
      this.error.set('No se pudieron cargar las recompensas.');
    }
  }

  async btnCrearRecompensa(nombre: string, valor: string) {
    this.mensaje.set('');
    this.error.set('');
    const puntos = Number(valor);
    if (!nombre || puntos <= 0) {
      this.error.set('Poné un nombre y los puntos (mayor a 0).');
      return;
    }
    try {
      await this.canjesService.crearRecompensa(nombre, puntos);
      await this.cargarRecompensas();
      this.mensaje.set('Recompensa ' + nombre + ' creada.');
    } catch {
      this.error.set('No se pudo crear la recompensa.');
    }
  }

  async btnGuardarPuntos(recompensa: Recompensa, valor: string) {
    this.mensaje.set('');
    this.error.set('');
    const puntos = Number(valor);
    if (puntos <= 0) {
      this.error.set('Los puntos tienen que ser mayores a 0.');
      return;
    }
    try {
      await this.canjesService.cambiarPuntosRecompensa(recompensa.id, puntos);
      await this.cargarRecompensas();
      this.mensaje.set('Puntos de ' + recompensa.nombre + ' guardados.');
    } catch {
      this.error.set('No se pudieron guardar los puntos.');
    }
  }

  async btnCambiarEstadoRecompensa(recompensa: Recompensa) {
    this.mensaje.set('');
    this.error.set('');
    try {
      await this.canjesService.cambiarEstadoRecompensa(recompensa.id, !recompensa.activa);
      await this.cargarRecompensas();
    } catch {
      this.error.set('No se pudo cambiar el estado.');
    }
  }
}