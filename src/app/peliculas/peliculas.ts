import { Injectable, inject } from '@angular/core';
import { Supabase } from '../compartidos/supabase';
import { Pelicula, DatosPelicula, Genero } from './pelicula';

@Injectable({ providedIn: 'root' })
export class Peliculas {
  private sb = inject(Supabase).cliente;

  async traerPeliculas(): Promise<Pelicula[]> {
    const { data, error } = await this.sb
      .from('peliculas')
      .select('*, generos(id, nombre)')
      .eq('activa', true)
      .order('titulo');
    if (error) throw error;
    return data as Pelicula[];
  }

  async traerUnaPelicula(id: number): Promise<Pelicula> {
    const { data, error } = await this.sb
      .from('peliculas')
      .select('*, generos(id, nombre)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as Pelicula;
  }

  async traerTodasLasPeliculas(): Promise<Pelicula[]> {
    const { data, error } = await this.sb
      .from('peliculas')
      .select('*, generos(id, nombre)')
      .order('titulo');
    if (error) throw error;
    return data as Pelicula[];
  }

  async cambiarVisibilidad(id: number, activa: boolean) {
    const { error } = await this.sb.from('peliculas').update({ activa: activa }).eq('id', id);
    if (error) throw error;
  }

  async traerGeneros(): Promise<Genero[]> {
    const { data, error } = await this.sb.from('generos').select('*').order('nombre');
    if (error) throw error;
    return data as Genero[];
  }

  async crearPelicula(datos: DatosPelicula, generoIds: number[]) {
    const { data, error } = await this.sb.from('peliculas').insert(datos).select('id').single();
    if (error) throw error;
    await this.guardarGeneros(data.id, generoIds);
  }

  async editarPelicula(id: number, datos: DatosPelicula, generoIds: number[]) {
    const { error } = await this.sb.from('peliculas').update(datos).eq('id', id);
    if (error) throw error;
    const { error: errorBorrar } = await this.sb.from('pelicula_genero').delete().eq('pelicula_id', id);
    if (errorBorrar) throw errorBorrar;
    await this.guardarGeneros(id, generoIds);
  }

  async guardarGeneros(peliculaId: number, generoIds: number[]) {
    const filas = [];
    for (const generoId of generoIds) {
      filas.push({ pelicula_id: peliculaId, genero_id: generoId });
    }
    const { error } = await this.sb.from('pelicula_genero').insert(filas);
    if (error) throw error;
  }

  async traerIdsMasVendidas(): Promise<number[]> {
    const { data, error } = await this.sb.rpc('mas_vendidas');
    if (error) throw error;
    return data as number[];
  }

  calcularInicioPreventa(pelicula: Pelicula): Date {
    const inicio = new Date(pelicula.fecha_estreno + 'T00:00');
    inicio.setDate(inicio.getDate() - 7);
    return inicio;
  }

  calcularEstado(pelicula: Pelicula): 'cartelera' | 'preventa' | 'proximamente' {
    if (!pelicula.fecha_estreno) {
      return 'cartelera';
    }
    const hoy = new Date();
    if (new Date(pelicula.fecha_estreno + 'T00:00') <= hoy) {
      return 'cartelera';
    }
    if (pelicula.tiene_preventa && this.calcularInicioPreventa(pelicula) <= hoy) {
      return 'preventa';
    }
    return 'proximamente';
  }
}