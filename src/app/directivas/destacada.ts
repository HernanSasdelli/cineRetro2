import { Directive, ElementRef, inject, input, OnInit, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appDestacada]',
})
export class Destacada implements OnInit {
  appDestacada = input<number>(1);

  private elemento = inject(ElementRef);
  private renderer = inject(Renderer2);

  ngOnInit() {
    let color = 'var(--oscuro)';
    if (this.appDestacada() === 1) {
      color = 'var(--naranja)';
    } else if (this.appDestacada() === 2) {
      color = 'var(--bordo)';
    }
    this.renderer.setStyle(this.elemento.nativeElement, 'outline', '4px solid ' + color);
  }
}