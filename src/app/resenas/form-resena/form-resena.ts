import { Component, inject,input, output, signal } from '@angular/core';

import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Resenas } from '../resenas';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-form-resena',
  styleUrl: './form-resena.css',
  templateUrl: './form-resena.html',
})
export class FormResena {
  private resenasService = inject(Resenas);

  peliculaId = input.required<number>();
  resenaPublicada = output();

  publicando = signal(false);
  error = signal('');
  puntajes = [5, 4, 3, 2, 1];

  form = new FormGroup({
    estrellas: new FormControl<number | null>(null, [Validators.required]),
    comentario: new FormControl('', [Validators.maxLength(200)]),
  });

  async btnPublicarResena() {
    this.error.set('');
    this.publicando.set(true);
    const valores = this.form.value;
    try {
      await this.resenasService.publicarResena(this.peliculaId(), valores.estrellas!, valores.comentario!);
      this.resenaPublicada.emit();
    } catch {
      this.error.set('No se pudo publicar la reseña.');
    } finally {
      this.publicando.set(false);
    }
  }
}