import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cupones } from '../../cupones/cupones';
import { Cupon } from '../../cupones/cupon';

@Component({
  imports: [RouterLink],
  selector: 'app-lista-cupones',
  styleUrl: './lista-cupones.css',
  templateUrl: './lista-cupones.html',
})
export class ListaCupones implements OnInit {
  private cuponesService = inject(Cupones);

  cupones = signal<Cupon[]>([]);
  error = signal('');

  async ngOnInit() {
    await this.cargarCupones();
  }

  async cargarCupones() {
    try {
      this.cupones.set(await this.cuponesService.traerCupones());
    } catch {
      this.error.set('No se pudieron cargar los cupones.');
    }
  }

  async btnCambiarEstadoCupon(cupon: Cupon) {
    try {
      await this.cuponesService.cambiarEstadoCupon(cupon.id, !cupon.activo);
      await this.cargarCupones();
    } catch {
      this.error.set('No se pudo cambiar el estado del cupón.');
    }
  }
}