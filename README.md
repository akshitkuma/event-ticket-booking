
# Eventify — Event Ticket Booking System

A full-stack Event Ticket Booking System developed for the
Incubyte TDD Kata assessment.

Eventify allows users to discover upcoming events, search and
filter events, reserve tickets, view their bookings and cancel
eligible reservations. Administrators can create, update and
delete events and manage available seats.

## Features

### User Features

- User registration and login
- JWT-based authentication
- Browse upcoming events
- Search by event name, venue and category
- Filter by date range and ticket price range
- Book tickets with quantity selection
- Automatic booking amount calculation
- View personal booking history
- Cancel eligible bookings
- Responsive and user-friendly interface

### Admin Features

- Role-based admin access
- Admin dashboard with event statistics
- Create new events
- Update event information
- Delete events using soft deletion
- Increase available seats
- View upcoming events and seat availability

### Business Rules

- Every event has a unique event code.
- Ticket quantities must be positive whole numbers.
- Users cannot book more tickets than available seats.
- Past and deleted events cannot be booked.
- Booking prices are stored at the time of booking.
- Only the booking owner can cancel a booking.
- Cancellation is allowed only before the event starts.
- Cancelled tickets are returned to available seats.
- Double cancellation is prevented.
- Database transactions protect booking consistency.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, HTML5, CSS3, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | SQLite |
| ORM | Prisma |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Routing | React Router |
| Icons | Lucide React |
| Backend Testing | Jest, Supertest |
| Frontend Testing | Vitest, React Testing Library |
| Version Control | Git |

## Architecture

The application separates frontend presentation, HTTP request
handling, business logic and database access.

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios HTTP Requests]
    B --> C[Express REST API]
    C --> D[Authentication and Authorization]
    D --> E[Controllers]
    E --> F[Booking Service and Validation]
    F --> G[Prisma ORM]
    E --> G
    G --> H[(SQLite Database)]
```

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── tests/
│   ├── .env.example
│   └── package.json
├── screenshots/
├── reports/
├── prompts/
├── .gitignore
└── README.md
```

## Local Setup

### Prerequisites

- Node.js and npm compatible with the committed dependencies
- Git
- A modern web browser

The project uses SQLite, so a separate database server
is not required.

The following commands are written for Windows PowerShell.

### 1. Clone the Repository

```powershell
git clone <repository-url>
cd event-ticket-booking
```

Replace `<repository-url>` with the submitted GitHub
repository URL.

If using a Git bundle, clone the submitted bundle instead.

### 2. Backend Setup

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Open `backend/.env` and configure:

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-strong-random-secret"
JWT_EXPIRES_IN="1d"
CLIENT_URL="http://localhost:5173"
```

Generate a strong random JWT secret using:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`.

Never commit the actual `.env` file.

### 3. Initialize the Database

```powershell
npx prisma generate
npx prisma migrate deploy
```

These commands generate the Prisma client and apply the
committed database migrations.

### 4. Create an Administrator

Administrator accounts are created using a controlled seed
script. Public registration creates normal user accounts.

In PowerShell:

```powershell
$securePassword = Read-Host "Enter admin password" -AsSecureString

$env:ADMIN_PASSWORD = [System.Management.Automation.PSCredential]::new(
    "admin", $securePassword
).GetNetworkCredential().Password

npm run seed

Remove-Item Env:ADMIN_PASSWORD
Remove-Variable securePassword
```

Choose a strong password of at least eight characters.

Administrator email:

```text
admin@eventify.local
```

Use the password supplied while running the seed script.

The seed script does not overwrite an existing
administrator's password.

### 5. Start the Backend

```powershell
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 6. Frontend Setup

Open another terminal at the project root.

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
```

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```powershell
npm run dev
```

Open:

```text
http://localhost:5173
```

### 7. Try the Application

1. Sign in with the administrator account.
2. Open the Admin Panel.
3. Create an event with a unique code, future date,
   ticket price and available seats.
4. Log out.
5. Register a normal user through the registration page.
6. Sign in and browse upcoming events.
7. Book tickets and verify the available seat count.
8. Open My Bookings and cancel the reservation.
9. Verify that available seats have been restored.

The application starts with an empty event database on
a fresh installation. Sample events can be created
through the administrator dashboard.

## REST API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a user |
| POST | `/auth/login` | Public | Login and obtain JWT |
| POST | `/events` | Admin | Create an event |
| GET | `/events` | Authenticated | List upcoming events |
| GET | `/events/search` | Authenticated | Search and filter events |
| PUT | `/events/:id` | Admin | Update an event |
| DELETE | `/events/:id` | Admin | Delete an event |
| POST | `/events/:id/book` | Authenticated | Book tickets |
| POST | `/events/:id/add-seats` | Admin | Increase seats |
| GET | `/bookings/me` | Authenticated | View personal bookings |
| POST | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

Protected endpoints require:

```http
Authorization: Bearer <token>
```

### Create Event Request

```json
{
    "eventCode": "EVT-101",
    "name": "Music Festival",
    "venue": "Convention Centre",
    "category": "Concert",
    "dateTime": "2099-01-10T12:30:00.000Z",
    "ticketPrice": 599,
    "availableSeats": 100
}
```

The event date must be in the future for booking.

### Book Tickets Request

```json
{
    "tickets": 2
}
```

### Add Seats Request

```json
{
    "seats": 50
}
```

### Search Parameters

| Parameter | Example |
|---|---|
| name | Music |
| venue | Convention Centre |
| category | Concert |
| minPrice | 100 |
| maxPrice | 1000 |
| startDate | 2099-01-01 |
| endDate | 2099-01-31 |

Multiple filters can be combined in one request.

```text
/api/events/search?category=Concert&minPrice=100&maxPrice=1000
```

## Database Design

The database consists of three main entities:

- User: identity, email, password hash and role.
- Event: event information, price and available seats.
- Booking: user, event, ticket quantity, total price,
  booking time and status.

```mermaid
erDiagram
    USER ||--o{ BOOKING : creates
    EVENT ||--o{ BOOKING : receives

    USER {
        int id PK
        string name
        string email UK
        string password
        string role
        datetime createdAt
    }

    EVENT {
        int id PK
        string eventCode UK
        string name
        string venue
        string category
        datetime dateTime
        int ticketPricePaise
        int availableSeats
        datetime createdAt
        datetime updatedAt
        datetime deletedAt
    }

    BOOKING {
        int id PK
        int userId FK
        int eventId FK
        int tickets
        int totalPricePaise
        string status
        datetime bookedAt
    }
```

Prices are stored as integers in paise to reduce
floating-point precision problems.

The API converts stored amounts into rupees for
frontend display.

## Booking Consistency

Booking and cancellation use database transactions.

When booking tickets:

1. Validate the ticket quantity.
2. Verify event eligibility and sufficient seats.
3. Atomically deduct available seats.
4. Create the booking with the original total price.
5. Commit the transaction.

If an operation fails, the transaction is rolled back.

Cancellation updates a confirmed booking and restores
its ticket quantity within a transaction.

Conditional database updates prevent overbooking and
double cancellation.

A local write queue helps serialize booking-related
transactions within the single Express process using
SQLite.

## Screenshots

### Login

![Login Page](screenshots/login.png)

### Registration

![Registration Page](screenshots/registration.png)

### Upcoming Events

![Events Dashboard](screenshots/events-dashboard.png)

### Event Search and Filters

![Event Search](screenshots/event-search.png)

### Ticket Booking

![Booking Modal](screenshots/booking-modal.png)

### Successful Booking

![Booking Confirmation](screenshots/booking-confirmed.png)

### My Bookings

![My Bookings](screenshots/my-bookings.png)

### Cancellation

![Cancelled Booking](screenshots/booking-cancelled.png)

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

### Create Event

![Create Event](screenshots/add-event.png)

### Update Event

![Edit Event](screenshots/edit-event.png)

### Add Seats

![Add Seats](screenshots/add-seats.png)

## Testing

The application includes backend integration tests
and frontend component tests.

### Backend

```powershell
cd backend
npm test
npm run test:coverage
```

Backend tests use a separate SQLite test database
to avoid modifying development data.

The HTML coverage report is generated at:

```text
backend/coverage/lcov-report/index.html
```

### Frontend

```powershell
cd frontend
npm test
npm run lint
npm run build
```

### Test Reports

- [Backend Test Results](reports/backend-test-results.txt)
- [Frontend Test Results](reports/frontend-test-results.txt)
- [Frontend Lint Results](reports/frontend-lint-results.txt)
- [Production Build Results](reports/frontend-build-results.txt)
- [Manual Test Results](reports/manual-test-results.txt)

See the recorded reports for actual test counts,
pass/fail results and backend coverage.

## Test-Driven Development

The development workflow uses Red-Green-Refactor:

- Red: Write tests describing the required behaviour
  and verify that unimplemented functionality fails.
- Green: Implement the functionality and run the tests.
- Refactor: Improve structure and readability while
  preserving existing behaviour.

The Git history records development, testing,
implementation, debugging and refactoring changes.

Test coverage includes authentication, role-based
authorization, event validation, search filters, booking,
cancellation, seat management and frontend interactions.

## Security

- Password hashing using bcryptjs.
- JWT-based authentication.
- Backend role-based authorization.
- Booking ownership verification.
- Input validation and database constraints.
- Separate test and development databases.
- Environment-based configuration.
- No committed production secrets or database files.

## My AI Usage

### AI Tool Used

ChatGPT was used as an AI development assistant
throughout this assessment.

### How I Used AI

I used ChatGPT for:

- Understanding and breaking down the assessment requirements.
- Planning the backend and frontend architecture.
- Designing the Prisma database schema and API structure.
- Generating initial code and complete implementation drafts.
- Preparing backend integration tests and frontend tests.
- Understanding the Red-Green-Refactor workflow.
- Implementing authentication, authorization, event management,
  booking transactions and cancellation.
- Designing React components and Tailwind CSS layouts.
- Debugging PowerShell commands, API errors and code issues.
- Preparing documentation and reviewing submission requirements.

### Reflection on AI Usage

AI helped me organize the development process and reduce
the time required to write repetitive code and tests.

It also helped me understand database transactions,
atomic seat updates, role-based access control and the
importance of testing business rules.

AI-generated code was not assumed to be correct automatically.
During development, issues such as duplicate declarations,
missing event identifiers and authentication errors required
local execution, debugging and verification.

The assessment was developed incrementally with local
testing and Git commits. AI assistance included substantial
code generation, not only suggestions or autocomplete.

I recognize that AI-generated implementations need human
review, meaningful tests and an understanding of their
limitations before they are considered reliable.

### AI Transparency

AI-assisted commits include the following attribution:

```text
Co-authored-by: ChatGPT <AI@users.noreply.github.com>
```

The `prompts/` directory contains the assessment-related
AI conversation history or its share links.

## Current Limitations and Future Improvements

- SQLite is used for a simple local deployment.
- The booking write queue operates within one server process.
- The admin dashboard currently manages upcoming events.
- Deleted events retain their historical booking records.
- No real payment gateway is integrated.
- Authentication uses browser session storage.
- Production deployment would require additional security,
  accessibility and concurrency testing.

Potential future improvements include PostgreSQL,
payment integration, email confirmations, event image
uploads and distributed deployment.

## Author

Akshit Kumar

Developed as part of the Incubyte Event Ticket Booking
System TDD Kata assessment.
