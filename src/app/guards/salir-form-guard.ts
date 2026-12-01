import { CanDeactivateFn } from '@angular/router';
import { FormGroup } from '@angular/forms';

export interface FormularioConGuardado {
  form: FormGroup;
  guardado: boolean;
}

export const salirFormGuard: CanDeactivateFn<FormularioConGuardado> = (component) => {//cargo mas 
  if (component.form.dirty && !component.guardado) {
    return confirm('Tenés datos sin guardar. ¿Seguro que querés salir?');
  }
  return true;
};