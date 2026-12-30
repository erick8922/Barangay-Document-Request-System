# Entity Relationship Diagram

```mermaid
erDiagram
    RESIDENT ||--o{ DOCUMENT_REQUEST : "makes"
    DOCUMENT_TYPE ||--o{ DOCUMENT_REQUEST : "is requested in"

    USER {
        int id PK
        string username UK
        string passwordHash
        string fullName
        enum role "ADMIN, STAFF"
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    RESIDENT {
        int id PK
        string firstName
        string middleName "optional"
        string lastName
        string suffix "optional"
        date birthDate
        enum sex "MALE, FEMALE"
        enum civilStatus "SINGLE, MARRIED, WIDOWED, SEPARATED"
        string purok
        string contactNumber "optional"
        datetime createdAt
        datetime updatedAt
    }
    DOCUMENT_TYPE {
        int id PK
        string name UK
        string description "optional"
        decimal fee
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    DOCUMENT_REQUEST {
        int id PK
        int residentId FK
        int documentTypeId FK
        string purpose
        enum status "PENDING, APPROVED, REJECTED, RELEASED"
        string rejectionReason "optional"
        datetime requestedAt
        datetime approvedAt "optional"
        datetime releasedAt "optional"
        datetime updatedAt
    }
```

## Relationships
- One resident has many document requests (one-to-many).
- One document type has many document requests (one-to-many).
- `onDelete: Restrict` prevents deleting a resident or document type that has requests.
- Unique resident: first name + last name + birth date.
- `USER` is used for login and is not linked to other tables.
