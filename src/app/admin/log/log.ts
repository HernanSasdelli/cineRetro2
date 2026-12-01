import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Informes } from '../../informes/informes';
import { LineaLog } from '../../informes/informe';

@Component({
  imports: [DatePipe],
  selector: 'app-log',
  styleUrl: './log.css',
  templateUrl: './log.html',
})
export class Log implements OnInit {
  private informesService = inject(Informes);

  lineas = signal<LineaLog[]>([]);
  error = signal('');

  async ngOnInit() {
    try {
      this.lineas.set(await this.informesService.traerLog());
    } catch {
      this.error.set('No se pudo cargar el log.');
    }
  }
}