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

El layout público incluye navegación adaptable y páginas de tienda en `/services`, `/categories`, `/offers`, `/about`, `/blog` y `/contact`. El flujo de clientes y reservas está preparado como demostración local en `/account/login`, `/account/register`, `/account/recovery`, `/account/profile`, `/cart`, `/checkout`, `/checkout/success/:reservationId` y `/checkout/failure`. En el modo de datos en memoria se pueden crear cuentas ficticias e iniciar/cerrar sesión durante la ejecución; los datos y la contraseña de prueba solo viven en memoria y se pierden al recargar o cerrar la aplicación. No uses credenciales reales. No hay autenticación real, envío a backend, disponibilidad confirmada ni cobros. El descuento del carrito es solo un ejemplo del 10%. Las URLs de redes sociales se pueden configurar con `VITE_INSTAGRAM_URL`, `VITE_FACEBOOK_URL` y `VITE_TIKTOK_URL`.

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

La lista de entidades, operaciones y decisiones que deben acordarse con backend está en [API & Service Communication Contracts](./.github/modernize/assessment/engines/facts/api-service-contracts.md). El backend debe exponer una API estable para el frontend; el navegador no debe conocer direcciones internas de microservicios.

No se usa `localStorage`, `sessionStorage` ni IndexedDB. El carrito, las cuentas ficticias y la sesión de prueba existen solo en memoria; la contraseña de prueba no se devuelve en perfiles y se pierde al recargar o cerrar la aplicación. No uses credenciales reales. No se persisten tokens.

Las pruebas unitarias corren con Jasmine y Karma sobre jsdom. No se utiliza Jest ni Vitest.
