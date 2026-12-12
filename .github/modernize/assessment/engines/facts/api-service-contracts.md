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
| Promotions | `GET /promotions`, `GET /promotions/{id}` | `{ "id", "name", "description", "image", "originalPrice", "promotionalPrice", "discountPercent", "startDate", "endDate", "status" }` | Public reads hide inactive promotions by default. `includeInactive=true` is supported. |
| Promotions | `POST /promotions`, `PUT /promotions/{id}`, `PUT /promotions/{id}/status`, `DELETE /promotions/{id}` | Promotion DTO; status body `{ "isActive": boolean }` | Promotion administration. |
| Authentication | `POST /clientes` (also `POST /api/clientes`) | Customer fields `nombreCompleto`, `email`, `numero`, `contrasena`, optional `run` and `fechaNacimiento`, required `direccion`, `region`, and `comuna` | HTTP 400 for invalid name/email/password/phone/RUN/date/address/coverage or duplicate email. Email domains are restricted to `duoc.cl`, `profesor.duoc.cl`, and `gmail.com`; service coverage is La Florida and nearby Metropolitan Region communes. Password is excluded from response. |
| Authentication | `POST /clientes/login` | `{ "email", "contrasena" }` | Success returns the customer, `Authorization: Bearer …`, and `X-Auth-Role`; invalid credentials return `401`. |
| Authentication | `POST /clientes/login/google` | `{ "credential" }` | Backend verifies the Google credential; success uses the same authenticated response headers. |
| Authentication | `GET /clientes/session`, `POST /clientes/logout` | Current customer DTO; logout has no body | Login sets an `HttpOnly` JWT cookie so an account session can be restored after a page reload. |
| Customer cart | `GET /cart`, `PUT /cart`, `DELETE /cart` | `PUT` body `{ "items": [{ "id": "service-id" }] }`; reads return current service summaries | Requires a customer JWT. H2 stores only service IDs per customer; names, prices, and durations are resolved from the current service catalog. |
| Contact | `POST /api/contacto` (alias `/contacto` under the API base path) | `{ "name", "email", "phone", "subject", "message" }` | Validates all fields, stores messages in H2, and returns a receipt. `GET /contacto` is administrator-only. |
| Reservations | `POST /reservations` | `{ "customer": { "firstName", "lastName", "email", "phone" }, "appointment": { "date", "time" }, "items": [{ "id" }] }` | This is an in-person service appointment, not shipping. The checkout requests a date and one of the offered times, pre-fills customer contact details from the signed-in session, and stores the slot pending studio confirmation. Backend loads service prices and calculates totals; success returns `{ "id", "checkoutUrl" }`. It returns `503` if Flow is not configured and does not simulate payment. |
| Reservations | `GET /reservations/availability?date=YYYY-MM-DD&serviceIds=id1,id2` | Array of `{ "time", "available" }` slots | Public availability for the selected services and date. The shared studio agenda greys out times occupied by overlapping paid reservations; unpaid bookings do not occupy a slot, and cancelled reservations release it. Overlaps are computed from the sum of service durations. |
| Reservations | `GET /reservations/{id}` | Reservation DTO with customer, appointment, items, subtotal, discount, total, status, `paymentStatus`, and `paymentMethod` | Used by the checkout return page. |
| Reservations | `GET /reservations?email=…`, `PUT /reservations/{id}/status` | List of reservation DTOs; status body `{ "status" }` | Administrative operations. |
| Flow | `POST /payments/flow/confirmation?token=…`, `GET /payments/flow/return?reservationId=…&token=…` | Flow callback/return | Backend verifies payment status and redirects the browser to the configured frontend success/failure route. A paid reservation still needs studio confirmation. |

The frontend maps the `X-Auth-Role` values `ADMIN`, `VENDEDOR`, and `CLIENTE` to its internal role names. The JWT is sent in an `HttpOnly` cookie for session restoration and may be sent as a bearer header while the page is open. The backend remains responsible for authorization.

The default backend datasource is file-backed H2 at `./data/nailstudio`, which preserves all JPA entities, including customer carts, across restarts. Tests override this with an isolated in-memory H2 database. Production can override the datasource with `SPRING_DATASOURCE_*` environment variables.

## Not Implemented or Still to Agree

The evaluation requirement for products and inventory is adapted to NailStudio as a shared appointment agenda: nail services and their durations are the catalog, and paid appointment intervals are the occupied capacity. It is not a physical stock or inventory system.

The following frontend areas do not currently have corresponding backend contracts and remain in-memory/demo adapters: admin user/role CRUD, article management, and operation/report queries. Do not select these modules in `VITE_REST_MODULES` until their endpoints and DTOs exist.

The current checkout backend calculates the total from stored service prices and sets the discount to zero. The 10% discount shown in memory/demo mode is not applied to REST reservations. Promotion application, discount eligibility, payment idempotency, and report definitions still need agreement and implementation.

## Configuration and Error Handling

- Keep `VITE_DATA_SOURCE=memory` for local demonstrations. Checkout creates an unpaid local request and does not contact Flow; demo carts are not persisted.
- For REST, set `VITE_DATA_SOURCE=rest`, `VITE_API_BASE_URL`, `VITE_API_WITH_CREDENTIALS=true`, and a `VITE_REST_MODULES` list containing only modules whose backend contracts are implemented. The `cart` module persists carts only for authenticated customer accounts.
- For a frontend and API on different sites, use HTTPS with backend `AUTH_COOKIE_SECURE=true` and `AUTH_COOKIE_SAME_SITE=None`; restrict credentialed CORS to trusted frontend origins.
- Set backend Flow credentials and public frontend/backend URLs on the server. Never place payment-provider credentials in frontend environment variables.
- The HTTP client has a 10-second timeout and normalizes HTTP, timeout, and connection failures. Backend validation and pricing are authoritative; display failures without treating a request as successful.
- The backend controller code is the source of truth for endpoint behavior. Add or update a formal OpenAPI document when the backend project adopts one.
