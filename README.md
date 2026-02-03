
# 🏗️ Fullstack Node.js / Vue 3 Engineering Challenge

This repository is built with a focus on **Type Safety**, **Scalability**, and **Maintainability**. As part of this evaluation, I have implemented the following architectural tracks:

* **🌱 Track D — Data Seeding & Fixtures Challenge**: A robust, environment-aware seeding engine.
* **📂 Track C — API Expansion (Nested Data Model)**: Implementation of a nested `UserSettings` resource with strict access control.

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
* **API Documentation (Swagger):** `http://localhost:3000/api-docs`

---

## 📂 Track C: Nested Data Model & Authorization

I implemented a nested **User Settings** system that demonstrates complex resource relationships and fine-grained access control (RBAC + Ownership).

### **Implementation Highlights**

* **Nested Routing:** Mounted at `/users/:id/settings` using Express `mergeParams` to maintain context across router boundaries.
* **Implicit Upsert:** The `GET` endpoint implements a "Find or Create" pattern. If a user exists but has no settings record, the system transparently initializes them with default values.
* **Advanced Authorization:** * **Owner Access:** Users can only view/edit their own settings.
* **Admin Override:** Administrators have global "God Mode" access to all user settings.
* **Logic Safety:** Uses De Morgan’s Laws-compliant logic (`NOT Admin AND NOT Owner`) to prevent unauthorized leaks.



### **Core Assumptions**

* **One-to-One:** Each user has exactly one settings profile.
* **Authentication:** All settings routes require a valid JWT (checked via `authGuard`).

---

## 🛠 Database Seeding (Track D)

I've implemented a dual-path seeding strategy to handle both development agility and production-ready system states.

| Strategy | Environment | Command | Source | Logic |
| --- | --- | --- | --- | --- |
| **Development** | `development` | `npm run db:seed` | `faker.js` | Generates 300+ fake users for UI testing. |
| **Production** | `production` | `npm run db:seed:prod` | `seed.production.csv` | Syncs system-critical accounts via `upsert`. |

### **Key Trade-offs**

* **Hashing Strategy:** Single hash reuse in Dev (Speed) vs. unique hashes in Prod (Security).
* **DB Operations:** `createMany` in Dev (Bulk Performance) vs. `upsert` in Prod (Consistency/Safety).
* **Isolation:** Script resides in `prisma/` to decouple tooling from application source code.

---

## 🏗 Architecture Principles

* **Layered Monolith:** Router → Controller → Service → Repository.
* **Validation:** Strict input validation using **Zod**.
* **Type Safety:** End-to-end TypeScript from the Prisma schema to the Vue 3 frontend.
* **Logging:** Structured JSON logging via **Pino**.


---
