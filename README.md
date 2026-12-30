# Barangay Document Request System

A web application for managing residents and barangay document requests of Barangay Piso, Banaybanay, Davao Oriental.
Final project for ITPE 130 – Integrative Programming and Technologies 2.

## Features
- Login with Admin and Staff roles
- Resident records with search, filter and pagination
- Configurable document types and fees
- Document requests: pending, approved, rejected, released
- Dashboard and date-filtered reports
- User management

## Tech Stack
| Part | Tools |
|---|---|
| Backend | Node.js, Express 5, TypeScript, Prisma 6, Zod, bcrypt, JWT |
| Database | MySQL / MariaDB (XAMPP) |
| Frontend (in progress) | React, TypeScript, Vite, React Router, Axios |

## Backend Setup
Requirements: Node.js 20+, XAMPP with MySQL started.

```bash
git clone <repository-url>
cd Barangay-Document-Request-System/server
npm install
cp .env.example .env    # then edit the values
npm run db:migrate
npm run db:seed
npm run dev
```
Check `http://localhost:5000/api/health`.

### .env.example
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
DATABASE_URL="mysql://root:@localhost:3306/bdrs_db"
JWT_SECRET=replace_with_a_random_string_of_32_or_more_characters
JWT_EXPIRES_IN=8h
SEED_ADMIN_USERNAME=admin
SEED_ADMIN_PASSWORD=replace_with_a_strong_password
```

## Documentation
- [API documentation](docs/API.md)
- [ERD](docs/ERD.md)
- [Backend guide](docs/BACKEND-GUIDE.md)
- [Postman collection](docs/postman_collection.json)

## Testing
Import `docs/postman_collection.json` into Postman, set the `adminPassword` collection variable, save, then run the whole collection in order.

## Team and Roles
| Member | Role |
|---|---|
| (name) | (role) |
| (name) | (role) |
