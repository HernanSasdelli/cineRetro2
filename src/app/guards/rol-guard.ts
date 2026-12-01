import { CanActivateFn,Router } from '@angular/router';
import { Auth } from '../compartidos/auth';
import { inject } from '@angular/core';
import { Roles } from '../roles/roles';


export const rolGuard: CanActivateFn =async (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const rolesService = inject(Roles);

  await auth.revisarSesion;

  const rolesPermitidos = route.data['roles'];
  const rol = auth.perfil()?.rol;

  if (rol && rolesPermitidos.includes(rol)) {
    return true;
  }

  if (!auth.perfil()?.rol_admin_id) {
    router.navigate(['/cartelera']);
    return false;
  }

  const seccion = route.routeConfig?.path?.split('/')[0];
  const misSecciones = await rolesService.traerMisSecciones();
  if (seccion && misSecciones.includes(seccion)) {
    return true;
  }
  if (misSecciones.length > 0) {
    router.navigate(['/admin', misSecciones[0]]);
    return false;
  }
  router.navigate(['/cartelera']);
  return false;
};