# E-Commerce Backend API

This is a production-ready RESTful API for an E-Commerce application built with NestJS, Prisma, and PostgreSQL. The project implements a modular architecture, secure authentication, and scalable database management.

## Tech Stack
- **Framework:** NestJS (TypeScript)
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Validation:** Class-validator & Class-transformer
- **Authentication:** JWT (Passport.js)
- **Documentation:** Swagger (OpenAPI)

## Core Features
- **Authentication:** JWT-based login, registration, and refresh token mechanism.
- **Product Management:** Full CRUD functionality with advanced filtering (price, category, status).
- **Category Taxonomy:** Hierarchical category management for product organization.
- **Order Processing:** Business logic for handling customer orders and inventory.
- **Data Integrity:** Robust validation using Global Pipes and Prisma relational constraints.
- **Query Transformation:** Automatic transformation of query parameters (e.g., converting string to boolean/number).
