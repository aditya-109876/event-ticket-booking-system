# Test & Verification Report

## Environment
- **Verified Commit:** `d3ceda0` (verified from a fresh local `git clone` with `npm ci` in both `backend/` and `frontend/`)
- **Date:** 11 December 2026
- **Runtime:** Node.js `v24.15.0`
- **Database:** PostgreSQL (dedicated test database `event_booking_test`, isolated from dev database `event_booking`)
- **Backend Test Runner:** Jest + Supertest (`npm test -- --coverage`)

## Backend Automated Test Results
- **Test Suites:** 3 passed, 3 total
- **Tests:** 25 passed, 25 total (0 failed)

### Suite Breakdown
1. **`tests/auth.test.js` (5/5 passed)**
   - Registers a new user with bcrypt-hashed password and returns JWT
   - Rejects duplicate email registration (`409`)
   - Validates missing/invalid registration fields (`400`)
   - Logs in an existing user and returns JWT + user profile
   - Rejects invalid credentials (`401`)
2. **`tests/events.test.js` (11/11 passed)**
   - Blocks unauthenticated access to `GET /api/events` (`401`)
   - Blocks non-admin users from creating events (`403`)
   - Allows Admin to create an event and rejects duplicate `event_code` (`409`)
   - Returns only upcoming events from `GET /api/events`
   - Searches events by name, venue, category, price range, and date range
   - Allows Admin to update an event and rejects duplicate `event_code` (`409`)
   - Allows Admin to delete an event and blocks non-admin (`403`)
   - Preserves live `seats_available` when Admin edits event details after a booking
   - Includes same-day evening events for date-only `endDate` and excludes past events
   - Filters a single IST (`+05:30`) day accurately using local day start and exclusive next-day start timestamps (Dec 20 11:59 PM IST included; Dec 21 12:00 AM and 2:00 AM IST excluded)
   - Rejects explicit `seatsAvailable` on `PUT /api/events/:id` (`400`) so live seat inventory cannot be overwritten
3. **`tests/bookings.test.js` (9/9 passed)**
   - Books tickets inside a PostgreSQL transaction (`SELECT ... FOR UPDATE`), stores `total_price` snapshot and `confirmed` status, and decrements `seats_available`
   - Preserves original `total_price` snapshot even if Admin later changes ticket price
   - Rejects invalid ticket counts (0, negative, decimal, exceeding available seats) without changing seats
   - Rejects booking an event that has already passed (`400`)
   - Allows Admin to add seats via `POST /api/events/:id/add-seats` and blocks non-admin or invalid counts
   - Returns authenticated user's bookings via `GET /api/bookings/me`
   - Cancels a confirmed booking owned by the user before event start and restores seats
   - Rejects cancelling another user's booking (`403`)
   - Rejects double-cancellation (`400`) and cancelling after event start (`400`)

## Code Coverage Summary
| Layer / Scope | Statements | Branches | Functions | Lines |
| :--- | :---: | :---: | :---: | :---: |
| **All Files** | **88.07%** | **75.48%** | **95.45%** | **89.16%** |
| `src/routes` | 100.00% | - | - | 100.00% |
| `src/repositories` | 96.00% | - | - | 96.00% |
| `src/middleware` | 94.73% | - | - | 94.73% |
| `src/controllers` | 92.00% | - | - | 92.00% |
| `src/services` | 84.09% | - | - | 88.09% |

## Frontend Production Build Verification
- **Dependency Install:** `npm ci` inside fresh clone `frontend/` (`0 vulnerabilities` reported by npm audit)
- **Build Command:** `npm run build`
- **Build Result:** Succeeded in `3.21s`; 1,585 modules transformed
- **Output bundles:**
  - `dist/index.html` (`0.49 kB`)
  - `dist/assets/index-C9KCSgtT.css` (`39.00 kB`)
  - `dist/assets/index-DNKKGWJC.js` (`211.59 kB`)

## Manual Two-Browser End-to-End Verification
Verified using two concurrent browser sessions (Admin in normal Chrome, Regular User in Incognito Chrome):
1. Event started with **10 seats**.
2. Admin opened the Edit Event modal while **User booked 2 tickets** (live inventory dropped to **8**).
3. Admin saved a **venue name change** from the already-open Edit form -> **8 seats remained** (no stale seat overwrite).
4. User clicked **Download Ticket** -> printable e-ticket rendered safely via DOM `textContent` and reflected the **updated venue**.
5. User clicked **Cancel Booking** -> seat count returned to **10**.