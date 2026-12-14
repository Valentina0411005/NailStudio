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

El layout público incluye navegación adaptable y páginas de tienda en `/services`, `/categories`, `/offers`, `/about`, `/blog` y `/contact`. El flujo de clientes y reservas está disponible en `/account/login`, `/account/register`, `/account/recovery`, `/account/profile`, `/cart` y `/checkout`.

## Conectar el backend

El frontend se integra con [Javy25/backendNailStudio](https://github.com/Javy25/backendNailStudio), que usa Spring Boot, Java 21 y MySQL. Para trabajar localmente:

1. Configura y ejecuta el backend siguiendo sus instrucciones, incluyendo MySQL, la clave JWT y las credenciales de Mercado Pago/correo que necesites.
2. Copia `.env.example` a `.env.local` y configura:

   ```env
   VITE_DATA_SOURCE=rest
   VITE_API_BASE_URL=http://localhost:8080/api/v1
   VITE_API_WITH_CREDENTIALS=true
   ```

3. Ejecuta `npm run dev` y abre `http://localhost:5173`.

El modo REST conecta catálogo, categorías, registro/sesión, recuperación de contraseña, carrito autenticado, contacto, promociones, agenda de reservas y el checkout de Mercado Pago Checkout Pro. El backend debe crear la preferencia de pago y devolver la URL de Checkout Pro (`checkoutUrl` o `init_point`) junto con el identificador de la reserva. Configura las URLs de retorno y notificaciones/webhooks para actualizar el estado de pago desde el backend. La cookie de sesión se envía con credenciales; no almacenes tokens ni secretos del backend en el frontend. El modo predeterminado sigue siendo `memory` para permitir ejecutar el diseño sin servidor.

El backend no implementa autenticación con Google, reseñas ni artículos; esas funciones no se simulan como persistentes en modo REST. Tampoco mantiene cupos de inventario por servicio: valida horarios de atención y duración para evitar reservas superpuestas. Las credenciales de Mercado Pago, correo y base de datos se configuran solo en el backend.

Las URLs de redes sociales se pueden configurar con `VITE_INSTAGRAM_URL`, `VITE_FACEBOOK_URL` y `VITE_TIKTOK_URL`.

El panel administrativo está disponible en `/admin` e incluye dashboard, CRUD de servicios, categorías, usuarios y promociones, consultas de reservas/operaciones y mensajes recibidos desde el formulario de contacto. En modo REST, el panel verifica la sesión y el rol devuelto por el backend; no compartas credenciales por el chat ni se guardan en el frontend. El dashboard muestra las próximas horas reservadas y las ventas del mes a partir de pagos con estado `Pagado`, usando la fecha de creación de la reserva porque el backend no expone una fecha de pago separada. El modo memoria es solo una demostración. Las fotografías del formulario administrativo se especifican mediante una URL o ruta, no se cargan a un servidor.

Para dar acceso administrativo real, configura el correo de la cuenta en `ADMIN_EMAILS` en el backend antes de iniciar sesión y reinicia el backend. La ruta `/admin` usa la sesión `HttpOnly` existente y el rol que valida el backend; el selector de roles solo aparece en modo memoria.

## Capas y decisiones de datos

- `src/pages`, `src/components` y `src/layouts`: presentación y organización de tienda/admin.
- `src/routes`: mapa de rutas.
- `src/contexts` y `src/hooks`: estado del carrito y lógica reutilizable de React.
- `src/repositories`: adaptadores de datos en memoria y REST, desacoplados de la interfaz.
- `src/services`: selección centralizada de fuente de datos, cliente HTTP y contratos API.
- `src/data` y `src/models`: ejemplos y estructura consistente de servicios.
- `tests/unit`: pruebas con Jasmine y Karma.

El repositorio en memoria es el adaptador usado por defecto. Selecciona la fuente con `VITE_DATA_SOURCE=memory` o `VITE_DATA_SOURCE=rest` y configura la URL base con `VITE_API_BASE_URL` (ver `.env.example`). Las operaciones aún no soportadas por la API se informan explícitamente; no se presenta una respuesta de demostración como si se hubiera guardado en el backend.

## Acceso con Google

El inicio con Google se muestra solo en modo memoria. El backend actual no ofrece autenticación con Google; por eso la opción no aparece en modo REST.

## Publicar en Vercel

El dominio principal de la tienda es `https://nailstudio-tienda.vercel.app`. El proyecto se construye con Vite (`npm run build`) y publica la carpeta `dist`; Vercel puede desplegarlo automáticamente al recibir cambios en la rama conectada.

En **Vercel → Project Settings → Environment Variables**, configura para Production:

```env
VITE_DATA_SOURCE=rest
VITE_API_BASE_URL=https://backendnailstudio.onrender.com/api/v1
VITE_API_WITH_CREDENTIALS=true
```

Estas variables no son secretos. Las credenciales de base de datos, Flow, JWT y correo pertenecen únicamente al backend y nunca deben agregarse a Vercel ni al frontend. El dominio de Vercel está permitido por CORS en el backend. Las rutas de React Router, como `/account/profile` y `/admin`, se sirven desde la aplicación.

Los workflows `.github/workflows/deploy-pages.yml` y `.github/workflows/main.yml` son despliegues heredados de GitHub Pages y no publican en el dominio de Vercel. El despliegue de producción se administra desde la integración de Vercel.

La lista de entidades, operaciones y decisiones que deben acordarse con backend está en [API & Service Communication Contracts](./.github/modernize/assessment/engines/facts/api-service-contracts.md). El backend debe exponer una API estable para el frontend; el navegador no debe conocer direcciones internas de microservicios.

No se almacenan tokens en el navegador. En modo REST, las cuentas, sesiones, promociones, reservas, mensajes y carritos autenticados son gestionados por el backend y su base de datos. En modo memoria, el carrito y las cuentas ficticias se pierden al recargar o cerrar la aplicación; no uses credenciales reales.

Las pruebas unitarias corren con Jasmine y Karma sobre jsdom. No se utiliza Jest ni Vitest.
