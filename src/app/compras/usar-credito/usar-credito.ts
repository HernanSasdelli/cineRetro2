import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-usar-credito',
  styleUrl: './usar-credito.css',
  templateUrl: './usar-credito.html',
})
export class UsarCredito {
  credito = input.required<number>();
  cambioUsarCredito = output<boolean>();

  btnCambiarUsarCredito(evento: Event) {
    const tilde = evento.target as HTMLInputElement;
    this.cambioUsarCredito.emit(tilde.checked);
  }
}