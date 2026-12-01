import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Propuestas } from '../../propuestas/propuestas';
import { Propuesta } from '../../propuestas/propuesta';

@Component({
  imports: [DatePipe, ReactiveFormsModule],
  selector: 'app-proponer',
  styleUrl: './proponer.css',
  templateUrl: './proponer.html',
})
export class Proponer implements OnInit {
  private propuestasService = inject(Propuestas);

  misPropuestas = signal<Propuesta[]>([]);
  enviando = signal(false);
  mensaje = signal('');
  error = signal('');

  form = new FormGroup({
    titulo: new FormControl('', [Validators.required, Validators.maxLength(120)]),
    descripcion: new FormControl('', [Validators.required, Validators.maxLength(600)]),
    motivo: new FormControl('', [Validators.required, Validators.maxLength(400)]),
  });

  async ngOnInit() {
    await this.cargarMisPropuestas();
  }

  async cargarMisPropuestas() {
    try {
      this.misPropuestas.set(await this.propuestasService.traerMisPropuestas());
    } catch {
      this.error.set('No se pudieron cargar tus propuestas.');
    }
  }

  tienePendiente(): boolean {
    for (const propuesta of this.misPropuestas()) {
      if (propuesta.estado === 'pendiente') {
        return true;
      }
    }
    return false;
  }

  async btnEnviarPropuesta() {
    this.mensaje.set('');
    this.error.set('');
    this.enviando.set(true);
    const valores = this.form.value;
    try {
      await this.propuestasService.enviarPropuesta(valores.titulo!, valores.descripcion!, valores.motivo!);
      this.form.reset();
      await this.cargarMisPropuestas();
      this.mensaje.set('¡Gracias! Tu propuesta quedó enviada.');
    } catch (e: any) {
      if (e.code === '23505') {
        this.error.set('Ya tenés una propuesta pendiente. Esperá la respuesta para enviar otra.');
      } else {
        this.error.set('No se pudo enviar la propuesta.');
      }
    } finally {
      this.enviando.set(false);
    }
  }
}