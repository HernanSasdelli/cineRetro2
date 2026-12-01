import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Informes } from '../../informes/informes';
import { Informe } from '../../informes/informe';

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule],
  selector: 'app-informes',
  styleUrl: './informes.css',
  templateUrl: './informes.html',
})
export class InformesAdmin implements OnInit {
  private informesService = inject(Informes);

  informe = signal<Informe | null>(null);
  desde = signal('');
  hasta = signal('');
  cargando = signal(false);
  error = signal('');

  async ngOnInit() {
    await this.btnVerUltimoMes();
  }

  aTexto(fecha: Date): string {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return fecha.getFullYear() + '-' + mes + '-' + dia;
  }

  async verUltimosDias(cantidad: number) {
    const desde = new Date();
    desde.setDate(desde.getDate() - cantidad);
    this.desde.set(this.aTexto(desde));
    this.hasta.set(this.aTexto(new Date()));
    await this.btnBuscar();
  }

  async btnVerUltimaSemana() {
    await this.verUltimosDias(7);
  }

  async btnVerUltimoMes() {
    await this.verUltimosDias(30);
  }

  async btnBuscar() {
    this.cargando.set(true);
    this.error.set('');
    try {
      this.informe.set(await this.informesService.traerInforme(this.desde(), this.hasta()));
    } catch {
      this.error.set('No se pudo cargar el informe.');
    } finally {
      this.cargando.set(false);
    }
  }

  calcularAnchoBarra(valor: number, valores: number[]): number {
    const maximo = Math.max(...valores);
    if (maximo === 0) {
      return 0;
    }
    return valor * 100 / maximo;
  }

  totalesPorDia(): number[] {
    const totales: number[] = [];
    for (const dia of this.informe()?.dias ?? []) {
      totales.push(dia.total);
    }
    return totales;
  }

  entradasPorPelicula(): number[] {
    const entradas: number[] = [];
    for (const pelicula of this.informe()?.peliculas ?? []) {
      entradas.push(pelicula.entradas);
    }
    return entradas;
  }

  cantidadesPorProducto(): number[] {
    const cantidades: number[] = [];
    for (const producto of this.informe()?.candy ?? []) {
      cantidades.push(producto.cantidad);
    }
    return cantidades;
  }

  btnDescargarExcel() {
    const informe = this.informe();
    if (!informe) {
      return;
    }
    let texto = 'Fecha;Entradas;Facturacion\n';
    for (const dia of informe.dias) {
      texto = texto + dia.fecha + ';' + dia.entradas + ';' + dia.total + '\n';
    }
    const archivo = new Blob(['\ufeff' + texto], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(archivo);
    link.download = 'facturacion-' + this.desde() + '-a-' + this.hasta() + '.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  btnGuardarPdf() {
    window.print();
  }
}