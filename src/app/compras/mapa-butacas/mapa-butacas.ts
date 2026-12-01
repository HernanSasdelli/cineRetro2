import { Component, input, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-mapa-butacas',
  styleUrl: './mapa-butacas.css',
  templateUrl: './mapa-butacas.html',
})
export class MapaButacas {
  ocupadas = input.required<string[]>();
  elegidas = input.required<string[]>();
  butacaTocada = output<string>();

  filas = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'];
  numeros = this.armarNumeros(28);
  numerosAccesibles = this.armarNumeros(14);

  armarNumeros(cantidad: number): number[] {
    const numeros: number[] = [];
    for (let numero = 1; numero <= cantidad; numero++) {
      numeros.push(numero);
    }
    return numeros;
  }

  numerosDe(fila: string): number[] {
    if (this.esAccesible(fila)) {
      return this.numerosAccesibles;
    }
    return this.numeros;
  }

  nombreButaca(fila: string, numero: number): string {
    return fila + numero;
  }

  esVip(fila: string): boolean {
    return fila === 'R' || fila === 'S' || fila === 'T';
  }

  esAccesible(fila: string): boolean {
    return fila === 'J';
  }

  esPasillo(fila: string, numero: number): boolean {
    if (this.esAccesible(fila)) {
      return numero === 2 || numero === 12;
    }
    return numero === 4 || numero === 24;
  }

  btnTocarButaca(butaca: string) {
    if (this.ocupadas().includes(butaca)) {
      return;
    }
    this.butacaTocada.emit(butaca);
  }
}