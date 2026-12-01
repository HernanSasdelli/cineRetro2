import { Component, inject, OnInit, signal } from '@angular/core';

import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../../compartidos/auth';
import { Roles } from '../../roles/roles';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-panel',
  styleUrl: './panel.css',
  templateUrl: './panel.html',
})
export class Panel implements OnInit {
  auth = inject(Auth);
  private rolesService = inject(Roles);

  misSecciones = signal<string[]>([]);

  async ngOnInit() {
    if (!this.esAdmin()) {
      this.misSecciones.set(await this.rolesService.traerMisSecciones());
    }
  }

  esAdmin(): boolean {
    return this.auth.perfil()?.rol === 'admin';
  }

  puedeVer(seccion: string): boolean {
    return this.esAdmin() || this.misSecciones().includes(seccion);
  }
}