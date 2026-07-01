# Auto Parts Warehouse Manager

A role-based auto parts warehouse management system with inventory tracking, supplier management, sales processing, and granular search capabilities.

## Tech Stack

### Frontend
- Next.js 15 (React), TypeScript
- Tailwind CSS
- JWT authentication

### Backend
- NestJS 11 (Node.js), TypeScript
- Sequelize ORM, PostgreSQL
- JWT & Passport authentication, Bcrypt hashing

### Deployment
- Docker & Docker Compose (3 services: frontend, backend, PostgreSQL)

## Roles

| Role | Capabilities |
|------|-------------|
| **Guest** | Browse parts, view inventory |
| **Worker** | Manage parts, process sales, handle suppliers |
| **Administrator** | Full access: user management, supplier management, inventory oversight, all CRUD operations |

## Key Features

- **Authorization system** — three-tier role-based access control (Guest, Worker, Admin)
- **Part types management** — add, remove, and organize auto part categories
- **Parts management** — add parts with or without new type creation, bypass supply workflow
- **Stock write-off** — remove parts from inventory bypassing sales
- **Supplier management** — add, remove, and update supplier information
- **User management** — add and remove system users
- **Sales processing** — complete checkout and transaction recording
- **Inventory visibility** — real-time stock overview for administrators
- **Search system** — search by part number, type name, contract number, supplier name, and article code across dedicated pages
- **Filtering** — filter auto parts by multiple criteria
