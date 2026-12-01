# Documento de requerimientos: Sistema de venta de entradas de cine

**Fuente:** intercambio de mails con el cliente (01/01/2020 al 10/03/2020).
**Alcance:** un único edificio con varias salas; venta online de entradas y productos del candy bar, con panel de administración y validación por parte de empleados.

---

## 0. Lectura de los mails

Lo más importante de cada mail, en el orden en que llegaron.

- **01/01:** el cine quiere su propia página para vender entradas. Un edificio con varias salas, todas iguales (20 filas, 4 + 20 + 4 butacas). La compra genera un PDF con un QR. El cine quiere controlar todo: qué películas se ven, horarios, formato e idioma. Entre funciones de una sala, media hora. Registro con datos raros (sangre, ojos, vacaciones). Cupón de 20% en la primera compra; se puede comprar sin cuenta.
- **16/01:** reseñas con estrellas y comentario, visibles antes de comprar, con promedio. Las 3 más vendidas primero. Buscador con filtro por género (una película puede tener varios).
- **30/01:** el cupón de primera compra tiene que ser configurable, y quieren cupones para mayores de 50. Candy bar: productos en categorías, comprados con la entrada y retirados con el mismo QR. El mapa del cine todavía no está aprobado.
- **06/02:** un usuario admin que controle todo y usuarios para que los empleados validen QR (sala y candy), con código a mano por si falla el lector. Un QR usado no sirve más. La sala se asigna sola y nunca se pisan dos funciones.
- **12/02:** restricción de edad (+13, +18): los menores no compran y la entrada aclara que va un adulto. Se quitan las filas J y K para hacer una fila accesible (2, 10 y 2). Butacas en tiempo real.
- **28/02:** interfaces fáciles para clientes y empleados. Nada de calendarios ni scroll para fechas y horas. Reporte de facturación por día y entradas vendidas.
- **03/03:** puntos: 1 por peso, canjeables por entradas o candy, con costo configurable. Puntos e historial de canjes en el perfil, no transferibles. Combos de entrada + pochoclos + bebida a precio fijo, destacados en la compra.
- **08/03:** sección "Próximamente" con alerta para avisar cuando salga a la venta. Preventa 7 días antes del estreno con precio especial, por película. "Mis películas" con pósters, fechas y la calificación propia.
- **10/03:** cancelar hasta 2 h antes, devuelto como crédito y usable al pagar. Butacas VIP en R, S y T, más caras y bien marcadas antes de pagar. Exportar el reporte a PDF y Excel, gráficos de las más vistas por semana y mes y del candy más vendido. Log de actividad: quién hizo qué y cuándo.
- **RPP (10/03, puntos agregados):** propuestas de películas de los clientes, una a la vez; el admin las acepta o rechaza, y al aceptar va a crear la película. Roles configurables que dan acceso a partes del admin. Lista de espera para funciones agotadas, con aviso al primero y 15 minutos para comprar. Cancelación de funciones por el cine: todo a crédito, butacas liberadas, aviso a cada comprador y opción de reubicarse; todo o nada.

---

## 1. Roles

| Rol | Descripción | Puede |
|---|---|---|
| Anónimo | Visitante sin cuenta | Ver cartelera, próximamente y reseñas; comprar entradas y productos |
| Cliente registrado | Usuario con cuenta | Todo lo del anónimo + cupones, puntos, crédito, reseñas, alertas, "Mis películas", cancelar compras |
| Empleado | Personal del cine | Validar QR (sala y candy bar) escaneando o ingresando el código a mano. Con un rol asignado, además, las secciones del admin que ese rol habilite |
| Administrador | Gestión del cine | Gestionar películas, funciones, salas, butacas, productos, combos, cupones, recompensas, preventa; ver reportes y log |

---

## 2. Requerimientos funcionales

### 2.1 Usuarios y registro
- **RF-01** Registro con: email, nombre, apellido, fecha de nacimiento, tipo de sangre, color de ojos y días de vacaciones por año.
- **RF-02** Inicio y cierre de sesión. Cada usuario tiene un rol (cliente, empleado, admin).
- **RF-03** La compra puede hacerse sin registrarse (anónimo).
- **RF-04** Beneficio por registrarse: cupón de descuento en la primera compra.

### 2.2 Películas
- **RF-05** Cada película tiene nombre, duración, imagen, sinopsis, uno o más géneros y restricción de edad (ninguna, +13 o +18).
- **RF-06** El admin decide qué películas aparecen en la página.
- **RF-07** La página principal muestra primero las 3 películas más vendidas.
- **RF-08** El listado de películas tiene buscador por nombre y filtro por género.
- **RF-09** Sección "Próximamente" con los estrenos de las próximas semanas.
- **RF-10** Los usuarios pueden activar una alerta para ser notificados cuando se abra la venta de una película de "Próximamente".

### 2.3 Salas y butacas
- **RF-11** Todas las salas tienen la misma distribución (ver sección 4.1).
- **RF-12** Butacas accesibles (fila J) y VIP (filas R, S y T) se distinguen visualmente de las comunes.
- **RF-13** Las butacas VIP tienen un precio mayor, y el usuario debe saber claramente que está comprando una butaca VIP antes de pagar.
- **RF-14** El mapa de butacas se actualiza en tiempo real: el usuario ve las butacas ocupadas por otras compras mientras elige.

### 2.4 Funciones
- **RF-15** Cada función tiene película, fecha y hora, formato (2D, 3D, 4D, 5D) e idioma (castellano o subtitulada).
- **RF-16** Entre el fin de una función y el inicio de la siguiente en la misma sala deben pasar al menos 30 minutos.
- **RF-17** Nunca puede haber dos funciones en la misma sala al mismo tiempo.
- **RF-18** El admin carga la película, los días y el horario (ej.: lunes, martes y viernes a las 18 h) y el sistema asigna la sala automáticamente.

### 2.5 Compra
- **RF-19** El usuario elige función, butacas y opcionalmente productos del candy bar o combos.
- **RF-20** Los combos (entrada + pochoclos + bebida a precio fijo) aparecen destacados en la página de compra.
- **RF-21** Al finalizar se genera un PDF con los datos de la compra y un QR.
- **RF-22** El mismo QR sirve para ingresar a la sala y para retirar los productos del candy bar.
- **RF-23** Las películas con restricción de edad: un usuario registrado menor a la edad requerida no puede comprar. Toda entrada de esas películas indica que debe asistir un adulto.

### 2.6 Descuentos, puntos y crédito
- **RF-24** El porcentaje del cupón de primera compra es configurable por el admin.
- **RF-25** El admin puede crear cupones exclusivos para usuarios mayores de 50 años.
- **RF-26** Programa de fidelización: el usuario registrado gana 1 punto por cada peso gastado.
- **RF-27** Los puntos se canjean por entradas o productos del candy bar; el admin configura el costo en puntos de cada recompensa.
- **RF-28** El perfil muestra los puntos acumulados y el historial de canjes. Los puntos no son transferibles.
- **RF-29** El usuario puede cancelar una compra hasta 2 horas antes de la función. No se devuelve dinero: se acredita saldo en la cuenta.
- **RF-30** El crédito se ve en el perfil y puede combinarse con otros medios de pago.

### 2.7 Preventa
- **RF-31** Por película, el admin puede abrir la venta 7 días antes del estreno con un precio especial de preventa.
- **RF-32** Pasada la fecha de preventa, el precio vuelve al normal.

### 2.8 Reseñas e historial
- **RF-33** Los usuarios califican películas con estrellas y dejan un comentario corto.
- **RF-34** Las reseñas y el promedio de puntuación se ven antes de comprar.
- **RF-35** Sección "Mis películas": historial visual con póster, fecha y la calificación propia.

### 2.9 Validación (empleados)
- **RF-36** El empleado escanea el QR o ingresa el código a mano.
- **RF-37** Una vez validada la entrada, ese QR ya no sirve para entrar. Una vez entregada la comida, ya no sirve para retirarla.

### 2.10 Administración y reportes
- **RF-38** ABM de películas, funciones, productos, categorías de productos, combos, cupones y recompensas.
- **RF-39** Reporte de facturación por día y cantidad de entradas vendidas.
- **RF-40** Exportación del reporte de facturación a PDF y a Excel.
- **RF-41** Gráficos: películas más vistas por semana y por mes; producto del candy bar más vendido.
- **RF-42** Log de actividad con fecha y hora: quién creó cada función, quién modificó precios, quién validó cada QR.

### 2.11 Puntos agregados (RPP)
- **RF-43** El cliente propone una película que no está en cartelera (título, descripción y por qué). Una propuesta pendiente a la vez.
- **RF-44** El admin ve las propuestas y las acepta o rechaza. Al aceptar va a la pantalla de crear película con los datos enviados.
- **RF-45** El admin crea roles que dan acceso a ciertas secciones del admin (ejemplo: solo reportes) y se los asigna a un usuario.
- **RF-46** Si una función se agota, los usuarios registrados se anotan en una lista de espera.
- **RF-47** Si se liberan butacas, se avisa al primero de la lista, que tiene 15 minutos para comprar antes de que se avise al siguiente.
- **RF-48** El usuario ve en su perfil en qué listas de espera está y en qué posición. El admin ve cuánta gente espera por función.
- **RF-49** El admin puede cancelar una función completa: todo lo vendido (entradas y candy) pasa a crédito, se liberan las butacas, cada comprador recibe un aviso y se le ofrece elegir otra función de la misma película. O se hace todo o no se hace nada.

---

## 3. Requerimientos no funcionales

- **RNF-01** Estilo visual único y propio.
- **RNF-02** Interfaces fáciles de usar para clientes y empleados.
- **RNF-03** Ingreso de fechas y horas sin calendarios ni listas con mucho scroll.
- **RNF-04** Aplicación instalable (PWA).
- **RNF-05** Desplegada con URL pública; código en GitHub.
- **RNF-06** Tecnologías: Angular + Supabase (autenticación, base de datos, tiempo real).
- **RNF-07** La seguridad de los datos se aplica en el servidor (políticas RLS), no solo en la interfaz.

---

## 4. Ambigüedades detectadas y decisiones tomadas

### 4.1 Distribución de butacas
**Problema:** el primer mail dice 20 filas con letras y bloques de 4, 20 y 4 butacas (28 por fila). Después se quitan las filas J y K para dejar una fila accesible con 2, 10 y 2 butacas, pero más adelante se habla de "filas J y K adaptadas".

**Decisión:**
- Las filas se nombran **A a T**. La **K se quita** y la **J queda como fila accesible** con 2 + 10 + 2 = 14 butacas, como dice el mail del 12/02.
- **R, S y T son VIP** (28 butacas cada una, 50% más caras).
- Total por sala: 18 filas × 28 + 14 = **518 butacas**.

### 4.2 Mapa del cine
El cliente lo menciona pero aclara que **no tiene luz verde**. **Queda fuera de alcance.**

### 4.3 Datos del registro
Tipo de sangre, color de ojos y días de vacaciones no tienen relación con el negocio, y el tipo de sangre es un **dato sensible de salud** según la Ley 25.326 de Protección de Datos Personales. **Decisión:** se recolectan porque el cliente los pide, pero el tipo de sangre es **opcional**. Se recomienda al cliente revisar este punto.

### 4.4 Pago
El cliente no especifica medio de pago ni pasarela. **Decisión:** el pago se **simula** (se registra la compra como pagada). Integrar una pasarela real queda fuera de alcance.

### 4.5 Precios
No se define cómo se calcula el precio de una entrada. **Decisión:** precio base configurable por formato (2D, 3D, 4D, 5D), recargo VIP configurable y precio de preventa por película.

### 4.6 Restricción de edad en compras anónimas
Solo se puede verificar la edad de usuarios registrados. **Decisión:** los registrados menores no pueden comprar; el comprador anónimo debe confirmar que asistirá un adulto, y la entrada lo indica. El control final se hace en la puerta.

### 4.7 Cupones
- Primera compra y mayores de 50 usan el mismo mecanismo de cupón con condiciones (primera compra, edad mínima).
- **Un cupón por compra.** Los cupones requieren estar registrado (hace falta conocer la edad y el historial).
- La edad para el cupón de +50 se calcula al momento de la compra.

### 4.8 Orden de aplicación de descuentos
No está definido. **Decisión:**
1. Precio base (preventa si corresponde, recargo VIP).
2. Combos a precio fijo: cada combo incluye una entrada, que se descuenta del total de entradas (el cupón no se aplica a los combos ni al candy).
3. Cupón porcentual sobre el resto.
4. Crédito en cuenta como medio de pago; el resto se paga por otro medio.

El canje de puntos va por separado: se hace desde el perfil y genera un código (voucher) que se presenta en el cine.

Los puntos se ganan sobre el **dinero efectivamente pagado** (no sobre crédito ni canjes), para que no se generen puntos de forma circular.

### 4.9 Cancelaciones
Se acredita lo pagado (incluido el crédito usado). Se liberan las butacas, se descuentan los puntos ganados por esa compra y el cupón usado **no** se restituye. No se puede cancelar una compra ya validada.

### 4.10 QR y validación
El QR es **uno por compra** y tiene dos estados independientes: entrada validada y candy entregado. Validar uno no invalida el otro. Si no hay productos, el candy bar lo rechaza.

### 4.11 Asignación automática de salas para varios días
**Decisión:** para cada fecha pedida, el sistema busca una sala libre respetando la duración + 30 minutos, priorizando la misma sala en todos los días. Si alguna fecha no tiene sala disponible, se informa al admin y esa fecha no se crea.

### 4.12 Top 3 más vendidas
**Decisión:** se calcula por entradas vendidas en los últimos 30 días, para que refleje la cartelera actual.

### 4.13 Reseñas y "Mis películas"
Solo usuarios registrados, una reseña por película y solo de películas cuya función ya pasó. "Mis películas" separa las compras en próximas, vistas, canceladas y listas de espera.

### 4.14 Alertas y avisos
Las alertas de "Próximamente", la lista de espera y las funciones canceladas avisan con un cartel en la cartelera y una notificación del navegador (con la página abierta). El push con la aplicación cerrada necesita un servidor y queda como mejora.

### 4.15 Formato e idioma
Se asignan a la **función**, no a la película: la misma película puede darse en 2D castellano y en 3D subtitulada.

### 4.16 Lista de espera
Los 15 minutos son de prioridad: se avisa al primero y, si no compra en ese tiempo o sale de la lista, se avisa al siguiente. La butaca no queda bloqueada.

### 4.17 Cancelación de funciones por el cine
Las funciones con ventas no se borran, se marcan como canceladas. A los compradores sin cuenta no se les puede acreditar saldo: el cine los contacta por el mail de la compra.

### 4.18 Usuarios del personal
Los empleados se registran como cualquier usuario y el admin les asigna un rol. No se crean usuarios desde el panel porque requeriría la clave de servicio de Supabase en el front.

---

## 5. Fuera de alcance
- Mapa del cine (sin aprobación del cliente).
- Pasarela de pago real.
- Devolución de dinero (el cliente pidió explícitamente solo crédito).
- Transferencia de puntos entre usuarios (prohibida por el cliente).

---

## 6. Plan de construcción
El TP se rehízo desde cero. Del modelo anterior se tomó lo que ya funcionaba (la base de datos en Supabase y la lógica de compra) y se corrigió o se llevó a algo más simple de entender y explicar, siguiendo lo visto en clase. Se construyó en este orden:

1. Registro, login, roles y rutas protegidas.
2. Películas, géneros y cartelera.
3. Funciones con asignación automática de sala, precios y cupones.
4. Mapa de butacas, compra, PDF y QR.
5. Validación por empleados.
6. Perfil con crédito y puntos, "Mis películas", cancelaciones y reseñas.
7. Buscador, candy y combos.
8. Próximamente, preventa y alertas.
9. Butacas en tiempo real.
10. Reportes, exportaciones, gráficos y log.
11. Canje de puntos.
12. Puntos del RPP: cancelación de funciones, propuestas, lista de espera y roles.