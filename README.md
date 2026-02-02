# 🏗️ Fullstack Node.js / Vue 3 Engineering Challenge

This repository is built with a focus on **Type Safety**, **Scalability**, and **Maintainability**. As part of this evaluation, I have implemented the following architectural tracks:

* **🌱 Track D — Data Seeding & Fixtures Challenge**: A robust, environment-aware seeding engine.
* **[Track X]**: *(Placeholder for the second track you will inform me of later)*.

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <repository-name>

```

### 2. Set up Environment Variables

```bash
cp .env.example .env

```

### 3. Start the Stack

This project is fully dockerized. This command starts the PostgreSQL database and the Node.js API.

```bash
docker-compose up --build

```

* **API Base URL:** `http://localhost:3000`
* **API Documentation (Swagger):** `http://localhost:3000/docs`

---

## 🛠 Database Seeding

I've implemented a dual-path seeding strategy to handle both development agility and production-ready system states.

### Seeding the database

| Strategy | Environment | Command | Source | Logic |
| --- | --- | --- | --- | --- |
| **Development** | `development` | `npm run db:seed` | `faker.js` | Generates 300+ fake users for UI testing. |
| **Production** | `production` | `npm run db:seed:prod` | `seed.production.csv` | Syncs system-critical accounts via `upsert`. |
| **Docker (Manual)** | `any` | `docker-compose run --rm db-seed` | `Containerized` | Triggers the seed service within the Docker network. |

### **Core Assumptions**

* **Primary Key:** `email` is the unique, stable identifier for all users.
* **Environment Integrity:** `NODE_ENV` and `SEED_MODE` are accurately injected by the host or CI/CD.
* **Data Scale:** The fixture volume (300+ users)

### **Key Trade-offs**

* **Hashing Strategy:** Single hash reuse in Dev (Speed) vs. unique hashes in Prod (Security).
* **DB Operations:** `createMany` in Dev (Bulk Performance) vs. `upsert` in Prod (Consistency/Safety).
* **Parsing:** Manual CSV string-splitting (Zero-dependency/Lightweight) vs. Library parsing (Robustness).
* **Isolation:** Script resides in `prisma/` to decouple tooling from application source code.

### **Safety & Guardrails**

* **Environment Blocking:** Logical gates prevent `faker.js` from executing in production.
* **Idempotency:** `upsert` and `skipDuplicates` enable safe, repeated execution.
* **Exit Codes:** `process.exit(1)` ensures CI/CD pipelines fail if the seed state is invalid.
* **Resource Management:** Explicit `$disconnect()` prevents "zombie" connection pools and hanging processes.

---

### Key Features

* **Idempotency:** All seeds use Prisma `upsert` or `skipDuplicates`. You can run them multiple times without polluting the database.
* **Safety Guards:** The script checks `NODE_ENV`. It is physically impossible to run the Faker-based development seed in a production environment.
* **CSV Integration:** Production users are managed via `prisma/seed.production.csv`, making it easy for non-devs to manage initial system accounts.

---

## 🏗 Architecture Principles

* **Layered Monolith:** Router → Controller → Service → Repository.
* **Validation:** Strict input validation using **Zod**.
* **Type Safety:** End-to-end TypeScript from the Prisma schema to the Vue 3 frontend.
* **Logging:** Structured JSON logging via **Pino**.
