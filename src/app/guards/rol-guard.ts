import { CanActivateFn,Router } from '@angular/router';
import { Auth } from '../compartidos/auth';
import { inject } from '@angular/core';


export const rolGuard: CanActivateFn =async (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  await auth.revisarSesion;

  const rolesPermitidos = route.data['roles'];
  const rol = auth.perfil()?.rol;

  if (rol && rolesPermitidos.includes(rol)) {
    return true;
  }
  router.navigate(['/cartelera']);
  return false;
};