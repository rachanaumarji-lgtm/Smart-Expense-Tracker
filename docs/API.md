# Smart Expense Tracker — REST API Documentation

## 1. Base URL

Docker Compose:

```text
http://localhost:8080/api
```

Local backend development:

```text
http://localhost:5000/api
```

## 2. Authentication

Protected endpoints require a valid JWT access token.

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

Access tokens expire after 15 minutes. Users must log in again after expiration.

## 3. Health Check

| Method | Endpoint | Authentication |
|---|---|---|
| GET | /health | No |

Example response:

```json
{
  "success": true,
  "message": "Smart Expense Tracker API is running"
}
```

## 4. Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Register a new user |
| POST | /auth/login | Authenticate a user |
| GET | /auth/me | Retrieve authenticated user information |

### Register User

POST /auth/register

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "ExamplePassword123!",
  "baseCurrency": "INR",
  "timezone": "Asia/Kolkata"
}
```

Registration automatically creates default income and expense categories.

### Login

POST /auth/login

```json
{
  "email": "user@example.com",
  "password": "ExamplePassword123!"
}
```

Successful authentication returns a JWT access token and public user information. Password hashes are never included in the response.

## 5. Category Endpoints

All category endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | /categories | Create a category |
| GET | /categories | List categories |
| GET | /categories/:id | Retrieve a category |
| PATCH | /categories/:id | Update a category |
| DELETE | /categories/:id | Archive a category |

### Create Category

```json
{
  "name": "Entertainment",
  "type": "EXPENSE",
  "color": "#9333ea",
  "icon": "wallet"
}
```

Supported category types:

- INCOME
- EXPENSE

### Category Query Parameters

| Parameter | Description |
|---|---|
| page | Page number |
| limit | Records per page |
| type | Income or expense |
| search | Category name search |
| archived | Filter archived categories |

Deleting a category archives it rather than permanently removing historical transaction references.

## 6. Transaction Endpoints

All transaction endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | /transactions | Create a transaction |
| GET | /transactions | List transactions |
| GET | /transactions/:id | Retrieve a transaction |
| PATCH | /transactions/:id | Update a transaction |
| DELETE | /transactions/:id | Delete a transaction |

### Create Transaction

```json
{
  "categoryId": "CATEGORY_UUID",
  "type": "EXPENSE",
  "amount": "1500.00",
  "currency": "INR",
  "description": "Monthly groceries",
  "date": "2026-12-01T10:00:00.000Z"
}
```

The backend automatically calculates:

- Base currency
- Converted amount
- Exchange rate
- Exchange-rate date
- Exchange-rate source

Financial amounts are handled using decimal arithmetic.

### Transaction Query Parameters

| Parameter | Description |
|---|---|
| page | Page number |
| limit | Records per page |
| type | Income or expense |
| categoryId | Filter by category |
| currency | Filter by original currency |
| search | Search transaction descriptions |
| from | Start date |
| to | End date |
| sort | newest or oldest |

### Supported Currency Codes

INR, USD, EUR, GBP, JPY, CAD, AUD, AED and SGD.

Foreign-currency conversion depends on exchange-rate availability from the configured external provider.

## 7. Budget Endpoints

All budget endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | /budgets | Create a monthly budget |
| GET | /budgets | List budgets |
| GET | /budgets/:id | Retrieve a budget |
| PATCH | /budgets/:id | Update a budget |
| DELETE | /budgets/:id | Delete a budget |

### Create Budget

```json
{
  "categoryId": "EXPENSE_CATEGORY_UUID",
  "amount": "5000.00",
  "month": 12,
  "year": 2026,
  "alertThreshold": 80,
  "alertsEnabled": true
}
```

Budgets are calculated using the user's base currency.

Budget responses include spending, remaining balance, utilization percentage and budget status.

### Budget Status Values

| Status | Description |
|---|---|
| SAFE | Spending remains below the applicable warning threshold |
| WARNING | Spending reaches the enabled warning threshold |
| LIMIT_REACHED | Spending reaches or exceeds the budget amount |

### Budget Query Parameters

- page
- limit
- categoryId
- month
- year

## 8. CSV Import Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /transactions/import/template | Download CSV template |
| POST | /transactions/import | Import transactions |

Authentication is required.

The import endpoint accepts multipart/form-data with a field named file.

### Example CSV

```csv
date,type,category,amount,currency,description
2026-12-01,INCOME,Salary,25000,INR,Monthly salary
2026-12-02,EXPENSE,Food,1500,INR,Groceries
2026-12-03,EXPENSE,Travel,500,INR,Transportation
```

### Import Restrictions

- Maximum file size: 2 MB
- Maximum records: 500
- Categories must already exist and belong to the authenticated user.
- Transaction dates must be valid.
- Amounts must be positive.
- Currency codes must be supported.

Valid rows are imported while invalid rows are reported individually.

Example import result:

```json
{
  "totalRows": 3,
  "imported": 2,
  "failed": 1,
  "errors": [
    {
      "row": 4,
      "message": "Invalid transaction data"
    }
  ]
}
```

Repeated imports may create duplicate transactions.

## 9. Receipt Parsing Endpoint

| Method | Endpoint | Description |
|---|---|---|
| POST | /receipts/parse | Upload and parse a receipt |

Authentication is required.

The endpoint accepts multipart/form-data with a field named file.

### Upload Restrictions

- Maximum file size: 5 MB
- Supported formats: JPEG, PNG and WebP

### Example Parsed Receipt

```json
{
  "merchant": "FRESH MART",
  "date": "2026-12-05",
  "currency": "INR",
  "items": [
    {
      "description": "Milk",
      "quantity": 2,
      "unitPrice": "30",
      "amount": "60.0000"
    }
  ],
  "subtotal": "305",
  "tax": "15.25",
  "total": "320.25",
  "isMock": true,
  "requiresReview": true
}
```

This is an abbreviated illustrative response.

Receipt OCR is intentionally implemented as a mock parser. It does not extract actual text from uploaded images and does not automatically create transactions.

## 10. Dashboard Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /dashboard/summary | Retrieve overall financial summary |
| GET | /dashboard/monthly | Retrieve monthly financial analytics |

Authentication is required.

### Overall Summary

Example response:

```json
{
  "success": true,
  "data": {
    "totalIncome": "25000",
    "totalExpenses": "2000",
    "balance": "23000",
    "currency": "INR",
    "transactionCount": 3
  }
}
```

### Monthly Summary

```http
GET /dashboard/monthly?year=2026&month=12
```

The monthly endpoint returns:

- Selected month and year
- Base currency and timezone
- Total income
- Total expenses
- Net balance
- Savings rate
- Transaction count
- Category spending breakdown
- Six-month financial trend

The current month is used when month and year are omitted.

## 11. Pagination

Category, transaction and budget list endpoints support pagination.

Example:

```http
GET /transactions?page=1&limit=10
```

Example response structure:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

The maximum page size is 100 records.

## 12. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created or transactions imported |
| 400 | Invalid request or validation failure |
| 401 | Missing or invalid authentication |
| 403 | Forbidden request |
| 404 | Resource not found |
| 409 | Resource conflict |
| 413 | Uploaded file or request too large |
| 422 | No valid CSV rows imported |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
| 503 | External service unavailable |

Example error response:

```json
{
  "success": false,
  "message": "Validation failed"
}
```

Validation responses may also include individual field errors.

## 13. Rate Limiting

| Operation | Limit |
|---|---|
| General API requests | 300 per 15 minutes |
| Failed login attempts | 10 per 15 minutes |
| Registration | 5 per hour |
| File uploads | 10 per 15 minutes |

Rate limiting currently uses in-memory storage.

## 14. Recurring Transaction Worker

Recurring transactions are processed by a separate background worker rather than public REST endpoints.

Supported frequencies:

- DAILY
- WEEKLY
- MONTHLY
- YEARLY

The worker runs on startup and follows a daily midnight UTC schedule.

It processes eligible recurring rules, creates transactions, updates nextRunAt and prevents duplicate scheduled occurrences.

Recurring rules can currently be managed through the database using Prisma Studio. Dedicated recurring-rule REST endpoints and frontend management pages are not implemented.

## 15. Security

- JWT authentication
- Bcrypt password hashing
- Zod input validation
- User-specific resource authorization
- CORS restrictions
- API rate limiting
- File upload validation
- Helmet security headers
- Non-cacheable sensitive API responses

The Docker Compose environment is intended for local development and demonstration. Public deployment requires HTTPS and additional production configuration.

All request examples in this document use illustrative values. Replace placeholder UUIDs and access tokens with valid values from your own application.