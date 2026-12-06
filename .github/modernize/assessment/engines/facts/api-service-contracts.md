# API & Service Communication Contracts

Este repositorio solo contiene el frontend: no hay endpoints backend observables ni despliegues de servicios para inventariar. La interfaz mantiene repositorios en memoria por defecto y tiene un adaptador REST que debe configurarse con contratos acordados; las rutas, payloads y respuestas quedan deliberadamente sin definir.

## Service Catalog

| Service | Port | Category | Purpose |
|---|---|---|---|
| NailStudio frontend | Development server configured by Vite | Client | Tienda, cuenta, carrito y panel administrativo |
| Backend services | TBD | TBD | No incluidos en este repositorio; el equipo backend debe acordar el gateway/API pública y los servicios internos |

## API Endpoints Inventory

No se encontraron definiciones reales de endpoints en el frontend. La siguiente lista describe operaciones requeridas por las pantallas, no rutas ni formatos acordados.

| Service | Method | Path | Request Type | Response Type |
|---|---|---|---|---|
| Authentication | TBD | TBD | Login, registration, Google sign-in/registration, logout, session and recovery DTOs TBD | Session/user/role DTOs TBD |
| Users and roles | TBD | TBD | User filters and create/update/status DTOs TBD | User/role DTOs TBD; never return passwords |
| Services | TBD | TBD | Filters, create/update/status DTOs TBD | Service collection/detail DTOs TBD |
| Categories | TBD | TBD | Create/update DTOs TBD | Category collection/detail DTOs TBD |
| Promotions | TBD | TBD | Filters and create/update/status DTOs TBD | Promotion collection/detail DTOs TBD |
| Reservations | TBD | TBD | Customer reservation and status-change DTOs TBD | Reservation collection/detail DTOs TBD |
| Availability | TBD | TBD | Service selection and requested date range TBD | Available slots DTO TBD |
| Payments | TBD | TBD | Payment status query TBD; payment initiation is not implemented | Payment status DTO TBD |
| Operations and reports | TBD | TBD | Date range, filters and pagination TBD | Operation rows and report aggregates TBD |

The team must agree on URL/versioning, HTTP methods, request and response schemas, status codes, pagination, sorting, filters, date/time zone, currency, error envelope, and permission requirements before adding operation builders to `src/services/apiContracts.js`. Each agreed operation can provide a request builder and an optional response mapper so backend DTOs are translated to the current repository shape without changing pages.

Google Identity Services can return a credential response to the frontend. The frontend passes that response in memory to `authentication.continueWithGoogle`; the request builder, endpoint, payload mapping, response mapping, and session behavior remain TBD. The backend must validate the Google credential and establish the application session. The frontend does not validate the token or persist it.

## Management & Observability Endpoints

| Service | Endpoint | Custom Metrics |
|---|---|---|
| Backend services | TBD by backend team | TBD |

Health, readiness, API documentation, and metrics exposure are not defined by this frontend.

## DTOs & Contracts

The UI currently uses frontend shapes for `User`, `Role`, `Service`, `Category`, `Promotion`, `Reservation`, `Availability`, `PaymentStatus`, `Operation`, and report aggregates. These are not backend DTOs and must not be treated as wire contracts. Agree request/response DTOs per operation, stable identifiers, nullable fields, enum values, and whether responses are direct JSON or wrapped in an envelope. Passwords must never appear in user-list/detail responses.

No OpenAPI document, generated client, protobuf schema, or GraphQL schema is present. Prefer an OpenAPI contract maintained with the backend team once the service boundary and payloads are agreed.

## Communication Patterns

The current frontend uses in-memory adapters. A centralized Axios client is prepared for synchronous JSON/REST calls, a configured base URL, a timeout, optional credentialed requests, and normalized HTTP, timeout, and connection errors. There is no backend communication running in this repository; no retry or circuit-breaker behavior is configured.

The frontend should call one agreed public API boundary (for example, a backend gateway if the backend team chooses one), not individual internal microservice addresses. Whether a gateway exists, how it composes data, and internal synchronous/asynchronous communication are decisions for backend architecture.

No application authentication or authorization is currently performed by an API. Google Identity Services is prepared to return a credential to the frontend, but no backend endpoint or session contract is configured. Frontend role visibility is not a security control. The backend must validate Google credentials and enforce authentication, ownership, and role permissions on every protected operation. Prefer a server-managed session using `HttpOnly`, `Secure`, and appropriate `SameSite` cookies if supported; coordinate CSRF protection and CORS before enabling `VITE_API_WITH_CREDENTIALS`. If the team chooses bearer JWTs instead, define token issue/refresh/revocation and a secure in-memory lifecycle; this frontend does not persist tokens in browser storage.

Backend validation is authoritative for prices, promotions, availability, reservation conflicts, payment status, and operation consistency. The frontend must display server errors and must not claim a reservation, discount, or payment succeeded before the backend confirms it.

### Decisions to agree with the backend teammate

1. Public API base URL, versioning, gateway boundary, CORS origins, and development environments.
2. Endpoint paths and HTTP methods for the modules in the endpoint inventory.
3. DTO schemas, response envelopes, validation errors, conflict responses, and pagination conventions.
4. Login/session mechanism, Google OAuth client and redirect or credential flow, cookie or JWT lifecycle, CSRF, logout, password recovery, and role/permission identifiers. Google account selection requires `VITE_GOOGLE_CLIENT_ID`; sign-in remains pending until the backend contract is agreed and configured.
5. Reservation idempotency, availability query semantics, timezone, status transitions, cancellation rules, and customer ownership.
6. Promotion application and authoritative pricing; the backend must return the final amounts.
7. Payment provider ownership and lifecycle. No payment initiation or processing is present in this frontend.
8. Operation/report filters, aggregate definitions, and access permissions.

## Service Technology Matrix

| Service | Web | Data Access | Discovery | Gateway | Actuator | Cache | Metrics |
|---|---|---|---|---|---|---|---|
| NailStudio frontend | React/Vite | In-memory repositories or configurable REST adapters | N/A | Calls one configured API base URL | N/A | None configured | None configured |
| Backend services | TBD | TBD | TBD | TBD | TBD | TBD | TBD |

## Service Communication Sequence

The sequence below is a target request flow only; it does not assert that a backend, endpoint, or payment service is currently available.

<!-- mermaid-checked: every participant uses `participant Id as "Label"`, no \n in aliases/messages/notes, every alt/opt/loop closed by end, no `:` inside any alias -->
~~~mermaid
sequenceDiagram
    participant User as "Customer or Administrator"
    participant UI as "NailStudio Frontend"
    participant API as "Agreed Public API"
    participant Svc as "Backend Service"
    User->>UI: Submit an agreed operation
    UI->>API: Send JSON request using configured base URL
    API->>Svc: Route request according to backend design
    alt Request accepted
        Svc-->>API: Return agreed JSON response
        API-->>UI: Return response and HTTP status
        UI-->>User: Render confirmed result
    else Backend or connection error
        API-->>UI: Return HTTP error or connection fails
        UI-->>User: Show normalized error and keep operation unconfirmed
    end
~~~
