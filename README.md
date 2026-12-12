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

El layout público incluye navegación adaptable y páginas de tienda en `/services`, `/categories`, `/offers`, `/about`, `/blog` y `/contact`. El flujo de clientes y reservas está disponible en `/account/login`, `/account/register`, `/account/recovery`, `/account/profile`, `/cart`, `/checkout`, `/checkout/success/:reservationId` y `/checkout/failure`. El checkout agenda una cita presencial: solicita fecha y horario del servicio (no despacho ni dirección de entrega), completa nombre, correo y teléfono desde la sesión cuando el cliente ya inició sesión, y muestra en gris las horas ocupadas de la agenda REST. Solo los pagos confirmados ocupan horario, los servicios superpuestos se calculan por duración y una reserva cancelada libera su hora. Las reservas REST quedan pendientes de confirmación del estudio. En modo memoria, el registro, el inicio de sesión y las solicitudes son demostrativos; no se cobra ni se confirma un pago o una reserva. En modo REST, la sesión se conserva mediante una cookie JWT `HttpOnly` del backend y el carrito de clientes autenticados se guarda en H2, por lo que sobrevive al recargar. No uses credenciales reales en el flujo en memoria. El descuento del carrito es del 10%. Las URLs de redes sociales se pueden configurar con `VITE_INSTAGRAM_URL`, `VITE_FACEBOOK_URL` y `VITE_TIKTOK_URL`.

El catálogo de demostración contiene 12 servicios y promociones en `src/data`. En modo REST, los servicios, categorías, promociones, reservas, registro de clientes y mensajes de contacto se gestionan mediante contratos con el backend. El registro valida correo DUOC/Gmail, RUN, datos de domicilio y comunas de atención cercanas a La Florida; los mensajes de contacto también se guardan en H2. Para la pauta, la agenda compartida y sus horas ocupadas adaptan el requisito de productos/inventario al servicio de citas, sin administrar stock físico. El checkout envía identificadores de servicios y preferencias de cita; el backend calcula el total y Flow procesa el pago. La gestión administrativa de usuarios, operaciones y artículos sigue usando adaptadores en memoria.

El panel administrativo incluye dashboard, CRUD de servicios, categorías, usuarios y promociones, además de consultas de reservas/operaciones. Sus registros son de demostración en memoria; las operaciones provenientes del checkout también son solicitudes no confirmadas. El selector de rol en `/admin` permite visualizar los permisos de Administrador, Vendedor y Cliente: el vendedor solo consulta servicios y operaciones, y el cliente vuelve a la tienda y su perfil. Esta selección no es autenticación ni autorización real; el backend deberá validar permisos. Las estadísticas y montos no representan ventas ni pagos procesados. Las fotografías del formulario administrativo se especifican mediante una URL o ruta, no se cargan a un servidor.

## Capas y decisiones de datos

- `src/pages`, `src/components` y `src/layouts`: presentación y organización de tienda/admin.
- `src/routes`: mapa de rutas.
- `src/contexts` y `src/hooks`: estado del carrito y lógica reutilizable de React.
- `src/repositories`: adaptadores de datos en memoria y REST, desacoplados de la interfaz.
- `src/services`: selección centralizada de fuente de datos, cliente HTTP y contratos REST.
- `src/data` y `src/models`: ejemplos y estructura consistente de servicios.
- `tests/unit`: pruebas con Jasmine y Karma.

El repositorio en memoria es el adaptador usado por defecto. El checkout en memoria crea una solicitud local de demostración, sin cobro ni persistencia del carrito. Para guardar datos en H2 y habilitar REST, configura `VITE_DATA_SOURCE=rest`, `VITE_API_BASE_URL` y `VITE_API_WITH_CREDENTIALS=true` (ver `.env.example`), e inicia el backend. El backend usa H2 en archivo en `NailStudioBackend/data/nailstudio.mv.db`; no borres esa carpeta si quieres conservar los datos. `VITE_REST_MODULES` permite seleccionar módulos conectados; la configuración de ejemplo conecta servicios, categorías, promociones, reservas, autenticación, carrito y contacto, y deja los demás módulos en memoria. El checkout REST crea el pago Flow en backend; requiere que Flow y las URLs públicas estén configuradas allí. Los contratos implementados y las funciones pendientes están documentados en [API & Service Communication Contracts](./.github/modernize/assessment/engines/facts/api-service-contracts.md).

## Acceso con Google

Las páginas de inicio de sesión y registro usan Google Identity Services para abrir el selector de cuentas cuando se configura `VITE_GOOGLE_CLIENT_ID` con un OAuth Client ID de tipo Web. También debes registrar el origen local/desplegado como origen JavaScript autorizado en Google Cloud. En modo REST, la respuesta de Google se envía al backend para validación; el frontend no valida la credencial. No se guarda la credencial ni el JWT en almacenamiento del navegador.

## Publicar en GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` compila y publica el sitio en GitHub Pages después de cada push a `main`. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente de despliegue. La configuración de Vite usa `/NailStudio/` como base y `public/404.html` conserva las rutas de React Router al abrirlas directamente.

Configura `VITE_GOOGLE_CLIENT_ID` en **Settings → Secrets and variables → Actions → Variables** del repositorio; es un identificador público, no agregues el secreto OAuth. Tras el primer despliegue, autoriza `https://valentina0411005.github.io` como origen JavaScript en Google Cloud y agrega las cuentas que probarán el acceso a la lista de usuarios de prueba. El `.env.local` de desarrollo no se sube ni se usa en Actions.

Cuando el workflow termine correctamente, la página estará disponible en `https://valentina0411005.github.io/NailStudio/`. Los siguientes pushes a `main` actualizarán el sitio.

El backend expone una API REST bajo `/api/v1`; las rutas implementadas y las funciones que aún requieren desarrollo/acuerdo están en [API & Service Communication Contracts](./.github/modernize/assessment/engines/facts/api-service-contracts.md). El navegador debe comunicarse únicamente con la URL pública configurada, no con direcciones internas de microservicios.

No se usa `localStorage`, `sessionStorage` ni IndexedDB. En modo memoria, el carrito y las cuentas ficticias viven en memoria. En modo REST, los IDs del carrito se guardan en H2 vinculados al cliente autenticado y la cookie de sesión es `HttpOnly`; cerrar sesión elimina la cookie. Para producción con frontend y API en distintos sitios, configura HTTPS, `AUTH_COOKIE_SECURE=true` y `AUTH_COOKIE_SAME_SITE=None` en el backend, además de habilitar credenciales CORS solo para orígenes de frontend confiables.

Las pruebas unitarias corren con Jasmine y Karma sobre jsdom. No se utiliza Jest ni Vitest.
