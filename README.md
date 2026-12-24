# Vehicle Service Centre Job Card Management System

A full-stack academic Java project for managing work at a vehicle service workshop.

| Layer | Technology |
|---|---|
| Frontend | Angular 19, TypeScript, reactive forms, Router, HttpClient, Bootstrap 5, CSS |
| Backend | Java 17+, Spring Boot 3.4, Spring MVC REST, Jakarta Bean Validation, Spring Data JPA |
| Database | MySQL 8.0.16+ (InnoDB) |
| Testing | Postman collection, JUnit 5 / Mockito, SQL validation queries |

## 1. Problem and solution

Paper job cards make it difficult to see work progress, promised dates and costs. This project registers customers and their vehicles, schedules bookings, creates job cards, assigns technicians, records tasks and estimates labour cost. A dashboard highlights deadlines and statuses.

**Objective:** digitize booking through job completion with exactly five persistent entities. Target users: service advisors, workshop supervisors and technicians; customers are represented by records.

**Out of scope:** spare-parts inventory, payment, invoicing gateway, insurance claims and authentication/security. This is a local educational application, not production-ready software.

## 2. Folder structure

    vehicle-service-centre/
      backend/
        pom.xml
        src/main/java/com/workshop/
          WorkshopApplication.java
          config/       CORS configuration
          controller/   REST API endpoints
          entity/       JPA entities and task value object
          repository/   Spring Data JPA access
          service/      Business rules and CRUD
          error/        JSON API error handling
        src/main/resources/application.properties
        src/test/java/com/workshop/BusinessRulesTest.java
      frontend/
        package.json
        angular.json
        proxy.conf.json
        src/app/        Angular pages, models, reusable UI, HTTP services
        src/main.ts
        src/styles.css
      database/
        schema.sql
        sample-data.sql
        validation-queries.sql
      docs/
        ER-diagram.png
        ER-diagram.pdf
        ER-diagram.dot
        DEMO-AND-TESTING.md
      postman/
        Vehicle-Service-Centre.postman_collection.json

## 3. How to run on your computer

Install these first:

- JDK 17 or 21 (verify with `java -version`)
- Apache Maven 3.9+ (verify with `mvn -v`)
- Node.js 20.19+ or 22 LTS (verify with `node -v` and `npm -v`)
- MySQL Server 8.0.16+ and optionally MySQL Workbench
- IntelliJ IDEA or VS Code, and Postman

Extract the ZIP and open the **vehicle-service-centre** folder in your IDE.

### Step 1 — Create MySQL database

Start your MySQL server. In MySQL Workbench, connect to your local server, open `database/schema.sql` and execute the entire script. It creates the database and all five InnoDB tables.

Optionally run `database/sample-data.sql` **once on an empty database** to see fictional sample records immediately. The script uses relative dates so the dashboard contains an overdue job and a coming appointment.

Alternatively, from the project root:

    mysql -u root -p < database/schema.sql
    mysql -u root -p < database/sample-data.sql

The command prompts for your MySQL password. Use Workbench instead if your shell does not support input redirection.

### Step 2 — Start the Java backend

Open a terminal in the extracted project.

Windows PowerShell:

    cd backend
    $env:DB_USER="root"
    $env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
    mvn spring-boot:run

macOS/Linux terminal:

    cd backend
    export DB_USER=root
    export DB_PASSWORD='YOUR_MYSQL_PASSWORD'
    mvn spring-boot:run

Replace the placeholder with your own local MySQL password; do not commit or share it. If using a different MySQL host or port, set `DB_URL` to your JDBC URL. An empty local password may be left unset.

The backend listens on **http://localhost:8080**. Open **http://localhost:8080/api/customers** in your browser. You should see a JSON array, not an HTML page.

Hibernate uses `ddl-auto=validate` so it checks the SQL schema and does not delete or recreate your data. If the database does not exist or credentials are wrong, resolve that before starting Angular.

### Step 3 — Start Angular

Open a **second terminal** (leave Spring Boot running):

    cd frontend
    npm install
    npm start

Open **http://localhost:4200** in the browser.

Angular sends HTTP requests to `/api`. During development the Angular proxy forwards these requests to Spring Boot on port 8080. Spring Boot uses JPA to read/write MySQL; there is no JSON Server or mock API.

For a build use `npm run build`. To serve the production output, configure the hosting server to serve Angular's index for client-side routes and proxy `/api` to Spring Boot.

### Step 4 — Run tests

In the backend folder, with Maven installed:

    mvn test

These are Mockito-based service tests, not live database tests. For the real HTTP/MySQL workflow, import `postman/Vehicle-Service-Centre.postman_collection.json` into Postman, open Collection Runner, and run the requests in order with the backend and MySQL running. The collection uses unique demo business codes on each run and retains completed work for report evidence.

Open `database/validation-queries.sql` in Workbench after testing to see actual persisted rows and foreign keys.

To verify persistence, stop Spring Boot, start it again, refresh the Angular list and verify the same records remain.

## 4. Demonstration workflow

1. **Customers → New customer:** customer code, name, phone, email and address. Save.
2. **Vehicles → New vehicle:** registration, make, model, year, owner, fuel and odometer. Save.
3. **Service bookings → New booking:** choose vehicle, enter booking and preferred dates, complaint, and Booked status. Save.
4. **Technicians → New technician:** code, name, skill, phone, Available status. Save.
5. Open the booking and click **Create job card**. Select technician, opened and promised dates, then add one or more tasks and labour charges. Save as Open.
6. Edit the job card, change status to **In Progress**, save.
7. Edit again, mark every task Done, fill completion notes, then change status to **Completed** and save.
8. Open **Completed jobs** report, verify the new job appears. You can optionally deliver it from the detail screen.
9. Attempt to add the same registration again and enter a negative labour charge. The application's validators and backend reject invalid operations.

## 5. Business rules

- Customer, booking, technician and job-card business identifiers are unique. Vehicle registration is normalized to uppercase without spaces or hyphens before database uniqueness checks.
- Each vehicle belongs to exactly one customer and each booking belongs to exactly one vehicle.
- Bookings can be Booked, Confirmed or Cancelled. A new job automatically sets the booking to Job Created. A cancelled or already converted booking cannot generate another job. An existing job prevents editing or deleting its booking.
- A booking can have at most one job card, enforced by a unique foreign key.
- A new job starts Open. A technician is optional until work begins; only an Available technician can be newly allocated. Availability is manually managed in the technician directory, not automatically derived from workload.
- Allowed transitions: Open → In Progress; In Progress → On Hold or Completed; On Hold → In Progress; Completed → Delivered. Updating without a status change is permitted.
- Complete all tasks and enter completion notes to complete/deliver a job. Completed job details are locked; only delivery is allowed afterwards.
- Each task has description, decimal labour charge, and completion flag. Tasks are stored as JSON text inside JobCard, not as a sixth table. The backend adds charges and rejects a supplied total that does not match or is negative. Payment is not collected.
- Preferred date cannot precede booking date; promised date cannot precede opened date. The dashboard flags active jobs with promised dates in the past.
- Referenced records cannot be deleted. Only Open job cards can be deleted; deleting an Open job restores the booking to Confirmed. Completed/delivered job cards cannot be deleted. A technician can be marked Inactive rather than deleting assigned history.

## 6. REST API endpoint summary

Each of the five resources supports:

| Method | Path (example) | Purpose | Success |
|---|---|---|---|
| GET | /api/customers | Collection | 200 |
| GET | /api/customers/1 | Detail | 200 |
| POST | /api/customers | Create | 201 |
| PUT | /api/customers/1 | Update full record | 200 |
| DELETE | /api/customers/1 | Permitted delete | 204 |

Replace `customers` with `vehicles`, `service-bookings`, `technicians` or `job-cards`.

Other APIs:
- GET /api/dashboard — counts, job status totals, deadline alerts, upcoming bookings, total estimated labour.
- GET /api/dashboard/completed-jobs — Completed and Delivered records.

Error responses include a JSON `message` and, for bean validation, an `errors` object with field-level messages. Invalid input returns 400; missing IDs return 404; duplicate IDs, illegal status transitions and restricted deletions return 409.

### Example JSON request — POST /api/customers

    {
      "customerCode": "CUS-100",
      "fullName": "Demo Customer",
      "phone": "9000000100",
      "email": "demo@example.test",
      "address": "Demo address"
    }

## 7. Database relationships

Open **docs/ER-diagram.png**. The five persistent entities are Customer, Vehicle, ServiceBooking, Technician and JobCard.

- Customer 1 → 0..* Vehicle
- Vehicle 1 → 0..* ServiceBooking
- ServiceBooking 1 → 0..1 JobCard
- Technician 0..1 ← JobCard; a technician can be assigned 0..* job cards

All primary keys auto-increment. MySQL foreign keys enforce referential integrity; unique business identifiers and the booking foreign key prevent duplicates. Monetary values use DECIMAL(12,2); dates use DATE.

## 8. Project submission

Use the screenshot and test checklist in **docs/DEMO-AND-TESTING.md**. Capture actual application, Postman and MySQL screenshots after running the system. Fill your own group, student ID and submission date.

The source is prepared for local execution. The authoring environment does not include Maven, MySQL or cached Angular dependencies; a real end-to-end build and live persistence test must be performed on your machine before submitting. No screenshots or passing runtime results have been fabricated.
