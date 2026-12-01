# Cine Retro 2026: venta de entradas online

Aplicación web para un cine de clásicos: cartelera, compra de entradas y candy, cuenta del cliente y panel de administración.
Trabajo Práctico 1: Programación IV, UTN FRA, 2026.

**Demo:** https://cineretro2026.web.app

**Usuarios de prueba** (también disponibles como acceso rápido en el login):

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@cine.com | admin123 |
| Cliente | cliente@cine.com | cliente123 |
| Empleado | empleado@cine.com | Cine123 |


## Stack

- **Angular 22:** componentes standalone, signals, control flow (`@if`, `@for`), formularios reactivos, lazy loading.
- **Supabase:** autenticación, base de datos PostgreSQL, Row Level Security, funciones, triggers y Realtime.
- **Firebase Hosting:** despliegue.
- **PWA:** aplicación instalable (`ng add @angular/pwa`).

## Cómo correrlo localmente

1. `npm install`
2. Crear un proyecto en Supabase y ejecutar `supabase.sql` en el SQL Editor.
3. Completar `src/environments/environment.ts` con la URL y la publishable key del proyecto.
4. `ng serve -o`

## Arquitectura

```
src/app/
  pages/        pantallas con ruta: cartelera, compra, entrada, validar, login, registro,
                perfil, mis películas, proponer
  admin/        panel con rutas hijas: películas, funciones, precios, cupones, candy,
                informes, puntos, propuestas, roles, log
  peliculas/    modelo, servicio, tarjeta y detalle de película
  funciones/    modelo y servicio de salas, precios y funciones
  compras/      modelo y servicio de compras; hijos: mapa de butacas, elegir candy, usar crédito
  candy/  cupones/  resenas/  alertas/  lista-espera/  canjes/  propuestas/  roles/  informes/
                un modelo y un servicio por tema
  guards/  pipes/  directivas/  validadores/
  compartidos/  cliente de Supabase, sesión (Auth), navbar, notificaciones
```

- Cada ruta carga su componente recién cuando se visita, así un cliente nunca descarga el código del panel de administración.
- Los componentes solo manejan la vista; el acceso a datos está en los servicios.

## Decisiones técnicas

**Seguridad en tres capas**
1. **RLS y funciones en Supabase (seguridad real):** las policies definen quién puede leer o modificar cada tabla, y las operaciones importantes (comprar, cancelar, validar, canjear) son funciones de la base que validan todo. Aunque alguien llame a la API directamente, no puede saltear las reglas.
2. **Guards (control de navegación):** `conSesionGuard` exige sesión iniciada; `rolGuard` verifica el rol recibido por `data` de la ruta y, para el personal, las secciones de su rol.
3. **`@if` y directivas en los templates (visibilidad):** ocultan opciones que el usuario no puede usar.

**Autenticación**
- El servicio `Auth` expone el perfil con una signal.
- La sesión de Supabase se recupera de forma asíncrona. Los guards esperan la promesa `revisarSesion` antes de decidir, para que recargar la página en una ruta protegida no redirija al login.
- El perfil lo crea un trigger en la base de datos al registrarse el usuario. Así la creación es atómica: no puede existir un usuario sin perfil.
- La key del frontend es la publishable key de Supabase, pública por diseño. La seguridad la da la RLS.

**Modelo de datos**
- Géneros como relación N a N (`pelicula_genero`): una película puede tener varios.
- El formato (2D, 3D, 4D, 5D) y el idioma pertenecen a la función, no a la película.
- Las películas y las funciones no se borran si tienen ventas: se ocultan o se cancelan, porque el historial de compras no puede perderse.
- La superposición de funciones la controla la base (30 minutos entre funciones de la misma sala); el front prueba sala por sala.

**Interfaz**
- Estilo visual propio de "ticket impreso", con variables CSS (paleta, tipografías, espaciados) y sin librerías de componentes.
- Por pedido del cliente, no se usan calendarios ni listas con mucho scroll: días y horarios se eligen con botones.
- Pipes propios: `duracion`, `estrellas` y `filtrarPeliculas` (buscador por texto y género).
- Directivas propias: `*appSoloAdmin` (estructural) y `appDestacada` (de atributo, marca las más vendidas).

**Datos personales**
- El registro pide los datos solicitados por el cliente. El tipo de sangre es opcional por ser un dato de salud, considerado sensible por la Ley 25.326.

## Estado del proyecto

- [x] Registro, login y roles (cliente, empleado, admin)
- [x] Rutas protegidas por sesión y por rol
- [x] Cartelera con las 3 más vendidas, buscador y filtro por género
- [x] ABM de películas (alta, edición y baja lógica)
- [x] Funciones con asignación automática de sala y validación de horarios
- [x] Mapa de butacas en tiempo real (comunes, accesibles y VIP)
- [x] Compra, PDF y código QR
- [x] Validación de QR y código corto por empleados (entrada y candy)
- [x] Candy bar y combos
- [x] Cupones, puntos, canje de puntos y crédito por cancelación
- [x] Preventa, sección "Próximamente" y alertas
- [x] Reseñas y "Mis películas"
- [x] Reportes, exportación a PDF/Excel, gráficos y log de actividad
- [x] Propuestas de películas de los clientes
- [x] Roles configurables por sección del admin
- [x] Lista de espera para funciones agotadas
- [x] Cancelación de funciones por parte del cine

Detalle de los requerimientos y las decisiones: [REQUERIMIENTOS.md](REQUERIMIENTOS.md).

## Qué se usó que no se vio en clase

- **Supabase Realtime** para las butacas en tiempo real.
- **API `Notification` del navegador** para los avisos (lista de espera, estrenos, funciones canceladas). Funciona con la página abierta; el push con la app cerrada necesita un servidor que lo envíe.
- **`qrcode`** para generar el QR, y la impresión del navegador para los PDF.

## Mejoras pendientes

- **Lista de espera:** los 15 minutos son de prioridad de aviso; la butaca no queda bloqueada para el avisado.
- **Funciones canceladas:** siguen ocupando su horario en la sala.
- **Compradores sin cuenta:** si el cine cancela la función no se les puede dar crédito; habría que contactarlos por mail.
- **Manejo de errores repetido:** el `try / catch` con la señal de error está copiado en casi todas las pantallas. Se podría resolver en un solo lugar.
- **Paginación en las tablas del panel:** las tablas traen todo; con muchos datos conviene traer de a páginas.