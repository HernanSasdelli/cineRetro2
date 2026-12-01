import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Cupones } from '../../cupones/cupones';
import { DatosCupon } from '../../cupones/cupon';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-form-cupon',
  styleUrl: './form-cupon.css',
  templateUrl: './form-cupon.html',
})
export class FormCupon {
  private cuponesService = inject(Cupones);
  private router = inject(Router);

  guardando = signal(false);
  error = signal('');

  form = new FormGroup({
    nombre: new FormControl('', [Validators.required, Validators.maxLength(60)]),
    porcentaje: new FormControl(10, [Validators.required, Validators.min(1), Validators.max(100)]),
    solo_primera_compra: new FormControl(false),
    edad_minima: new FormControl<number | null>(null, [Validators.min(1), Validators.max(120)]),
  });

  async btnGuardarCupon() {
    this.error.set('');
    this.guardando.set(true);
    const valores = this.form.value;
    const datos: DatosCupon = {
      nombre: valores.nombre!,
      porcentaje: valores.porcentaje!,
      solo_primera_compra: valores.solo_primera_compra!,
      edad_minima: valores.edad_minima || null,
    };
    try {
      await this.cuponesService.crearCupon(datos);
      this.router.navigate(['/admin/cupones']);
    } catch {
      this.error.set('No se pudo guardar el cupón.');
    } finally {
      this.guardando.set(false);
    }
  }
}