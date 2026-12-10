# AccessFlow – Multi-Tenant Access Management Platform

**Simplifying Resource Access Through Secure Requests, Approvals & Automated Provisioning.**

AccessFlow is a multi-tenant access management platform designed to help organizations manage, monitor, and control access to their resources through a centralized system.

It provides a structured workflow for requesting access, reviewing approvals, granting permissions, tracking activities, and managing access expiration — with GitHub integration for resource access provisioning.

---

## Overview

Managing access to organizational resources manually can become complicated, especially when multiple employees, teams, and resources are involved.

AccessFlow aims to solve this problem by providing a centralized platform where organizations can:

- Manage members and approvers.
- Connect and synchronize GitHub repositories.
- Submit and review access requests.
- Approve or reject access requests through role-based workflows.
- Grant and revoke resource access.
- Set time-based access permissions.
- Track activities through audit logs.

The platform follows a multi-tenant architecture to keep organizational data isolated and secure.

## Key Features

### Authentication & Authorization
- Secure authentication using JWT.
- Password hashing.
- Role-based access control.
- Role-specific dashboards and permissions.
- Email OTP verification and password recovery (where enabled).

### Multi-Tenant Organization Management
- Organization-based resource and user management.
- Organization-level data isolation.
- Separate administrative environments for different organizations.

### Role-Based Access Control

AccessFlow supports four primary roles:

| Role | Responsibilities |
|---|---|
| SUPER_ADMIN | Platform-level organization and user management. |
| ADMIN | Organization management, integrations, resources, members, approvals and access grants. |
| APPROVER | Reviews and decides eligible access requests based on assigned permissions. |
| MEMBER | Browses available resources, requests access and tracks personal grants and requests. |

### Access Request & Approval Workflow
- Members can request access to available resources.
- Approvers can review assigned requests.
- Administrators can manage approval and granting workflows.
- Request status tracking.
- Prevention of unauthorized approval actions.

### GitHub Integration
- GitHub App integration.
- Repository synchronization.
- GitHub resource management.
- Automated collaborator invitation after access approval and granting.
- Access revocation through GitHub integration.

### Time-Based Access Management
- Configurable access durations.
- Automatic expiration handling.
- Revocation of expired access.
- Centralized access grant management.

### Audit Logs
- Organization-level activity tracking for administrators.
- Personal activity logs for users.
- Tracking of important access management actions.

---

## Application Workflow

```mermaid
flowchart TD
    A[Organization Setup] --> B[Connect GitHub App]
    B --> C[Sync GitHub Repositories]
    C --> D[Member Requests Access]
    D --> E[Approval Workflow]
    E --> F{Request Decision}
    F -->|Rejected| G[Request Rejected]
    F -->|Approved| H[Admin Grants Access]
    H --> I[GitHub Collaborator Invitation]
    I --> J[Access Grant Created]
    J --> K[Access Expiration / Revocation]
    K --> L[Audit Logs Updated]
```

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JSON Web Tokens (JWT) |
| GitHub Integration | GitHub Apps, Octokit |
| API Communication | REST APIs |
| Version Control | Git & GitHub |

---

## Architecture

AccessFlow follows a frontend-backend architecture with PostgreSQL as its primary database.

```mermaid
flowchart TB
    U[Users / Organizations]
    FE[React Frontend]
    API[Node.js + Express Backend]
    AUTH[JWT Authentication & RBAC]
    ORM[Prisma ORM]
    DB[(PostgreSQL Database)]
    GH[GitHub App Integration]
    
    U --> FE
    FE --> API
    API --> AUTH
    AUTH --> ORM
    ORM --> DB
    API <--> GH
```

---

## Screenshots

Screenshots of the application will be added here.

| Application Section | Screenshot |
|---|---|
| Login & Signup | Coming Soon |
| Admin Dashboard | Coming Soon |
| Access Requests | Coming Soon |
| Access Grants | Coming Soon |
| Approver Dashboard | Coming Soon |
| Member Dashboard | Coming Soon |
| Audit Logs | Coming Soon |

---

## Security Considerations

Security is an important part of AccessFlow's architecture.

- JWT-based authentication.
- Password hashing.
- Role-based API authorization.
- Organization-level data isolation.
- Backend-side permission validation.
- Secure handling of GitHub App credentials.
- OTP-based verification and recovery where implemented.
- Restricted access to organization-specific information.

Sensitive credentials and environment variables are not intended to be exposed in the frontend or committed to version control.

---

## Local Development Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd Access-Flow
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure the required environment variables.

Example:

```env
PORT=3000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret

GITHUB_APP_ID=your_github_app_id
GITHUB_PRIVATE_KEY_PATH=your_private_key_path
GITHUB_APP_SLUG=your_github_app_slug
GITHUB_INSTALL_STATE_SECRET=your_install_state_secret
```

Configure additional email/SMTP variables if email functionality is enabled.

Generate Prisma Client and apply database migrations:

```bash
npx prisma generate
npx prisma migrate dev
```

Start the backend using the development script configured in `package.json`.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend environment variables according to the existing application configuration.

Start the frontend using the development script configured in `package.json`.

---

## GitHub App Integration

AccessFlow uses GitHub Apps to connect organizational repositories and manage collaborator access.

The integration supports:

- GitHub App installation.
- Repository synchronization.
- Installation-based authentication.
- Collaborator invitations.
- Access revocation.

GitHub App credentials and private keys must remain securely stored on the backend.

---

## Future Improvements

Potential areas for further development:

- Additional third-party integrations.
- Advanced analytics and reporting.
- Enhanced notification system.
- More granular access policies.
- Advanced organization-level security controls.

---

## Project Goals

AccessFlow is built around the idea of making organizational access management more structured, transparent, and secure.

The goal is to reduce manual access management, improve accountability, and provide organizations with better control over who can access their resources and for how long.

---

## Author

**Dhruv**

- GitHub: https://github.com/dhruv-dev-89
- LinkedIn: https://www.linkedin.com/in/dhruv890/
- Project: AccessFlow

---

**Built with a focus on secure access management, automation, and scalable software architecture.**
