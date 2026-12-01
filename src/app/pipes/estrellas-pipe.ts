import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'estrellas',
})
export class EstrellasPipe implements PipeTransform {
  transform(cantidad: number): string {
    const llenas = Math.round(cantidad);
    return '★'.repeat(llenas) + '☆'.repeat(5 - llenas);
  }
}