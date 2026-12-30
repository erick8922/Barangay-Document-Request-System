# API Documentation

Base URL: `http://localhost:5000/api`

All endpoints except `GET /health` and `POST /auth/login` need the header `Authorization: Bearer <token>`.

## Response format

Success:
```json
{ "success": true, "message": "...", "data": {} }
```
Error:
```json
{ "success": false, "message": "Validation failed", "errors": [{ "field": "purok", "message": "Purok is required" }] }
```
`204` responses have no body.

Status codes: 200 OK, 201 Created, 204 Deleted, 400 Invalid input or rule, 401 Not logged in, 403 Not allowed, 404 Not found, 500 Server error, 503 Database unavailable.

List endpoints accept `page` (default 1) and `limit` (default 10, max 100), and return:
```json
{ "items": [], "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 } }
```

## Health and Authentication

| Method | Endpoint | Access | Body | Success |
|---|---|---|---|---|
| GET | /health | Public | none | 200 |
| POST | /auth/login | Public | `{ "username", "password" }` | 200 |
| GET | /auth/me | Logged in | none | 200 |

Login response:
```json
{ "success": true, "message": "Login successful",
  "data": { "token": "<jwt>", "user": { "id": 1, "username": "admin", "fullName": "System Administrator", "role": "ADMIN" } } }
```

## Residents (Admin, Staff)

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | /residents?search=&sex=&civilStatus=&purok= | 200 | 400 |
| GET | /residents/:id | 200 | 404 |
| POST | /residents | 201 | 400 |
| PUT | /residents/:id | 200 | 400, 404 |
| DELETE | /residents/:id | 204 | 400 (has requests), 404 |

Body for POST and PUT (`middleName`, `suffix`, `contactNumber` are optional):
```json
{ "firstName": "Juan", "middleName": "Santos", "lastName": "Dela Cruz", "suffix": null,
  "birthDate": "1990-05-12", "sex": "MALE", "civilStatus": "SINGLE", "purok": "Purok 1", "contactNumber": "09171234567" }
```
Sample `data`: the same fields plus `id`, `createdAt`, `updatedAt`.

## Document Types (view: Admin, Staff; change: Admin)

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | /document-types?search=&isActive=true | 200 | 400 |
| GET | /document-types/:id | 200 | 404 |
| POST | /document-types | 201 | 400, 403 |
| PUT | /document-types/:id | 200 | 400, 403, 404 |
| DELETE | /document-types/:id | 204 | 400 (has requests), 403, 404 |

Body (`fee` and `isActive` are required on PUT):
```json
{ "name": "Cedula", "description": "Community tax certificate", "fee": 50, "isActive": true }
```
Sample `data`: the same fields plus `id`, `createdAt`, `updatedAt`.

## Document Requests (Admin, Staff)

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | /requests?search=&status=&residentId=&documentTypeId=&dateFrom=&dateTo= | 200 | 400 |
| GET | /requests/:id | 200 | 404 |
| POST | /requests | 201 | 400 |
| PUT | /requests/:id (pending only) | 200 | 400, 404 |
| PATCH | /requests/:id/status | 200 | 400, 404 |
| DELETE | /requests/:id (pending only) | 204 | 400, 404 |

Body for POST and PUT:
```json
{ "residentId": 1, "documentTypeId": 1, "purpose": "Employment requirement" }
```
Body for PATCH (one of):
```json
{ "status": "APPROVED" }
{ "status": "RELEASED" }
{ "status": "REJECTED", "rejectionReason": "Incomplete requirements" }
```
Allowed changes: PENDING to APPROVED or REJECTED, APPROVED to RELEASED.

Sample `data`:
```json
{ "id": 1, "requestNo": "DR-2026-0001", "purpose": "Employment requirement", "status": "PENDING",
  "rejectionReason": null, "requestedAt": "2026-12-30T04:12:39.385Z", "approvedAt": null, "releasedAt": null,
  "resident": { "id": 1, "fullName": "Juan Dela Cruz" },
  "documentType": { "id": 1, "name": "Barangay Clearance", "fee": 0 } }
```

## Reports (Admin, Staff)

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | /reports/dashboard | 200 | 401 |
| GET | /reports/summary?dateFrom=&dateTo= | 200 | 400 |

Dashboard `data`:
```json
{ "totalResidents": 3, "counts": { "total": 3, "pending": 2, "approved": 0, "rejected": 0, "released": 1 }, "recentRequests": [] }
```
Summary `data`:
```json
{ "dateFrom": "2026-12-01", "dateTo": "2026-12-31",
  "counts": { "total": 3, "pending": 2, "approved": 0, "rejected": 0, "released": 1 },
  "byDocumentType": [{ "documentTypeId": 1, "name": "Barangay Clearance", "total": 3 }] }
```

## Users (Admin only)

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | /users?search= | 200 | 403 |
| GET | /users/:id | 200 | 404 |
| POST | /users | 201 | 400 |
| PUT | /users/:id | 200 | 400, 404 |
| DELETE | /users/:id | 204 | 400 (own account), 404 |

Body (`password` is optional on PUT, `isActive` is required on PUT):
```json
{ "username": "staff1", "password": "Staff12345", "fullName": "Staff One", "role": "STAFF", "isActive": true }
```
Sample `data` (the password is never returned):
```json
{ "id": 2, "username": "staff1", "fullName": "Staff One", "role": "STAFF", "isActive": true,
  "createdAt": "2026-12-30T04:36:35.627Z", "updatedAt": "2026-12-30T04:36:35.627Z" }
```
