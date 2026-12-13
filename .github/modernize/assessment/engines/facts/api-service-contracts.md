# API & Service Communication Contracts

The frontend uses the Spring Boot backend in `NailStudioBackend`. The contracts below reflect the backend controllers and DTOs currently present in that project. Keep the frontend request/response mappings in `src/services/apiContracts.js` aligned when those controllers change. The public API base URL is supplied by `VITE_API_BASE_URL`; the browser must not call internal service addresses.

## Implemented API

All routes use the `/api/v1` prefix. JSON fields use the frontend-facing names shown below.

| Module | Method and path | Request / response | Notes |
|---|---|---|---|
| Services | `GET /services`, `GET /services/{id}`, `GET /services/category/{categoryId}` | Service DTOs: `id`, `name`, `description`, `fullDescription`, `durationMinutes`, `price`, `image`, `categoryId`, `categoryName`, `features`, `status` | Public reads hide inactive services by default. `includeInactive=true` is supported on the collection. |
| Services | `POST /services`, `PUT /services/{id}`, `PUT /services/{id}/status`, `DELETE /services/{id}` | Service DTO; status body `{ "isActive": boolean }` | Catalog administration; create/update use the service DTO. |
| Categories | `GET /categories`, `GET /categories/{id}` | `{ "id", "name", "description" }` | Public reads. |
| Categories | `POST /categories`, `PUT /categories/{id}`, `PUT /categories/{id}/name`, `DELETE /categories/{id}` | Create/update body `{ "name", "description" }`; rename body `{ "name" }` | Delete returns `204`, `404`, or `409` if services still reference the category. |
| Promotions | `GET /promotions`, `GET /promotions/{id}` | `{ "id", "name", "description", "image", "originalPrice", "promotionalPrice", "discountPercent", "startDate", "endDate", "status", "serviceDiscounts": { "service-id": 5 } }` | Public reads hide inactive promotions by default. `includeInactive=true` is supported. Each promotion associates services with a 5%, 15%, or 20% discount. |
| Promotions | `POST /promotions`, `PUT /promotions/{id}`, `PUT /promotions/{id}/status`, `DELETE /promotions/{id}` | Promotion DTO including `serviceDiscounts`; status body `{ "isActive": boolean }` | Promotion administration. |
| Authentication | `POST /clientes` (also `POST /api/clientes`) | Customer fields `nombreCompleto`, `email`, `numero`, `contrasena`, optional `run` and `fechaNacimiento`, required `direccion`, `region`, and `comuna` | HTTP 400 for invalid name/email/password/phone/RUN/date/address/coverage or duplicate email. Email domains are restricted to `duoc.cl`, `profesor.duoc.cl`, and `gmail.com`; service coverage is La Florida and nearby Metropolitan Region communes. Password is excluded from response. |
| Authentication | `POST /clientes/login` | `{ "email", "contrasena" }` | Success returns the customer, `Authorization: Bearer …`, and `X-Auth-Role`; invalid credentials return `401`. |
| Authentication | `GET /clientes/session`, `POST /clientes/logout` | Current customer DTO; logout has no body | Login sets an `HttpOnly` JWT cookie so an account session can be restored after a page reload. |
| Authentication | `POST /clientes/password-recovery`, `POST /clientes/password-reset` | `{ "email" }` to request a reset; `{ "token", "password" }` to set a new password | Recovery sends a one-use link through configured SMTP; tokens are stored hashed and expire after 30 minutes. |
| Customer cart | `GET /cart`, `PUT /cart`, `DELETE /cart` | `PUT` body `{ "items": [{ "id": "service-id" }] }`; reads return current service summaries | Requires a customer JWT. The NailStudio MySQL database stores only service IDs per customer; names, prices, and durations are resolved from the current service catalog. |
| Contact | `POST /api/contacto` (alias `/contacto` under the API base path) | `{ "name", "email", "phone", "subject", "message" }` | Validates all fields, stores messages in the NailStudio MySQL database, and returns a receipt. `GET /contacto` is administrator-only. |
| Reservations | `POST /reservations` | `{ "customer": { "firstName", "lastName", "email", "phone" }, "appointment": { "date", "time" }, "items": [{ "id", "promotionId?" }] }` | This is an in-person service appointment, not shipping. The checkout requests a date and one of the offered times, pre-fills customer contact details from the signed-in session, and stores the slot pending studio confirmation. Backend loads service prices, validates any promotion against its date, status, and service association, and calculates totals; success returns `{ "id", "checkoutUrl" }`. It returns `503` if Flow is not configured and does not simulate payment. |
| Reservations | `GET /reservations/availability?date=YYYY-MM-DD&serviceIds=id1,id2` | Array of `{ "time", "available" }` slots | Public availability for the selected services and date. The shared studio agenda greys out times occupied by overlapping paid reservations; unpaid bookings do not occupy a slot, and cancelled reservations release it. Overlaps are computed from the sum of service durations. |
| Reservations | `GET /reservations/{id}` | Reservation DTO with customer, appointment, items, subtotal, discount, total, status, `paymentStatus`, and `paymentMethod` | Used by the checkout return page. |
| Reservations | `GET /reservations?email=…`, `PUT /reservations/{id}/status` | List of reservation DTOs; status body `{ "status" }` | Administrative operations. |
| Customer reservations | `GET /reservations/mine` | List of the authenticated customer's reservation DTOs | Requires a customer JWT; backend derives the account from the session and does not accept a client-supplied email filter. |
| Administration | `GET /admin/users`, `GET /admin/users/{id}`, `POST /admin/users`, `PUT /admin/users/{id}`, `PUT /admin/users/{id}/status`, `DELETE /admin/users/{id}` | Persistent user DTOs with `id`, `name`, `email`, `phone`, `role`, `status`, and `createdAt`. Create requires a password; edit may change it optionally. | Administrator-only CRUD against accounts stored in the NailStudio MySQL database. Passwords are BCrypt-hashed and never returned. Roles are `ADMIN`, `VENDEDOR`, `CLIENTE`; inactive accounts cannot log in and existing tokens are rejected. |
| Flow | `POST /payments/flow/confirmation?token=…`, `GET /payments/flow/return?reservationId=…&token=…` | Flow callback/return | Backend verifies payment status and redirects the browser to the configured frontend success/failure route. A paid reservation still needs studio confirmation. |

The frontend maps the `X-Auth-Role` values `ADMIN`, `VENDEDOR`, and `CLIENTE` to its internal role names. The JWT is sent in an `HttpOnly` cookie for session restoration and may be sent as a bearer header while the page is open. The backend remains responsible for authorization.

The backend uses a dedicated MySQL database named `nailstudio` by default, preserving JPA entities, including customer carts, across restarts. Configure its connection with `SPRING_DATASOURCE_*`; the MySQL server must be running and the configured user must have permission to create the database on first startup. Tests use an isolated in-memory H2 database only.

## Not Implemented or Still to Agree

The evaluation requirement for products and inventory is adapted to NailStudio as a shared appointment agenda: nail services and their durations are the catalog, and paid appointment intervals are the occupied capacity. It is not a physical stock or inventory system.

The evaluation's product/order terminology maps to NailStudio's services and appointment reservations. Administrators can manage user accounts and reservation states; authenticated sellers can read the service catalog and reservations but cannot change records or access user management. To bootstrap the initial administrator, configure their email in `ADMIN_EMAILS`, create the account through normal registration, and sign in with its password; the backend assigns the allowlisted role.

Article management and report queries remain in-memory/demo features; they do not have backend contracts.

The 10% discount shown in memory/demo mode is not applied to REST reservations. Offer discounts are applied only to the selected service and are recalculated by the backend from the active promotion; the browser never supplies an authoritative discounted price. Payment idempotency and report definitions still need agreement and implementation.

## Configuration and Error Handling

- Memory mode is for browsing the interface only. Checkout requires REST and never creates an unpaid demonstration request.
- For REST, set `VITE_DATA_SOURCE=rest`, `VITE_API_BASE_URL`, `VITE_API_WITH_CREDENTIALS=true`, and include `users` and `operations` in `VITE_REST_MODULES` to connect administration. The `cart` module persists carts only for authenticated customer accounts.
- Set the public `VITE_API_BASE_URL` as a GitHub Actions repository variable for the Pages build. Missing configuration must fail the build rather than publish a demo checkout.
- For a frontend and API on different sites, use HTTPS with backend `AUTH_COOKIE_SECURE=true` and `AUTH_COOKIE_SAME_SITE=None`; restrict credentialed CORS to trusted frontend origins.
- Set backend Flow credentials and public frontend/backend URLs on the server. Never place payment-provider credentials in frontend environment variables.
- The HTTP client has a 10-second timeout and normalizes HTTP, timeout, and connection failures. Backend validation and pricing are authoritative; display failures without treating a request as successful.
- The backend controller code is the source of truth for endpoint behavior. Add or update a formal OpenAPI document when the backend project adopts one.
