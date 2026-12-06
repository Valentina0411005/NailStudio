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

El layout público incluye navegación adaptable y páginas de tienda en `/services`, `/categories`, `/offers`, `/about`, `/blog` y `/contact`. El flujo de clientes y reservas está disponible en `/account/login`, `/account/register`, `/account/recovery`, `/account/profile`, `/cart`, `/checkout`, `/checkout/success/:reservationId` y `/checkout/failure`. El registro y el inicio de sesión manual usan el repositorio en memoria; la sesión se pierde al recargar o cerrar la aplicación. El inicio con Google usa Google Identity Services cuando se configura su OAuth Client ID, pero no crea una sesión de NailStudio hasta que el backend implemente el contrato de autenticación. No uses credenciales reales en el flujo en memoria. El descuento del carrito es del 10%. Las URLs de redes sociales se pueden configurar con `VITE_INSTAGRAM_URL`, `VITE_FACEBOOK_URL` y `VITE_TIKTOK_URL`.

El catálogo contiene 12 servicios y promociones con precios y duraciones demostrativos en `src/data`. Se cargan a través de repositorios en memoria. Los formularios de contacto y reserva solo registran datos de demostración en memoria. Los formularios de cuenta validan los campos localmente, pero no crean cuentas, autentican ni transmiten contraseñas.

El panel administrativo incluye dashboard, CRUD de servicios, categorías, usuarios y promociones, además de consultas de reservas/operaciones. Sus registros son de demostración en memoria; las operaciones provenientes del checkout también son solicitudes no confirmadas. El selector de rol en `/admin` permite visualizar los permisos de Administrador, Vendedor y Cliente: el vendedor solo consulta servicios y operaciones, y el cliente vuelve a la tienda y su perfil. Esta selección no es autenticación ni autorización real; el backend deberá validar permisos. Las estadísticas y montos no representan ventas ni pagos procesados. Las fotografías del formulario administrativo se especifican mediante una URL o ruta, no se cargan a un servidor.

## Capas y decisiones de datos

- `src/pages`, `src/components` y `src/layouts`: presentación y organización de tienda/admin.
- `src/routes`: mapa de rutas.
- `src/contexts` y `src/hooks`: estado del carrito y lógica reutilizable de React.
- `src/repositories`: adaptadores de datos en memoria y REST, desacoplados de la interfaz.
- `src/services`: selección centralizada de fuente de datos, cliente HTTP y contratos API pendientes de acuerdo.
- `src/data` y `src/models`: ejemplos y estructura consistente de servicios.
- `tests/unit`: pruebas con Jasmine y Karma.

El repositorio en memoria es el adaptador usado por defecto. Selecciona la fuente con `VITE_DATA_SOURCE=memory` o `VITE_DATA_SOURCE=rest` y configura la URL base con `VITE_API_BASE_URL` (ver `.env.example`). En modo REST cada operación requiere su contrato acordado en `src/services/apiContracts.js`; si falta, se informa explícitamente y no se simula una respuesta. Los módulos futuros de autenticación, disponibilidad, pagos y reportes están preparados como adaptadores, pero no se conectan ni procesan pagos sin contrato.

## Acceso con Google

Las páginas de inicio de sesión y registro usan Google Identity Services para abrir el selector de cuentas cuando se configura `VITE_GOOGLE_CLIENT_ID` con un OAuth Client ID de tipo Web. También debes registrar el origen local/desplegado como origen JavaScript autorizado en Google Cloud. La respuesta de Google se entrega en memoria a `authRepository.continueWithGoogle`; no se guarda en almacenamiento del navegador. La sesión solo podrá completarse cuando el backend acuerde y configure el contrato correspondiente en `src/services/apiContracts.js`. El backend debe validar la credencial de Google; el frontend no valida tokens ni inventa endpoints.

## Publicar en GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` compila y publica el sitio en GitHub Pages después de cada push a `main`. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente de despliegue. La configuración de Vite usa `/NailStudio/` como base y `public/404.html` conserva las rutas de React Router al abrirlas directamente.

Configura `VITE_GOOGLE_CLIENT_ID` en **Settings → Secrets and variables → Actions → Variables** del repositorio; es un identificador público, no agregues el secreto OAuth. Tras el primer despliegue, autoriza `https://valentina0411005.github.io` como origen JavaScript en Google Cloud y agrega las cuentas que probarán el acceso a la lista de usuarios de prueba. El `.env.local` de desarrollo no se sube ni se usa en Actions.

Cuando el workflow termine correctamente, la página estará disponible en `https://valentina0411005.github.io/NailStudio/`. Los siguientes pushes a `main` actualizarán el sitio.

La lista de entidades, operaciones y decisiones que deben acordarse con backend está en [API & Service Communication Contracts](./.github/modernize/assessment/engines/facts/api-service-contracts.md). El backend debe exponer una API estable para el frontend; el navegador no debe conocer direcciones internas de microservicios.

No se usa `localStorage`, `sessionStorage` ni IndexedDB. El carrito, las cuentas ficticias y la sesión de prueba existen solo en memoria; la contraseña de prueba no se devuelve en perfiles y se pierde al recargar o cerrar la aplicación. No uses credenciales reales. No se persisten tokens.

Las pruebas unitarias corren con Jasmine y Karma sobre jsdom. No se utiliza Jest ni Vitest.
