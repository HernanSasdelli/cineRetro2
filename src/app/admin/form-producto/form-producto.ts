import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Candy } from '../../candy/candy';
import { DatosProducto } from '../../candy/producto';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-form-producto',
  styleUrl: './form-producto.css',
  templateUrl: './form-producto.html',
})
export class FormProducto {
  private candyService = inject(Candy);
  private router = inject(Router);

  guardando = signal(false);
  error = signal('');
  categorias = ['Pochoclos', 'Bebidas', 'Golosinas'];

  form = new FormGroup({
    nombre: new FormControl('', [Validators.required, Validators.maxLength(60)]),
    descripcion: new FormControl('', [Validators.required, Validators.maxLength(200)]),
    tipo: new FormControl<'producto' | 'combo'>('producto', [Validators.required]),
    categoria: new FormControl('Pochoclos'),
    precio: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    imagen_url: new FormControl('', [Validators.required]),
    banner_url: new FormControl(''),
  });

  esCombo(): boolean {
    return this.form.controls.tipo.value === 'combo';
  }

  armarDatosProducto(): DatosProducto {
    const valores = this.form.value;
    return {
      nombre: valores.nombre!,
      descripcion: valores.descripcion!,
      tipo: valores.tipo!,
      categoria: this.esCombo() ? null : valores.categoria!,
      precio: valores.precio!,
      imagen_url: valores.imagen_url!,
      banner_url: this.esCombo() ? valores.banner_url || null : null,
    };
  }

  async btnGuardarProducto() {
    this.error.set('');
    this.guardando.set(true);
    try {
      await this.candyService.crearProducto(this.armarDatosProducto());
      this.router.navigate(['/admin/productos']);
    } catch {
      this.error.set('No se pudo guardar el producto.');
    } finally {
      this.guardando.set(false);
    }
  }
}