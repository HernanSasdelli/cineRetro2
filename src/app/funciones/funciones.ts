import { Service } from '@angular/core';
import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { DatosFuncion, FuncionConDatos, Precio, Sala } from './funcion';

@Injectable({ providedIn: 'root' })
export class Funciones {
  private sb = inject(Supabase).cliente;

  async traerSalas(): Promise<Sala[]> {
    const { data, error } = await this.sb.from('salas').select('*').eq('activa', true).order('nombre');
    if (error) throw error;
    return data as Sala[];
  }

  async traerPrecios(): Promise<Precio[]> {
    const { data, error } = await this.sb.from('precios').select('*').order('formato');
    if (error) throw error;
    return data as Precio[];
  }

  async traerProximasFunciones(): Promise<FuncionConDatos[]> {
    const { data, error } = await this.sb
      .from('funciones')
      .select('*, peliculas(titulo), salas(nombre)')
      .gte('inicio', new Date().toISOString())
      .order('inicio');
    if (error) throw error;
    return data as FuncionConDatos[];
  }


  async traerFuncionesDePelicula(peliculaId: number): Promise<FuncionConDatos[]> {
    const { data, error } = await this.sb
        .from('funciones')
        .select('*, peliculas(titulo), salas(nombre)')
        .eq('pelicula_id', peliculaId)
        .gte('inicio', new Date().toISOString())
        .order('inicio');
    if (error) throw error;
    return data as FuncionConDatos[];
  }


  async guardarPrecio(formato: string, precio: number) {
    const { error } = await this.sb.from('precios').update({ precio: precio }).eq('formato', formato);
    if (error) throw error;
  }

  async traerUnaFuncion(id: number): Promise<FuncionConDatos> {
  const { data, error } = await this.sb
    .from('funciones')
    .select('*, peliculas(titulo, restriccion_edad, fecha_estreno, precio_preventa), salas(nombre)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as FuncionConDatos;
  }

  async crearFuncion(datos: DatosFuncion) {
    const { error } = await this.sb.from('funciones').insert(datos);
    if (error) throw error;
  }

  async eliminarFuncion(id: number) {
    const { error } = await this.sb.from('funciones').delete().eq('id', id);
    if (error) throw error;
  }
}
