# NailStudio

Base frontend para NailStudio, construido con React, JavaScript, Vite y Bootstrap 5.

## Requisitos

- Node.js compatible con la versión instalada de Vite.
- npm.

## Comandos

```sh
npm install
npm run dev
npm run build
npm test
npm run lint
```

React Router DOM prepara `/` para la tienda pública y `/admin` como punto inicial del área administrativa.

El layout público incluye navegación adaptable y páginas de tienda en `/services`, `/categories`, `/offers`, `/about`, `/blog` y `/contact`. El flujo de clientes y reservas está disponible en `/account/login`, `/account/register`, `/account/recovery`, `/account/profile`, `/cart`, `/checkout`, `/checkout/success/:reservationId` y `/checkout/failure`. El checkout agenda una cita presencial: solicita fecha y horario del servicio (no despacho ni dirección de entrega), completa nombre, correo y teléfono desde la sesión cuando el cliente ya inició sesión, y muestra en gris las horas ocupadas de la agenda REST. Solo los pagos confirmados ocupan horario, los servicios superpuestos se calculan por duración y una reserva cancelada libera su hora. Las reservas REST quedan pendientes de confirmación del estudio. En modo memoria, el registro y el inicio de sesión son demostrativos, pero el checkout queda bloqueado: no se realizan cobros ni se crean reservas falsas. En modo REST, el pago se procesa con Flow, la sesión se conserva mediante una cookie JWT `HttpOnly` del backend y el carrito de clientes autenticados se guarda en la base de datos MySQL de NailStudio. El descuento del carrito es del 10%. Las URLs de redes sociales se pueden configurar con `VITE_INSTAGRAM_URL`, `VITE_FACEBOOK_URL` y `VITE_TIKTOK_URL`.

El catálogo de demostración contiene 12 servicios y promociones en `src/data`. En modo REST, los servicios, categorías, promociones, reservas, registro de clientes, mensajes de contacto, usuarios administrativos y operaciones se gestionan mediante contratos con el backend. El registro valida correo DUOC/Gmail, RUN, datos de domicilio y comunas de atención cercanas a La Florida; los mensajes de contacto también se guardan en la base de datos MySQL de NailStudio. Para la pauta, la agenda compartida y sus horas ocupadas adaptan el requisito de productos/inventario al servicio de citas, sin administrar stock físico. El checkout envía identificadores de servicios y preferencias de cita; el backend calcula el total y Flow procesa el pago. Las cuentas administradas, roles y reservas son persistentes; artículos y reportes continúan como demostración.

La recuperación de contraseña está en `/account/recovery`; el enlace de un solo uso lleva a `/account/reset-password` y vence a los 30 minutos. Funciona cuando el frontend está en modo REST y el backend tiene SMTP configurado. El modo memoria no envía correos ni cambia contraseñas.

El panel administrativo incluye dashboard, CRUD de servicios, categorías, usuarios y promociones, además de reservas/operaciones almacenadas en la base de datos MySQL de NailStudio. El rol del panel proviene de la sesión autenticada del backend; no existe selector visual de privilegios. El administrador gestiona usuarios y estados de reserva, mientras el vendedor solo consulta servicios y reservas. Para crear el primer administrador, configura su correo en `ADMIN_EMAILS`, registra una cuenta normal con ese correo e inicia sesión con la contraseña elegida; el backend le asigna el rol autorizado. Desde el panel se crean las cuentas restantes. Las estadísticas se calculan desde las reservas persistidas y los pagos solo cuentan como recibidos cuando Flow los confirma. Las fotografías del formulario administrativo se especifican mediante una URL o ruta, no se cargan a un servidor.

La recuperación de contraseña envía un enlace de un solo uso, válido por 30 minutos, cuando el frontend está en modo REST y el backend tiene SMTP configurado. El modo memoria no envía correos ni cambia contraseñas.

## Capas y decisiones de datos

- `src/pages`, `src/components` y `src/layouts`: presentación y organización de tienda/admin.
- `src/routes`: mapa de rutas.
- `src/contexts` y `src/hooks`: estado del carrito y lógica reutilizable de React.
- `src/repositories`: adaptadores de datos en memoria y REST, desacoplados de la interfaz.
- `src/services`: selección centralizada de fuente de datos, cliente HTTP y contratos REST.
- `src/data` y `src/models`: ejemplos y estructura consistente de servicios.
- `tests/unit`: pruebas con Jasmine y Karma.

`.env.example` configura REST para que las promociones del panel y la tienda compartan la base de datos y el checkout use Flow. La aplicación sin configuración explícita cae en modo memoria para explorar la interfaz, pero no permite crear solicitudes de pago de demostración. Copia `.env.example` a `.env.local`, inicia el backend con MySQL disponible y configura sus variables `SPRING_DATASOURCE_*`. No se reutiliza la base de ProStock ni se importan automáticamente datos de H2. `VITE_REST_MODULES` selecciona los módulos conectados. El checkout REST crea el pago Flow en el backend; requiere Flow configurado y URLs públicas accesibles. Los contratos implementados y las funciones pendientes están documentados en [API & Service Communication Contracts](./.github/modernize/assessment/engines/facts/api-service-contracts.md).

## Publicar en GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` compila y publica el sitio en GitHub Pages después de cada push a `main`. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente de despliegue. La configuración de Vite usa `/NailStudio/` como base y `public/404.html` conserva las rutas de React Router al abrirlas directamente.

Configura la variable de repositorio `VITE_API_BASE_URL` en **Settings → Secrets and variables → Actions → Variables** con la URL pública HTTPS del backend NailStudio. El workflow compila el frontend en modo REST; el despliegue falla si falta esa URL. Configura las credenciales de Flow y la URL pública del backend solo en el entorno del servidor, nunca en GitHub Pages ni en variables `VITE_*`. El `.env.local` de desarrollo no se sube ni se usa en Actions.

Cuando el workflow termine correctamente, la página estará disponible en `https://valentina0411005.github.io/NailStudio/`. Los siguientes pushes a `main` actualizarán el sitio.

El backend expone una API REST bajo `/api/v1`; las rutas implementadas y las funciones que aún requieren desarrollo/acuerdo están en [API & Service Communication Contracts](./.github/modernize/assessment/engines/facts/api-service-contracts.md). El navegador debe comunicarse únicamente con la URL pública configurada, no con direcciones internas de microservicios.

No se usa `localStorage`, `sessionStorage` ni IndexedDB. En modo memoria, el carrito y las cuentas ficticias viven en memoria. En modo REST, los IDs del carrito se guardan en MySQL vinculados al cliente autenticado y la cookie de sesión es `HttpOnly`; cerrar sesión elimina la cookie. Para producción con frontend y API en distintos sitios, configura HTTPS, `AUTH_COOKIE_SECURE=true` y `AUTH_COOKIE_SAME_SITE=None` en el backend, además de habilitar credenciales CORS solo para orígenes de frontend confiables.

Las pruebas unitarias corren con Jasmine y Karma sobre jsdom. No se utiliza Jest ni Vitest.
