import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Auth } from '../auth';
import { SoloAdmin } from '../../directivas/solo-admin';

@Component({
  imports: [RouterLink, RouterLinkActive, SoloAdmin],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  auth = inject(Auth);
  private router = inject(Router);

  async salir() {
    if (!confirm('¿Seguro que querés salir?')) {
      return;
    }
    await this.auth.logout();
    this.router.navigate(['/cartelera']);
  }


  tieneRolAdmin(): boolean {
    const perfil = this.auth.perfil();
    return perfil?.rol === 'empleado' && !!perfil.rol_admin_id;
  }

  esPersonal(): boolean {
    const rol = this.auth.perfil()?.rol;
    return rol === 'empleado' || rol === 'admin';
  }
}