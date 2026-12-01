import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { RolAdmin, Seccion, UsuarioPersonal } from './rol';

@Injectable({ providedIn: 'root' })
export class Roles {
  private sb = inject(Supabase).cliente;

  secciones: Seccion[] = [
    { ruta: 'peliculas', nombre: 'Películas' },
    { ruta: 'funciones', nombre: 'Funciones' },
    { ruta: 'precios', nombre: 'Precios' },
    { ruta: 'cupones', nombre: 'Cupones' },
    { ruta: 'productos', nombre: 'Candy' },
    { ruta: 'informes', nombre: 'Informes' },
    { ruta: 'recompensas', nombre: 'Puntos' },
    { ruta: 'propuestas', nombre: 'Propuestas' },
    { ruta: 'log', nombre: 'Log' },
  ];

  async traerRoles(): Promise<RolAdmin[]> {
    const { data, error } = await this.sb.from('roles_admin').select('*').order('nombre');
    if (error) throw error;
    return data as RolAdmin[];
  }

  async crearRol(nombre: string, secciones: string[]) {
    const { error } = await this.sb.from('roles_admin').insert({ nombre: nombre, secciones: secciones });
    if (error) throw error;
  }

  async traerEmpleados(): Promise<UsuarioPersonal[]> {
    const { data, error } = await this.sb.from('perfiles').select('id, nombre, apellido, email, rol_admin_id').eq('rol', 'empleado').order('nombre');
    if (error) throw error;
    return data as UsuarioPersonal[];
  }

  async asignarRol(usuarioId: string, rolId: number | null) {
    const { error } = await this.sb.rpc('asignar_rol', { p_usuario: usuarioId, p_rol: rolId });
    if (error) throw error;
  }

  async traerMisSecciones(): Promise<string[]> {
    const { data, error } = await this.sb.rpc('mis_secciones');
    if (error) throw error;
    return data as string[];
  }
}