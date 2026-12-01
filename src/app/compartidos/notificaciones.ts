import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Notificaciones {
  async pedirPermiso() {
    if (!('Notification' in window)) {
      return;
    }
    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }

  mostrarNotificacion(titulo: string, texto: string) {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }
    new Notification(titulo, { body: texto, icon: '/favicon.ico' });
  }
}