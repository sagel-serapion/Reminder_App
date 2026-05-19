# RemainderApp

> **Backend Stack:** Spring Boot 4 · Java 25 · PostgreSQL 18
> **Frontend Stack:** React · Vite · JavaScript (JSX)

---

## Table of Contents

### Backend
1. [Backend Project Structure](#backend-project-structure)
2. [Backend Prerequisites](#backend-prerequisites)
3. [How to Run the Backend](#how-to-run-the-backend)
4. [How to Change Each Backend Layer](#how-to-change-each-backend-layer)
   - [Model (Entities)](#1-model-entities)
   - [Repository](#2-repository)
   - [Service](#3-service)
   - [Controller](#4-controller)
   - [DTO](#5-dto)
   - [Mapper](#6-mapper)
   - [Exception Handling](#7-exception-handling)
   - [Security](#8-security)
   - [Config](#9-config)
   - [Records](#10-records)
5. [Adding a New Backend Feature](#adding-a-new-backend-feature--end-to-end)
6. [Database Changes](#database-changes)

### Frontend
7. [Frontend Project Structure](#frontend-project-structure)
8. [Frontend Prerequisites](#frontend-prerequisites)
9. [How to Run the Frontend](#how-to-run-the-frontend)
10. [How to Change Each Frontend Layer](#how-to-change-each-frontend-layer)
    - [API Layer](#1-api-layer)
    - [Pages](#2-pages)
    - [Components](#3-components)
    - [Context](#4-context)
    - [Hooks](#5-hooks)
    - [Routing](#6-routing--appjsx)
11. [Adding a New Frontend Feature](#adding-a-new-frontend-feature--end-to-end)

### General
12. [Common Mistakes to Avoid](#common-mistakes-to-avoid)

---

# Backend

## Backend Project Structure

The backend is organised into the following packages under `com.project.learnapi`:

- **config** — Startup logic; AdminInitializer seeds the admin user on first run
- **Controllers** — HTTP layer: AdminController, AuthController, UserController
- **dto** — Data Transfer Objects that define request and response shapes
- **Exception** — Custom exceptions (DuplicateResourceException, ResouceNotFoundException) and a GlobalExceptionHandler that returns consistent JSON error responses
- **mapper** — Conversion logic between entities and DTOs (EventMapper, SignupMapper, UserMapper)
- **model** — JPA entities that map to PostgreSQL tables (Event, User)
- **records** — Immutable Java records used as value objects (EmployeeKey)
- **repository** — Spring Data JPA interfaces for database access (EventRepository, UserRepository)
- **security** — JWT filter chain, token utilities, Spring Security config, and user details wiring
- **Service** — All business logic (NotificationService, ReminderExecutorService, UserService)

---

## Backend Prerequisites

| Tool | Version |
|------|---------|
| Java | 25 |
| Maven or Gradle | Latest compatible |
| PostgreSQL | 18 |
| An IDE | IntelliJ IDEA recommended |

---

## How to Run the Backend

1. **Clone the repo** and open the backend folder in your IDE.
2. **Create a PostgreSQL database** named `learnapi_db` (or whatever name matches your config).
3. **Set environment variables** for `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET`, or fill them in directly in `application.properties`.
4. **Run the app** using `./mvnw spring-boot:run` or `./gradlew bootRun`.
5. The API starts at `http://localhost:8080`.

---

## How to Change Each Backend Layer

Work **bottom-up**: Model → Repository → Service → Controller. Never skip layers.

---

### 1. Model (Entities)

**Location:** `model/User.java`, `model/Event.java`

These are JPA entities that map directly to PostgreSQL tables. To add a new field, declare it as a private class member with the appropriate JPA annotations (`@Column`, `@ManyToOne`, etc.) and add a getter and setter. To create a brand new entity, make a new class in the `model` package annotated with `@Entity` and `@Table`.

After changing a model, always update the corresponding **DTO** and **Mapper**, then run the app to let Hibernate sync the schema (or write a migration script).

---

### 2. Repository

**Location:** `repository/UserRepository.java`, `repository/EventRepository.java`

These are Spring Data JPA interfaces — no implementation needed for standard CRUD. To add a custom query, declare a new method using Spring's method-name convention (e.g. `findByEmail`) or annotate it with `@Query` for custom JPQL.

Only add methods here that deal with **data access**. Business logic belongs in the Service layer.

---

### 3. Service

**Location:** `Service/UserService.java`, `Service/NotificationService.java`, `Service/ReminderExecutorService.java`

Services hold **all business logic**. They are annotated with `@Service` and injected into Controllers via constructor injection. To add a new operation, write a new public method in the relevant service class, call the repository to fetch or persist data, and return a DTO (never a raw entity).

Always throw the existing custom exceptions (`ResouceNotFoundException`, `DuplicateResourceException`) so the `GlobalExceptionHandler` can return clean, consistent error responses.

---

### 4. Controller

**Location:** `Controllers/UserController.java`, `Controllers/AdminController.java`, `Controllers/AuthController.java`

Controllers receive HTTP requests and delegate immediately to a Service. Keep them thin — **no business logic here**. To add a new endpoint, add a method annotated with `@GetMapping`, `@PostMapping`, `@PutMapping`, or `@DeleteMapping` and call the appropriate service method.

Route security is configured in `SecurityConfig.java` — if you add a new route, decide whether it needs authentication and update the config accordingly.

---

### 5. DTO

**Location:** `dto/` package

DTOs control what data enters and leaves the API. Never expose your entity class directly in a request or response body. Create separate DTOs for incoming requests (with validation annotations like `@NotBlank` and `@Email`) and outgoing responses (never include sensitive fields like passwords).

---

### 6. Mapper

**Location:** `mapper/UserMapper.java`, `mapper/EventMapper.java`, `mapper/SignupMapper.java`

Mappers are `@Component` classes that convert between entity and DTO. Each mapper typically has a `toDTO()` method and a `toEntity()` method. If you add a field to a Model or DTO, update the corresponding mapper method to include it.

---

### 7. Exception Handling

**Location:** `Exception/`

`GlobalExceptionHandler.java` is annotated with `@RestControllerAdvice` and catches exceptions thrown anywhere in the app, turning them into consistent JSON error responses. To handle a new exception type, add a new `@ExceptionHandler` method inside this class. To introduce a new custom exception, create a class in the `Exception` package that extends `RuntimeException`.

---

### 8. Security

**Location:** `security/`

| File | What it does | When to change it |
|------|--------------|-------------------|
| `SecurityConfig.java` | Defines which routes are public vs protected | Adding a new public endpoint or role |
| `JwtUtil.java` | Signs and validates JWT tokens | Changing token expiry or claims |
| `JwtAuthfilter.java` | Reads the JWT from every request header | Changing where the token is read from |
| `CustomUserDetailsService.java` | Loads user from DB by username for auth | Changing the login identifier (e.g. email vs username) |
| `SecurityUser.java` | Wraps `User` entity for Spring Security | Adding new roles/authorities |

To make a route publicly accessible (no JWT required), add a `requestMatchers(...).permitAll()` rule inside `SecurityConfig.java`. To restrict a route to admins, use `hasRole("ADMIN")` on the matching rule.

---

### 9. Config

**Location:** `config/AdminInitializer.java`

This class runs once on startup (via `CommandLineRunner` or `@PostConstruct`). It typically seeds a default admin user if none exists. Add any other one-time startup logic here, such as loading config from an external source or warming up a cache.

---

### 10. Records

**Location:** `records/EmployeeKey.java`

Java records are immutable value objects. They are useful for composite JPA keys (used with `@Embeddable` / `@EmbeddedId`), or as simple lightweight data carriers between layers. To add a new record, create a new file in the `records` package with the `record` keyword and declare its fields as constructor parameters.

---

## Adding a New Backend Feature — End-to-End

Example: **Add a `Course` feature** with a GET and POST endpoint.

1. **Model** — create `model/Course.java` as a JPA entity
2. **Repository** — create `repository/CourseRepository.java` extending `JpaRepository<Course, Long>`
3. **DTO** — create `dto/CreateCourseDTO.java` (request) and `dto/CourseResponseDTO.java` (response)
4. **Mapper** — create `mapper/CourseMapper.java` with `toDTO()` and `toEntity()` methods
5. **Service** — create `Service/CourseService.java` with `createCourse()` and `getCourseById()` methods
6. **Controller** — create `Controllers/CourseController.java` with `POST /api/courses` and `GET /api/courses/{id}`
7. **Security** — decide if the new routes are public or protected and update `SecurityConfig.java`
8. **Test** — hit the endpoints via Postman or your test suite

---

## Database Changes

If using Hibernate's `ddl-auto`, set it to `update` in `application.properties` during development — this adds new columns but won't drop old ones. Never use `create-drop` in production as it wipes all data on every restart.

For production, prefer migration scripts using **Flyway** or **Liquibase**. Place SQL files in `src/main/resources/db/migration/` and name them sequentially (e.g. `V1__initial_schema.sql`, `V2__add_phone_to_users.sql`). Migrations run automatically on startup and are tracked so they never run twice.

---

---

# Frontend

## Frontend Project Structure

The frontend lives inside the `src/` folder and is organised as follows:

- **api/** — All HTTP calls to the backend in one place (auth.js, user.js). No fetch or axios calls should appear anywhere else.
- **components/** — Reusable UI pieces shared across multiple pages
  - `layout/` — Wrapper components like sidebars, navbars, and page shells
  - `Addeventmodel.jsx` — Modal for creating a new event
  - `Calender.jsx` — Calendar UI component
  - `InputField.jsx` — Reusable styled input
  - `ProtectedRoute.jsx` — Wraps routes that require a logged-in user
  - `StatCard.jsx` — Summary/stat display card
  - `TodayEvents.jsx` — List of today's events
  - `UpdateEventModal.jsx` — Modal for editing an existing event
  - `YearlyEventsGrid.jsx` — Grid view of events across a year
- **context/** — Global React state shared across the whole app
  - `AuthContext.jsx` — Stores the current logged-in user and auth token
- **hooks/** — Custom React hooks
  - `useAuth.js` — Convenience hook to read from AuthContext
- **pages/** — One file per screen/route
  - `dashboard/` — All pages visible after login: AnnouncementPage, FilterPage, MyEventsPage, ProfilePage, ReassignRolePage, SchedulerPage
  - `Dashboard.jsx` — The main dashboard shell/layout
  - `LoginPage.jsx` — Login screen
  - `SignupPage.jsx` — Registration screen
- **App.jsx** — Defines all routes using React Router
- **main.jsx** — Entry point; mounts the React app into the DOM
- **index.css** — Global styles

---

## Frontend Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18 or higher |
| npm or yarn | Latest |
| A browser | Chrome / Firefox recommended |

---

## How to Run the Frontend

1. Navigate to the frontend folder (e.g. `REMAINDERAPP/`).
2. Install dependencies by running `npm install`.
3. Start the dev server with `npm run dev`.
4. The app opens at `http://localhost:5173` by default.
5. Make sure the backend is also running so API calls succeed.

To point the frontend at your backend, set the base URL in the api files (`src/api/auth.js` and `src/api/user.js`) or configure a proxy in `vite.config.js`.

---

## How to Change Each Frontend Layer

---

### 1. API Layer

**Location:** `src/api/auth.js`, `src/api/user.js`

These files are the only place in the codebase that should make HTTP requests. Each function corresponds to one backend endpoint. To add a new API call, add a new exported async function in the relevant file. Use the existing functions as a pattern — pass the JWT token from AuthContext in the Authorization header for protected endpoints.

If you add a completely new resource (e.g. courses), create a new file `src/api/courses.js` rather than cramming everything into one file.

---

### 2. Pages

**Location:** `src/pages/`

Each page is a full-screen React component tied to a route. Dashboard sub-pages live inside `src/pages/dashboard/`. To add a new page, create a new `.jsx` file here, then register it as a route in `App.jsx`.

Pages are responsible for fetching their own data (by calling the api layer) and passing it down to components. Keep page components focused on data fetching and layout — delegate visual details to components.

---

### 3. Components

**Location:** `src/components/`

Components are reusable UI pieces. Before building something new, check whether an existing component (like `InputField` or `StatCard`) already covers your needs. To add a new component, create a new `.jsx` file in `src/components/`. If a component is only used on one page, it can live in a subfolder next to that page instead.

The `ProtectedRoute` component wraps any route that requires authentication. If you add a new protected page, wrap its route with `ProtectedRoute` in `App.jsx`.

The `layout/` subfolder holds structural wrappers (sidebars, headers). If you need to change the app's overall visual frame, that is the place to look.

---

### 4. Context

**Location:** `src/context/AuthContext.jsx`

`AuthContext` holds the logged-in user object and the JWT token, making them available anywhere in the app without prop drilling. To add more global state (e.g. a notification count or theme setting), either extend `AuthContext` or create a new context file in `src/context/`.

To read from the context anywhere in the app, use the `useAuth` hook rather than consuming the context directly.

---

### 5. Hooks

**Location:** `src/hooks/useAuth.js`

`useAuth` is a thin wrapper around `useContext(AuthContext)`. It gives components a clean, one-line way to access auth state. To create a new custom hook, add a new file to `src/hooks/`. A hook is the right place to put logic that multiple components share but that isn't global enough for context — for example, a `useEvents` hook that fetches and caches events data.

---

### 6. Routing — `App.jsx`

**Location:** `src/App.jsx`

`App.jsx` is where all React Router routes are declared. To add a new page, import its component and add a `<Route>` element. Wrap the route in `<ProtectedRoute>` if login is required. Public pages like `LoginPage` and `SignupPage` do not need wrapping.

---

## Adding a New Frontend Feature — End-to-End

Example: **Add a `Courses` page** that lists courses from the backend.

1. **API** — add a `getCourses()` function in a new `src/api/courses.js` file
2. **Page** — create `src/pages/dashboard/CoursesPage.jsx` that calls `getCourses()` on mount and renders the results
3. **Component** (if needed) — create a `CourseCard.jsx` component in `src/components/` for the individual row/card UI
4. **Route** — import `CoursesPage` in `App.jsx` and add a new `<Route>` wrapped in `<ProtectedRoute>`
5. **Navigation** — add a link to the new route in the sidebar component inside `src/components/layout/`

---

---

# Common Mistakes to Avoid

**Backend**
- Putting logic in Controllers — Controllers should only call a service method and return the result.
- Exposing the entity directly — Always use DTOs in request/response bodies.
- Forgetting to update the Mapper — When you add a field to an entity or DTO, the mapper must be updated too.
- Not securing new endpoints — Every new controller method should be listed in `SecurityConfig.java` as either permitted or protected.
- Using `ddl-auto=create-drop` in production — This deletes all data every restart.

**Frontend**
- Making API calls directly inside components — all fetch/axios calls belong in `src/api/`.
- Reading from AuthContext directly instead of using the `useAuth` hook.
- Adding new routes without deciding whether they need `ProtectedRoute`.
- Putting page-specific logic inside a shared component — keep components generic and reusable.
- Forgetting to handle loading and error states when fetching data in a page.