# Smart Expense Tracker

A full-stack personal finance management application designed to help users track income, expenses, budgets and recurring transactions. The application supports multi-currency conversion, financial analytics, secure authentication and Progressive Web App (PWA) functionality.

## Features

### Authentication and Security

- User registration and login
- JWT-based authentication
- Bcrypt password hashing with 12 salt rounds
- Protected API endpoints
- User-specific financial data isolation
- Zod request validation
- CORS restrictions and API rate limiting
- Helmet security headers

### Transaction Management

- Create, view, update and delete transactions through REST APIs
- Income and expense categorization
- Transaction filtering and pagination
- Multi-currency transactions
- Historical exchange-rate conversion
- Automatic base-currency calculation

### Financial Dashboard

- Total income
- Total expenses
- Net balance
- Add transaction form
- Recent transactions table
- Monthly financial summaries
- Income and expense bar chart
- Category spending donut chart
- Six-month financial trend line chart

### Category and Budget Management

- Category CRUD endpoints with category archiving
- Monthly category-based budgets
- Budget utilization calculation
- Spending threshold warnings
- Budget limit detection

### CSV Import and Receipt Parsing

- CSV transaction import endpoint
- Downloadable CSV template
- Individual row validation
- Partial-success import handling
- Receipt image upload
- Mock OCR receipt parsing with reviewable line items

### Recurring Transactions

- Daily scheduled background worker
- Daily, weekly, monthly and yearly recurrence support
- Automatic transaction generation
- Automatic next-run date calculation
- Duplicate occurrence prevention
- Support for active, paused and completed recurring rules

### Progressive Web App

- Installable application
- Application manifest and icons
- Service worker
- Offline connectivity detection
- Static application asset caching
- Responsive user interface

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Routing | React Router |
| API Communication | Axios |
| State Management | TanStack Query, React Context |
| Backend | Node.js, Express, TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| Authentication | JWT, Bcrypt |
| Validation | Zod |
| Currency Conversion | Frankfurter API, Prisma Decimal |
| Scheduling | Node Cron, Luxon |
| Testing | Vitest, Supertest, React Testing Library |
| PWA | Vite Plugin PWA, Workbox |
| Web Server | Nginx |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## System Architecture

```text
                User / Browser
                       |
                 React + PWA
                       |
                     Nginx
                       |
                  Express API
                       |
                    Prisma
                       |
                  PostgreSQL
                       |
              Recurring Rule Data
                       |
               Background Worker
```

The frontend communicates with the Express REST API. Prisma manages database operations, while PostgreSQL provides persistent storage. A separate background worker processes scheduled recurring transactions.

## Project Structure

```text
Smart-Expense-Tracker/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── jobs/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   └── worker.ts
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── public/
│   ├── scripts/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── tests/
│   │   ├── types/
│   │   └── utils/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── .env.compose.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Database Models

| Model | Purpose |
|---|---|
| User | Stores user accounts and preferences |
| Category | Stores income and expense categories |
| Transaction | Stores financial transactions |
| Budget | Stores monthly category budgets |
| RecurringRule | Stores recurring transaction schedules |
| ExchangeRate | Stores historical exchange rates |
| RefreshToken | Reserved schema for future refresh-token functionality |

## Getting Started

### Prerequisites

- Git
- Docker Desktop
- Docker Compose
- Node.js 22 or a compatible newer version for local development

### Docker Installation

1. Clone this repository and open the project directory.

2. Create the environment configuration.

For Windows PowerShell:

```powershell
Copy-Item .env.compose.example .env.compose
```

For Linux or macOS:

```bash
cp .env.compose.example .env.compose
```

3. Generate a secure database password.

```bash
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
```

4. Generate a secure JWT secret.

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

5. Replace the placeholder database password and JWT secret inside `.env.compose`.

6. Start the application.

```bash
docker compose --env-file .env.compose up -d --build
```

7. Open the application in your browser.

```text
http://localhost:8080
```

8. Register a new account and begin tracking transactions.

### Docker Services

| Service | Description |
|---|---|
| frontend | React application served by Nginx |
| backend | Express REST API |
| db | PostgreSQL database |
| migrate | Applies Prisma database migrations |
| worker | Processes recurring transactions |

### Check Container Status

```bash
docker compose --env-file .env.compose ps -a
```

### Stop the Application

```bash
docker compose --env-file .env.compose down
```

Database information is preserved in a persistent Docker volume. Do not use the `-v` option unless you intentionally want to delete the stored database.

## Environment Variables

| Variable | Description |
|---|---|
| POSTGRES_DB | PostgreSQL database name |
| POSTGRES_USER | PostgreSQL username |
| POSTGRES_PASSWORD | Secure database password |
| JWT_SECRET | Secret used for signing JWTs |
| BCRYPT_ROUNDS | Password hashing cost |
| CORS_ORIGINS | Allowed frontend origins |
| APP_ENV | Application environment |
| FRONTEND_PORT | Published frontend port |

Actual environment files containing credentials must never be committed to version control.

## API Overview

For detailed endpoints, request examples and response formats, see the [REST API Documentation](docs/API.md).

The application provides REST APIs for:

- Authentication
- Categories
- Transactions
- Budgets
- CSV import
- Receipt parsing
- Dashboard summaries
- Monthly financial analytics

The API health endpoint is available at:

```text
GET /api/health
```

Protected endpoints require an authorization header:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Automated Testing

### Backend

```bash
cd backend
npm ci
npx prisma generate
npm test
npm run build
```

### Frontend

```bash
cd frontend
npm ci
npm test
npm run build
```

### Verified Test Results

| Test Category | Passed |
|---|---:|
| Authentication | 6 |
| Currency conversion | 5 |
| Recurring transactions | 5 |
| API security | 7 |
| Currency formatting | 2 |
| Offline detection | 2 |
| Total | 27 |

All 27 automated tests passed during local project verification. These tests are not a comprehensive end-to-end or security test suite.

Docker integration was also tested for application startup, database migrations, authentication, transaction creation, analytics, PWA functionality and database persistence.

## Continuous Integration

The project uses GitHub Actions to automatically verify code changes.

The CI workflow runs on pushes and pull requests targeting the main branch and supports manual execution.

Automated checks include:

- Backend dependency installation
- Prisma Client generation and schema validation
- Backend automated tests and TypeScript compilation
- Frontend automated tests
- PWA icon generation and production build
- Production dependency security audits
- Backend, migration and frontend Docker image builds

The workflow configuration is available in `.github/workflows/ci.yml`.

## Security Considerations

- Passwords are stored as Bcrypt hashes.
- JWT access tokens expire after 15 minutes.
- Financial records are scoped to authenticated users.
- Request data is validated using Zod.
- File uploads have size and format restrictions.
- Sensitive API responses are marked as non-cacheable.
- Backend and database ports are not published by Docker Compose.
- Application containers run using non-root users.
- Environment secrets are excluded from Git.
- Production HTTPS enforcement is implemented at the middleware level.

## Current Limitations

- Receipt OCR is intentionally implemented as a mock parser rather than a real OCR engine.
- Category and budget management, CSV import and receipt parsing are available through APIs without dedicated frontend pages.
- Recurring rules are processed by the background worker without a dedicated management interface.
- Automatic JWT refresh is not implemented.
- The PWA supports offline detection and static asset caching, but not offline financial transactions.
- Exchange-rate availability depends on the external currency conversion provider.
- Rate limiting uses in-memory storage.
- Docker Compose is configured for local use. Public deployment requires additional HTTPS and reverse-proxy configuration.
- Savings goals, notifications and PDF reports remain potential future enhancements.

## Dependency Maintenance

Dependency overrides were introduced to resolve reported npm audit vulnerabilities.

Backend overrides:

- effect: 3.22.6
- deepmerge-ts: 8.0.2

Frontend overrides:

- glob: 14.0.6
- minimatch: 11.0.10

These overrides include major-version changes and should be reviewed when upstream dependencies are updated. Local builds, automated tests and application integration checks passed after the overrides were introduced.

## Future Enhancements

- Real receipt OCR integration
- Dedicated budget and category management pages
- Recurring transaction management interface
- Savings goals
- Financial notifications
- PDF report generation
- Automatic token refresh
- Offline transaction synchronization
- Production cloud deployment

## Project Objective

The objective of Smart Expense Tracker is to simplify personal financial management by combining secure transaction tracking, automated recurring expenses, currency conversion and interactive financial analytics within a single accessible application.