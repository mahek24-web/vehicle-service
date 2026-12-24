# Demo and submission evidence

## Student details

| Field | Value |
|---|---|
| Group/Team/Batch | [Your group] |
| Student Name | [Your full name] |
| Student ID/Register Number | [Your ID] |
| Project Title | Vehicle Service Centre Job Card Management System |
| Course / Lab / Batch | [Your details] |
| Submission Date | [DD-MM-YYYY] |

## Screenshot checklist

Capture these on your own computer after successfully starting the system.

| Screenshot | What to capture |
|---|---|
| 1 — Project setup | IDE folder explorer: Angular `src/app`, Spring Boot controller/service/repository/entity folders, pom.xml, package.json, application.properties (hide passwords). |
| 2 — Dashboard | Dashboard with actual status counts, overdue / upcoming work and the sidebar. |
| 3 — Create | Fill customer form and capture the saved customer detail/list; repeat for vehicle as needed. |
| 4 — Read | Search the vehicle/customer list and open details. |
| 5 — Update | Edit an existing job's status or customer name; capture updated detail after refreshing. |
| 6 — Delete/status | Create/delete an unused test customer or cancel an unconverted booking; capture the resulting list/status. |
| 7 — Backend | Postman collection request and actual response for GET, POST, PUT, DELETE (or status). Include an invalid request returning 400/409. |
| 8 — Database | Execute validation-queries.sql; capture tables, actual sample rows, foreign key evidence and a completed job. |

## Test results worksheet

Do not mark Pass until you have executed the case in your real environment.

| Case | Steps/input | Expected result | Actual result |
|---|---|---|---|
| Create and read | Add customer then GET by ID / refresh UI | Saved record is displayed | Not run |
| Register vehicle | Select customer; enter unique registration | Vehicle persists with valid customer FK | Not run |
| Book service | Select vehicle and use valid dates | Booking saved as Booked | Not run |
| Allocate technician | Create available technician, then create Open card from booking | Card created, booking becomes Job Created | Not run |
| Update | Edit customer name then refresh | Updated name remains | Not run |
| Status workflow | Open → In Progress → Completed after all tasks done | Accepted; report includes completed job | Not run |
| Duplicate registration | Enter same registration (including lower case or hyphens) | 409; no duplicate row | Not run |
| Invalid input | Blank name or negative labour estimate | 400; no row saved | Not run |
| Duplicate job card | Create second card for same booking | 409; no duplicate card | Not run |
| Skip status | Open → Completed directly | 409; status unchanged | Not run |
| Delete restriction | DELETE a completed job | 409; job remains | Not run |
| Permitted delete | Create unused customer; delete and GET by ID | 204 then 404 | Not run |
| Persistence | Restart backend and reload list | Saved records remain in MySQL | Not run |

## How to explain during presentation

The frontend is Angular. The user enters details into forms, and the Angular HTTP service sends JSON requests to the Spring Boot backend. The controller receives the request, the service validates the business rules, and the JPA repository stores or retrieves information in MySQL. The API returns JSON, and Angular updates the page. Job cards link bookings and technicians; the task charges are added to calculate an estimated labour cost. The dashboard shows delayed work and completed work.

## Scope and limitations

- The database has exactly five persistent entities. Service tasks are embedded JSON notes with fields rather than a separate entity/table.
- No spare-parts inventory, actual invoice/payment collection, insurance claims, or authentication.
- Availability status is manually controlled; the application does not automatically optimize scheduling or technician workload.
- This is intended for a local single-workshop academic demonstration, not a production deployment.

## GitHub submission

Create a new repository, then from the extracted project root run:

    git init
    git add .
    git commit -m "Vehicle service centre job card management project"

Follow GitHub's instructions to add the remote and push. Never add your actual database password or other credentials. Alternatively submit the supplied source ZIP as allowed by the brief.
