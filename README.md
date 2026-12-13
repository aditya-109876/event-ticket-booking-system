# Event Ticket Booking System

[![Test and build](https://github.com/aditya-109876/event-ticket-booking-system/actions/workflows/ci.yml/badge.svg)](https://github.com/aditya-109876/event-ticket-booking-system/actions/workflows/ci.yml)

## Live Demo
- **Web App:** [https://event-ticket-booking-system-ashy.vercel.app/](https://event-ticket-booking-system-ashy.vercel.app/)
- **API Health Check:** [https://event-booking-api-lemon.vercel.app/api/health](https://event-booking-api-lemon.vercel.app/api/health)

Register as a user to book tickets, view your receipt, and cancel a booking. To try the admin controls, choose Auto-Fill on the login page, then click Sign In. The demo uses disposable event data.

A full-stack Event Ticket Booking System built with **Node.js, Express, PostgreSQL, React, Vite, and Tailwind CSS**, developed following strict **Test-Driven Development (Red -> Green -> Refactor)**.

## Tech Stack
- **Backend:** Node.js, Express, PostgreSQL (`pg` with parameterized SQL and `SELECT ... FOR UPDATE` row-level locking), JWT (`jsonwebtoken`), `bcryptjs`, Jest + Supertest
- **Frontend:** React 18, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`

## Key Features & Business Rules
- **Role-Based Access Control:** JWT authentication with `user` and `admin` roles.
- **Unique Event Codes:** Enforced at both database and service layers on create and update (`409 Conflict` on duplicates).
- **Concurrency-Safe Booking & Cancellation:** PostgreSQL `BEGIN` / `SELECT ... FOR UPDATE` / `COMMIT` / `ROLLBACK` transactions prevent overselling and stale seat overwrites.
- **Immutable Price Snapshots:** Each booking stores `total_price` at booking time; later admin price edits never alter past receipts.
- **Strict Inventory Protection:** `PUT /api/events/:id` rejects `seatsAvailable` mutations (`400`), preserving live seat counts during concurrent bookings; additional seats must go through `POST /api/events/:id/add-seats`.
- **Timezone-Accurate Date Filtering:** The dashboard sends local day start and exclusive next-day start ISO timestamps; the backend filters `date_time > NOW()`, `date_time >= start`, and `date_time < end`.
- **XSS-Safe Printable Receipts:** E-ticket receipts are built via DOM `textContent` rather than raw HTML string interpolation.
- **Responsive Frosted-Glass UI:** Supports Day, Dark, and System Default themes, multi-criteria search, 3-step booking flow, booking summary dashboard, and admin event management.

## Project Structure
~~~text
event-ticket-booking-system/
|-- backend/
|   |-- src/
|   |   |-- config/          # PostgreSQL pool & schema initialization
|   |   |-- controllers/     # HTTP request/response handlers
|   |   |-- middleware/      # JWT auth & admin role guards
|   |   |-- repositories/    # Parameterized PostgreSQL queries & transactions
|   |   |-- routes/          # Express route definitions
|   |   |-- services/        # Business rules & validation
|   |   `-- app.js / server.js
|   |-- tests/               # Jest + Supertest integration test suites
|   `-- .env.example
|-- frontend/
|   `-- src/
|       |-- components/      # Navbar, EventCard, BookModal, Admin modals, ThemeToggle
|       |-- context/         # AuthContext, ThemeContext
|       |-- pages/           # AuthPage, EventsDashboard, MyBookings
|       `-- utils/           # XSS-safe printable receipt generator
|-- screenshots/             # Application screenshots
|-- prompts/                 # Complete, unedited AI chat logs
|-- TEST_REPORT.md           # Automated test, coverage, and E2E verification report
`-- README.md
~~~

## Local Setup (Fresh Clone)

Run each command block from the repository root in a new terminal.

### 1. Prerequisites
- Tested with Node.js `v24.15.0`
- PostgreSQL 14+

### 2. Create PostgreSQL Databases
Create two separate databases so tests never touch development data:
~~~sql
CREATE DATABASE event_booking;
CREATE DATABASE event_booking_test;
~~~

### 3. Configure Backend
~~~bash
cd backend
npm ci
cp .env.example .env
~~~
Update `backend/.env` so `DATABASE_URL` points to `event_booking`, `TEST_DATABASE_URL` points to `event_booking_test`, and set a strong `JWT_SECRET`.
- To optionally seed a demo admin and sample events on startup, set `SEED_DEMO_DATA=true`, `DEMO_ADMIN_EMAIL`, and `DEMO_ADMIN_PASSWORD` in `backend/.env` (disabled by default for security).

### 4. Run Backend Tests (Against `event_booking_test`)
~~~bash
cd backend
npm test -- --coverage
~~~

### 5. Run Backend & Frontend Locally
Start the backend API (default port `5000`):
~~~bash
cd backend
npm run dev
~~~
In a second terminal, install and start the frontend (opens at `http://localhost:5173`; Vite proxies `/api` to `http://localhost:5000`):
~~~bash
cd frontend
npm ci
npm run dev
~~~
To verify the production build:
~~~bash
cd frontend
npm run build
~~~

## API Reference
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `POST` | `/api/events` | Admin | Create a new event (unique `event_code`) |
| `GET` | `/api/events` | Authenticated | List upcoming events (`date_time > NOW()`) |
| `GET` | `/api/events/search` | Authenticated | Search upcoming events by name, venue, category, date range, and price range |
| `PUT` | `/api/events/:id` | Admin | Update event metadata (rejects `seatsAvailable` overwrite) |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Authenticated | Book whole-integer tickets inside an ACID transaction |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats to an existing event |
| `GET` | `/api/bookings/me` | Authenticated | Retrieve authenticated user's bookings and price snapshots |
| `POST` | `/api/bookings/:id/cancel` | Booking Owner | Cancel a confirmed booking before event start and restore seats |

## Screenshots

### 01. LogIn-Page
![01. LogIn-Page.png](screenshots/01.%20LogIn-Page.png)

### 02. Registration-page
![02. Registration-page.png](screenshots/02.%20Registration-page.png)

### 03.Event-dashboards
![03.Event-dashboard1.png](screenshots/03.Event-dashboard1.png)

![03.Event-dashboard2.png](screenshots/03.Event-dashboard2.png)

### 04.Booking-confirmation
![04.Booking-confirmation.png](screenshots/04.Booking-confirmation.png)

### 05.My-bookings
![05.My-bookings.png](screenshots/05.My-bookings.png)

### 06.Download-ticket
![06.Download-ticket.png](screenshots/06.Download-ticket.png)

### 07.Admin-controls
![07.Admin-controls.png](screenshots/07.Admin-controls.png)

### 08.Create-event
![08.Create-event.png](screenshots/08.Create-event.png)

### 09.Add-seats
![09.Add-seats.png](screenshots/09.Add-seats.png)

### 10.Edit-event
![10.Edit-event.png](screenshots/10.Edit-event.png)

### 11.DeleteEvent
![11.DeleteEvent.png](screenshots/11.DeleteEvent.png)

## My AI Usage
- **Tools Used:** I used **Gemini** as my primary pair-programming assistant throughout implementation, strict TDD (Red -> Green -> Refactor), frontend UI refinement, and debugging. I also used **ChatGPT** for early planning discussions (backend stack choice and project structure) and for an independent pre-submission code review.
- **How AI Helped:**
  - Designing the clean layered Node.js/Express + PostgreSQL repository structure and SQL transaction locking (`SELECT ... FOR UPDATE`).
  - Writing failing Jest/Supertest specs first (Red) before implementing production code (Green) and refactoring.
  - Identifying and fixing edge cases surfaced during review: preventing stale `seatsAvailable` overwrites during concurrent admin edits, handling IST (`+05:30`) single-day date filter boundaries with exclusive next-day timestamps, replacing HTML string interpolation in printable receipts with DOM `textContent`, and gating demo seeding behind explicit environment variables.
  - Troubleshooting Windows PowerShell UTF-8 BOM and console encoding pitfalls.
- **Personal Reflection:** The code review helped me catch a concurrent seat-count overwrite bug I had missed, and I verified the fix end-to-end by keeping an admin edit form open while a second user booked two tickets.
- **Verification & Ownership:** Every feature, test suite, fresh-clone `npm ci` build, and two-browser end-to-end walkthrough was executed and verified locally on my machine against real PostgreSQL databases. All AI-assisted commits carry the `Co-authored-by: Gemini <gemini@users.noreply.github.com>` trailer, and the complete, unedited AI chat transcripts are included in the `prompts/` directory.

### AI Assistance Clarification

Gemini was my primary AI pair-programming assistant during implementation, test development, debugging and deployment.

I also used ChatGPT for initial project planning, independent code reviews, identifying potential edge cases, reviewing assessment compliance, checking sensitive information in AI transcripts and performing final submission verification.

Earlier commits credit Gemini as the primary implementation assistant. ChatGPT also contributed through planning and review, as documented in the submitted conversation histories.
