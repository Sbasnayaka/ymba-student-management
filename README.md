
# YMBA Student Management System

A full-stack Student Management System built for the YMBA FutureGen Technical Assessment.

## Features

- **JWT Authentication:** Secure access and refresh tokens with HttpOnly cookies, token rotation, and reuse detection.
- **Admin Panel:** Dashboard statistics, Student CRUD, Course CRUD, Enrollment management, CSV exports, and Audit Logs.
- **Student Portal:** Personal dashboard, profile management, enrolled courses view, and a Memory Match game widget.
- **Security:** Zod validation, role-based access control (RBAC), rate limiting, CSRF protection, and audit logging.
- **Dockerized:** Runs using Docker Compose (Application + PostgreSQL).
- **CI/CD:** GitHub Actions pipeline for linting, type checking, testing, and building.

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| Database | PostgreSQL 17 |
| ORM | Prisma 7 |
| Styling | Tailwind CSS v4 |
| Icons | Lucide Icons |
| Testing | Vitest |
| Containerization | Docker & Docker Compose |
| CI/CD | GitHub Actions |

## Getting Started

### Prerequisites

- Docker Desktop
- Node.js 22+ (only required for local development without Docker)
- Git

### Running with Docker (Recommended)

1. Clone the repository:

   ```bash
   git clone https://github.com/Sbasnayaka/ymba-student-management.git
   ```

2. Navigate to the project directory:

   ```bash
   cd <YOUR_PROJECT_DIRECTORY\ymba-student-management>
   ```

3. Create a `.env` file in the root directory using `.env.example` as a template.

4. Build and start the application:

   ```bash
   docker compose up --build -d
   ```

5. Access the application:

   - **Application:** http://localhost:3000
   - **API Documentation:** http://localhost:3000/api-docs

### Running Locally (Development)

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the PostgreSQL database:

   ```bash
   docker compose up -d db
   ```

3. Run database migrations:

   ```bash
   npx prisma migrate dev
   ```

4. Seed the database:

   ```bash
   npx prisma db seed
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

   **Windows alternative:** If SWC restrictions prevent the normal development server from starting, use:

   ```powershell
   .\dev.ps1
   ```

6. Open http://localhost:3000 in your browser.

## Test Credentials

The following credentials are provided for assessment and testing purposes.

| Role | Email | Password |
|---|---|---|
| Admin | admin@ymba.test | Password123! |
| Student | student1@ymba.test | Student123! |

> **Note:** These are development/testing credentials. Do not use them in a production environment.

## API Documentation

Interactive Swagger API documentation is available at:

http://localhost:3000/api-docs

Start the application before accessing the documentation.

## Git Workflow

The project follows a feature-branch development workflow.

| Branch | Purpose |
|---|---|
| `main` | Stable, deployable code |
| `develop` | Integration branch |
| `feature/*` | Individual feature development |

Features are developed in separate feature branches and merged into `develop` through Pull Requests. Once integration and testing are complete, `develop` is merged into `main`.

## Assessment Project

**YMBA FutureGen Technical Assessment**

This project demonstrates full-stack application development, authentication and authorization, database management, API development, security implementation, containerization, automated testing, and CI/CD practices.
