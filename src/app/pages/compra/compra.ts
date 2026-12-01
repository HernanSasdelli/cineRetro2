import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Auth } from '../../compartidos/auth';


import { Funciones } from '../../funciones/funciones';
import { FuncionConDatos } from '../../funciones/funcion';
import { Compras } from '../../compras/compras';
import { MapaButacas } from '../../compras/mapa-butacas/mapa-butacas';
import { UsarCredito } from '../../compras/usar-credito/usar-credito';
import { Descuento } from '../../compras/pedido';

@Component({
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink, MapaButacas, UsarCredito],
  selector: 'app-compra',
  styleUrl: './compra.css',
  templateUrl: './compra.html',
})
export class Compra implements OnInit {
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);
  private funcionesService = inject(Funciones);
  private comprasService = inject(Compras);
  auth = inject(Auth);

  funcionId = Number(this.ruta.snapshot.paramMap.get('funcionId'));

  funcion = signal<FuncionConDatos | null>(null);
  ocupadas = signal<string[]>([]);
  elegidas = signal<string[]>([]);
  descuento = signal<Descuento | null>(null);
  credito = signal(0);
  usarCredito = signal(false);
  comprando = signal(false);
  error = signal('');

  correo = new FormControl('', [Validators.required, Validators.email]);
  confirmaEdad = new FormControl(false);

  async ngOnInit() {
    try {
      await this.auth.revisarSesion;
      this.funcion.set(await this.funcionesService.traerUnaFuncion(this.funcionId));
      this.ocupadas.set(await this.comprasService.traerOcupadas(this.funcionId));
      await this.cargarDatosDelCliente();
    } catch {
      this.error.set('No se pudo cargar la función.');
    }
  }

  async cargarDatosDelCliente() {
    const perfil = this.auth.perfil();
    if (!perfil) {
      return;
    }
    this.correo.setValue(perfil.email);
    this.descuento.set(await this.comprasService.traerMiDescuento());
    this.credito.set(await this.comprasService.traerMiCredito());
  }

  recibirUsarCredito(usar: boolean) {
    this.usarCredito.set(usar);
  }

  recibirButaca(butaca: string) {
    this.error.set('');
    if (this.elegidas().includes(butaca)) {
      this.quitarButaca(butaca);
    } else {
      this.agregarButaca(butaca);
    }
  }

  agregarButaca(butaca: string) {
    if (this.elegidas().length >= 10) {
      this.error.set('Máximo 10 butacas por compra.');
      return;
    }
    this.elegidas.set([...this.elegidas(), butaca]);
  }

  quitarButaca(butaca: string) {
    const quedan: string[] = [];
    for (const elegida of this.elegidas()) {
      if (elegida !== butaca) {
        quedan.push(elegida);
      }
    }
    this.elegidas.set(quedan);
  }

  esVip(butaca: string): boolean {
    const fila = butaca.charAt(0);
    return fila === 'R' || fila === 'S' || fila === 'T';
  }

  precioButaca(butaca: string): number {
    const precio = this.funcion()?.precio ?? 0;
    if (this.esVip(butaca)) {
      return precio * 1.5;
    }
    return precio;
  }

  calcularSubtotal(): number {
    let subtotal = 0;
    for (const butaca of this.elegidas()) {
      subtotal = subtotal + this.precioButaca(butaca);
    }
    return subtotal;
  }

  calcularDescuento(): number {
    const porcentaje = this.descuento()?.porcentaje ?? 0;
    return this.calcularSubtotal() * porcentaje / 100;
  }

  calcularTotal(): number {
    return this.calcularSubtotal() - this.calcularDescuento();
  }

  calcularCreditoUsado(): number {
    if (!this.usarCredito()) {
      return 0;
    }
    return Math.min(this.credito(), this.calcularTotal());
  }

  calcularAPagar(): number {
    return this.calcularTotal() - this.calcularCreditoUsado();
  }

  calcularPuntos(): number {
    if (!this.auth.perfil()) {
      return 0;
    }
    return Math.floor(this.calcularAPagar());
  }

  esPersonal(): boolean {
    const rol = this.auth.perfil()?.rol;
    return rol === 'admin' || rol === 'empleado';
  }

  restriccionEdad(): number {
    return this.funcion()?.peliculas.restriccion_edad ?? 0;
  }

  edadDelUsuario(): number | null {
    const perfil = this.auth.perfil();
    if (!perfil) {
      return null;
    }
    const nacimiento = new Date(perfil.fecha_nacimiento + 'T00:00');
    const hoy = new Date();
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const yaCumplio = hoy.getMonth() > nacimiento.getMonth() || (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() >= nacimiento.getDate());
    if (!yaCumplio) {
      edad = edad - 1;
    }
    return edad;
  }

  cumpleEdad(): boolean {
    if (this.restriccionEdad() === 0) {
      return true;
    }
    const edad = this.edadDelUsuario();
    if (edad !== null) {
      return edad >= this.restriccionEdad();
    }
    return this.confirmaEdad.value === true;
  }

  puedeComprar(): boolean {
    return this.elegidas().length > 0 && this.correo.valid && this.cumpleEdad() && !this.esPersonal() && !this.comprando();
  }

  async btnComprar() {
    this.error.set('');
    this.comprando.set(true);
    try {
      const codigo = await this.comprasService.comprar(this.funcionId, this.elegidas(), this.correo.value!, this.usarCredito());
      this.router.navigate(['/entrada', codigo]);
    } catch (e: any) {
      if (e.code === '23505') {
        this.error.set('Alguien compró una de esas butacas recién. Elegí otras.');
        this.elegidas.set([]);
        this.ocupadas.set(await this.comprasService.traerOcupadas(this.funcionId));
      } else {
        this.error.set('No se pudo hacer la compra.');
      }
    } finally {
      this.comprando.set(false);
    }
  }
}