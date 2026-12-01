import { Component, inject, OnInit, signal, OnDestroy } from '@angular/core';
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
import { Candy } from '../../candy/candy';
import { ItemCandy, Producto } from '../../candy/producto';
import { ElegirCandy } from '../../compras/elegir-candy/elegir-candy';
import { ListaEspera } from '../../lista-espera/lista-espera';

@Component({
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink, MapaButacas, UsarCredito, ElegirCandy],
  selector: 'app-compra',
  styleUrl: './compra.css',
  templateUrl: './compra.html',
})
export class Compra implements OnInit, OnDestroy {
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);
  private funcionesService = inject(Funciones);
  private comprasService = inject(Compras);
  private candyService = inject(Candy);
  private listaEsperaService = inject(ListaEspera);
  auth = inject(Auth);

  funcionId = Number(this.ruta.snapshot.paramMap.get('funcionId'));

  funcion = signal<FuncionConDatos | null>(null);
  ocupadas = signal<string[]>([]);
  elegidas = signal<string[]>([]);
  descuento = signal<Descuento | null>(null);
  credito = signal(0);
  usarCredito = signal(false);
  comprando = signal(false);
  productos = signal<Producto[]>([]);
  candyElegido = signal<ItemCandy[]>([]);
  error = signal('');
  anotadoEnEspera = signal(false);
  capacidadSala = 518;

  correo = new FormControl('', [Validators.required, Validators.email]);
  confirmaEdad = new FormControl(false);

  async ngOnInit() {
    try {
      await this.auth.revisarSesion;
      this.funcion.set(await this.funcionesService.traerUnaFuncion(this.funcionId));
      this.ocupadas.set(await this.comprasService.traerOcupadas(this.funcionId));
      this.productos.set(await this.candyService.traerProductosActivos());
      await this.cargarDatosDelCliente();
      this.comprasService.escucharButacas(this.funcionId, () => this.actualizarOcupadas());
      await this.cargarMiEspera();
    } catch {
      this.error.set('No se pudo cargar la función.');
    }
  }

  ngOnDestroy() {
    this.comprasService.dejarDeEscucharButacas();
  }

 /* EL CARTEL DE COMPRADA POR OTRO ME APARECE EN MI COMPRA
 async actualizarOcupadas() {
    this.ocupadas.set(await this.comprasService.traerOcupadas(this.funcionId));
    for (const butaca of this.elegidas()) {
      if (this.ocupadas().includes(butaca)) {
        this.quitarButaca(butaca);
        this.error.set('La butaca ' + butaca + ' la acaba de comprar otra persona.');
      }
    }
  }*/

  //Agregue un iff si esta comprando, asi no me aparece el cartel a mi
  async actualizarOcupadas() {
    if (this.comprando()) {
      return;
    }
    this.ocupadas.set(await this.comprasService.traerOcupadas(this.funcionId));
    for (const butaca of this.elegidas()) {
      if (this.ocupadas().includes(butaca)) {
        this.quitarButaca(butaca);
        this.error.set('La butaca ' + butaca + ' la acaba de comprar otra persona.');
      }
    }
  }


  estaAgotada(): boolean {
    return this.ocupadas().length >= this.capacidadSala;
  }

  async cargarMiEspera() {
    if (!this.auth.perfil() || this.esPersonal()) {
      return;
    }
    this.anotadoEnEspera.set(await this.listaEsperaService.estoyAnotado(this.funcionId));
  }

  async btnAnotarme() {
    this.error.set('');
    try {
      await this.listaEsperaService.anotarme(this.funcionId);
      this.anotadoEnEspera.set(true);
    } catch {
      this.error.set('No se pudo anotarte en la lista de espera.');
    }
  }

  async btnSalirDeLaLista() {
    this.error.set('');
    try {
      await this.listaEsperaService.salirDeLaLista(this.funcionId);
      this.anotadoEnEspera.set(false);
    } catch {
      this.error.set('No se pudo salir de la lista de espera.');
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
  esPreventa(): boolean {
    const estreno = this.funcion()?.peliculas.fecha_estreno;
    if (!estreno) {
      return false;
    }
    return new Date() < new Date(estreno + 'T00:00');
  }

  calcularPrecioComun(): number {
    const precioPreventa = this.funcion()?.peliculas.precio_preventa;
    if (this.esPreventa() && precioPreventa) {
      return precioPreventa;
    }
    return this.funcion()?.precio ?? 0;
  }


  precioButaca(butaca: string): number {
    //const precio = this.funcion()?.precio ?? 0;
    const precio = this.calcularPrecioComun();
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
   // const precioComun = this.funcion()?.precio ?? 0;
    //return subtotal - this.contarCombos() * precioComun;
    return subtotal - this.contarCombos() * this.calcularPrecioComun();
  }

  recibirCambioCantidadCandy(aviso: { producto: Producto; cambio: number }) {
    const nuevaLista: ItemCandy[] = [];
    let estaba = false;
    for (const item of this.candyElegido()) {
      if (item.producto.id === aviso.producto.id) {
        estaba = true;
        const cantidad = item.cantidad + aviso.cambio;
        if (cantidad > 0) {
          nuevaLista.push({ producto: item.producto, cantidad: cantidad });
        }
      } else {
        nuevaLista.push(item);
      }
    }
    if (!estaba) {
      nuevaLista.push({ producto: aviso.producto, cantidad: 1 });
    }
    this.candyElegido.set(nuevaLista);
  }

  contarCombos(): number {
    let combos = 0;
    for (const item of this.candyElegido()) {
      if (item.producto.tipo === 'combo') {
        combos = combos + item.cantidad;
      }
    }
    return combos;
  }

  calcularTotalCandy(): number {
    let total = 0;
    for (const item of this.candyElegido()) {
      total = total + item.producto.precio * item.cantidad;
    }
    return total;
  }

  armarCandyParaLaBase(): { id: number; cantidad: number }[] {
    const items: { id: number; cantidad: number }[] = [];
    for (const item of this.candyElegido()) {
      items.push({ id: item.producto.id, cantidad: item.cantidad });
    }
    return items;
  }

  calcularDescuento(): number {
    const porcentaje = this.descuento()?.porcentaje ?? 0;
    return this.calcularSubtotal() * porcentaje / 100;
  }

  calcularTotal(): number {
    return this.calcularSubtotal() - this.calcularDescuento() + this.calcularTotalCandy();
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
    return this.elegidas().length > 0 && this.contarCombos() <= this.elegidas().length && this.correo.valid && this.cumpleEdad() && !this.esPersonal() && !this.comprando();
  }

  async btnComprar() {
    this.error.set('');
    this.comprando.set(true);
    try {
      const codigo = await this.comprasService.comprar(this.funcionId, this.elegidas(), this.correo.value!, this.armarCandyParaLaBase(), this.usarCredito());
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