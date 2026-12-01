import { Component, inject, OnInit, signal } from '@angular/core';
import { Roles } from '../../roles/roles';
import { RolAdmin, Seccion, UsuarioPersonal } from '../../roles/rol';

@Component({
  imports: [],
  selector: 'app-lista-roles',
  styleUrl: './lista-roles.css',
  templateUrl: './lista-roles.html',
})
export class ListaRoles implements OnInit {
  private rolesService = inject(Roles);

  secciones: Seccion[] = this.rolesService.secciones;
  roles = signal<RolAdmin[]>([]);
  empleados = signal<UsuarioPersonal[]>([]);
  seccionesElegidas = signal<string[]>([]);
  mensaje = signal('');
  error = signal('');

  async ngOnInit() {
    await this.cargarDatos();
  }

  async cargarDatos() {
    try {
      this.roles.set(await this.rolesService.traerRoles());
      this.empleados.set(await this.rolesService.traerEmpleados());
    } catch {
      this.error.set('No se pudieron cargar los roles.');
    }
  }

  btnElegirSeccion(ruta: string) {
    const actuales = this.seccionesElegidas();
    if (actuales.includes(ruta)) {
      const quedan: string[] = [];
      for (const s of actuales) {
        if (s !== ruta) {
          quedan.push(s);
        }
      }
      this.seccionesElegidas.set(quedan);
    } else {
      this.seccionesElegidas.set([...actuales, ruta]);
    }
  }

  async btnCrearRol(nombre: string) {
    this.mensaje.set('');
    this.error.set('');
    if (!nombre || this.seccionesElegidas().length === 0) {
      this.error.set('Poné un nombre y elegí al menos una sección.');
      return;
    }
    try {
      await this.rolesService.crearRol(nombre, this.seccionesElegidas());
      this.seccionesElegidas.set([]);
      await this.cargarDatos();
      this.mensaje.set('Rol ' + nombre + ' creado.');
    } catch {
      this.error.set('No se pudo crear el rol (¿ya existe ese nombre?).');
    }
  }

  nombreDeSeccion(ruta: string): string {
    for (const seccion of this.secciones) {
      if (seccion.ruta === ruta) {
        return seccion.nombre;
      }
    }
    return ruta;
  }

  async btnAsignarRol(empleado: UsuarioPersonal, valor: string) {
    this.mensaje.set('');
    this.error.set('');
    const rolId = valor ? Number(valor) : null;
    try {
      await this.rolesService.asignarRol(empleado.id, rolId);
      await this.cargarDatos();
      this.mensaje.set('Rol de ' + empleado.nombre + ' actualizado.');
    } catch {
      this.error.set('No se pudo asignar el rol.');
    }
  }
}