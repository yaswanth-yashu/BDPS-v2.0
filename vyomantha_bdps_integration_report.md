# Vyomanta LMS & BDPS Computers: Integration & CRM/CMS Architectural Design

This report provides a comprehensive codebase analysis and technical blueprint for integrating the **Vyomanta LMS/CRM** project into the **BDPS Computers** website. It outlines the proposed system architecture, database changes, page structures, and step-by-step implementation methodology required to achieve a unified, role-based platform.

---

## 1. Codebase Analysis Summary

### 1.1 BDPS Computers Website (Root Directory)
The root directory hosts a visitor-facing marketing and program catalog website.
*   **Tech Stack**: Next.js 15 (using TypeScript and React 19), Tailwind CSS, Lucide icons, Framer Motion, and Embla Carousel.
*   **Current Routing**:
    *   `/` (Home page with static showcase components)
    *   `/about` (Static company history)
    *   `/batches` (Static upcoming cohorts grid)
    *   `/courses` (Dynamic filtering of program catalog)
    *   `/courses/[slug]` (Dynamic program details loading from static file)
    *   `/hire-from-us` (Employer inquiry page)
    *   `/contact` (General inquiry page)
*   **Data Layer**: Currently fully static, importing data from [courses-data.ts](file:///e:/vyomantha/bdps%20instute/lib/courses-data.ts).
*   **Lead Capturing**: Uses an external Tally.so iframe embedded in a modal (`TallyModal.tsx`) for user inquiries.

### 1.2 Vyomanta Project (Subdirectory `/Vyomanta`)
Vyomanta is an advanced Learning Management System (LMS) with integrated AI tutoring, voice sessions, and document retrieval (RAG).
*   **Tech Stack**: Next.js 14 frontend (JavaScript/React 18), Python/Frappe backend container, TiDB (MySQL protocol) vector database, and Redis.
*   **Current Routing (Frontend)**:
    *   `/login` (User & admin authentication)
    *   `/admin` (Admin dashboard for course and cohort management)
    *   `/admin/courses` & `/admin/courses/[id]` (Course outline/syllabus manager - CMS)
    *   `/courses` (Interactive student study room with quiz/assignment tabs)
    *   `/coding-tutor` & `/general-tutor` (LangChain-based AI chat interfaces)
*   **Data Layer**: Dual system:
    *   **Frappe REST API / Whitelisted Python RPC** (`http://localhost:8080`): Handles user accounts, course structures, enrollments, quizzes, and batches.
    *   **Direct TiDB Connection (`pdf_resources_db` / `test`)**: Handles high-volume resources, vector embeddings, and chunk retrieval for RAG.

---

## 2. Integration Goal: The Unified Portal

We will unify these separate directories into a single Next.js application, using the **BDPS root project** as the entry point. The platform will support four distinct boundaries:
1.  **Visitor Side (Unauthenticated)**: BDPS marketing website with dynamically loaded course catalogs and a local lead/counseling capture form.
2.  **Admin Side (Authenticated - Administrator)**: Vyomanta CMS/CRM dashboard to manage courses, batches, invoices, and review incoming visitor leads, plus assign instructors to cohorts.
3.  **Instructor Side (Authenticated - Instructor/Tutor)**: Cohort-specific panel showing assigned batches, student enrollments, quiz results, and grading sheets.
4.  **User Side (Authenticated - Student)**: Interactive study rooms, quizzes, coding tutor, mandatory first-time enrollment form completion, and billing/invoice downloads.

```mermaid
flowchart TD
    %% Roles
    Visitor[Unregistered Visitor] -->|1. Browses Courses| VisitorCatalog[Dynamic Course Catalog]
    Visitor -->|2. Fills Form| LeadForm[Counseling / Inquiry Form]
    
    LeadForm -->|3. Submits Lead| DB[(TiDB Database / Frappe)]
    
    Admin[LMS Administrator] -->|4. Reviews Lead & Contacts| AdminCRM[Admin Leads Dashboard]
    DB --> AdminCRM
    AdminCRM -->|5. Creates Credentials| Credentials[Student Login Account]
    AdminCRM -->|Assigns Instructor to Batch| DB
    
    Instructor[Batch Instructor] -->|Logs In| InstructorPortal[Instructor Dashboard]
    DB --> InstructorPortal
    InstructorPortal -->|Manages Students under Batch| CohortList[Cohort Batches & Students]
    
    Student[Paid Student] -->|6. Logs In| Login[Login Portal]
    Credentials --> Login
    
    Login -->|7. Check Profile| ProfileCheck{First Time Login?}
    ProfileCheck -->|Yes| EnrollForm[Mandatory Enrollment Form]
    ProfileCheck -->|No| StudentDash[Student Dashboard]
    
    EnrollForm -->|Submits Profile| DB
    StudentDash -->|8. Accesses Study Room| Lessons[Course Material & AI Tutors]
    StudentDash -->|9. Invoice Click| PrintableInvoice[Dynamic Invoice Download]
    DB --> StudentDash
```

---

## 3. Database Schema Extensions (TiDB / Frappe)

To support lead tracking, detailed student profiles, instructor batch mappings, and invoice management, we will extend the database.

### 3.1 Visitor Lead Capture Table: `tabLMS Lead`
Stores inquiries submitted by non-registered visitors.
```sql
CREATE TABLE `tabLMS Lead` (
    name VARCHAR(140) PRIMARY KEY,       -- Lead UUID
    creation DATETIME(6) NOT NULL,
    modified DATETIME(6) NOT NULL,
    modified_by VARCHAR(140) NOT NULL,
    owner VARCHAR(140) NOT NULL,
    docstatus TINYINT NOT NULL DEFAULT 0,
    idx INT NOT NULL DEFAULT 0,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(140) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    interested_course VARCHAR(140),      -- Foreign key to `tabLMS Course`.name
    message TEXT,
    status VARCHAR(50) DEFAULT 'Pending',-- 'Pending', 'Contacted', 'Paid', 'Enrolled', 'Rejected'
    payment_collected DECIMAL(21,9) DEFAULT 0.0,
    notes TEXT,
    INDEX idx_lead_status (status),
    INDEX idx_lead_email (email)
);
```

### 3.2 Student Profile Table: `tabLMS Student Profile`
Stores detailed personal/demographic data filled by the student on their first login.
```sql
CREATE TABLE `tabLMS Student Profile` (
    name VARCHAR(140) PRIMARY KEY,       -- User email (matches `tabUser`.name)
    creation DATETIME(6) NOT NULL,
    modified DATETIME(6) NOT NULL,
    modified_by VARCHAR(140) NOT NULL,
    owner VARCHAR(140) NOT NULL,
    docstatus TINYINT NOT NULL DEFAULT 0,
    idx INT NOT NULL DEFAULT 0,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    address TEXT NOT NULL,
    gender VARCHAR(50) NOT NULL,
    date_of_birth DATE NOT NULL,
    qualification VARCHAR(255) NOT NULL, -- Educational background
    guardian_name VARCHAR(255),
    guardian_phone VARCHAR(50),
    profile_completed TINYINT DEFAULT 1, -- Flag indicating completed status
    INDEX idx_profile_user (name)
);
```

### 3.3 Batch Instructor Association
To assign batches to instructors, we will add an `instructor` column to the existing `tabLMS Batch` table.
```sql
ALTER TABLE `tabLMS Batch` ADD COLUMN `instructor` VARCHAR(140) NULL;
CREATE INDEX idx_batch_instructor ON `tabLMS Batch` (`instructor`);
```
*(Alternatively, a link is created using a new table `tabLMS Batch Instructor Mapping` to support multiple instructors per batch).*

### 3.4 Payments & Billing: `tabLMS Payment` (Existing & Enhanced)
This existing table (containing `billing_name`, `amount`, `currency`, `gstin`, `pan`, `payment_id`, `order_id`) will be used as the invoice source of truth. When the admin records a payment in the CRM, a row is inserted here which maps back to the student's `member` (email) and the `payment_for_document` (Course ID).

---

## 4. Architectural Implementation Blueprint

### 4.1 Unifying Frontend Frameworks
We will leverage Next.js's ability to host Javascript `.jsx` and TypeScript `.tsx` simultaneously by modifying `tsconfig.json`:
*   Enable `allowJs: true` and disable `checkJs: false`.
*   Migrate Vyomanta’s `components` (e.g. `CodingTutor.jsx`, `GeneralTutor.jsx`, `CoursePage.jsx`, `LessonPage.jsx`) into the root `components` folder under an `/lms` subdirectory.
*   Migrate Vyomanta’s client utilities (`lib/frappe.js`, `lib/db.js`, `lib/memory.js`) into the root `lib` folder.

### 4.2 Page Routing Structure (Merged App)
The root `app` folder will contain all routes, distinguished cleanly by credentials access requirements:

| URL Route | Access Level | Description / Content |
| :--- | :--- | :--- |
| `/` | Visitor | BDPS Homepage (hero, stats, CTAs) |
| `/about`, `/contact` | Visitor | General marketing pages |
| `/courses` | Visitor | Dynamically fetched catalog from `tabLMS Course` |
| `/courses/[slug]` | Visitor | Course details, chapters overview, and Lead submission form |
| `/login` | Public | Credentials page for students, instructors, and administrators |
| `/lms` | Student | Student dashboard showing enrolled courses, progress, and AI tutor portals |
| `/lms/enrollment-form` | Student | Mandatory profile completion form for first-time sign-ins |
| `/lms/lesson/[id]` | Student | Player for course videos, coding quizzes, and document attachments |
| `/lms/invoice/[id]` | Student | Printable, clean HTML invoice compiled from payment record |
| `/instructor` | Instructor | **(New Portal)** Shows batches assigned to the instructor |
| `/instructor/batches/[id]`| Instructor | **(New Portal)** Lists students enrolled in the batch, progress trackers, and quiz/assignment grading forms |
| `/admin` | Admin | Main dashboard showing course counts, alerts, and registration metrics |
| `/admin/leads` | Admin | **(New CRM Component)** Visitor inquiries tracker, status updates, payment collector, and credential creator |
| `/admin/courses` | Admin | CMS interface to add/modify courses, upload CSV resources, manage outlines |

---

## 5. Step-by-Step Integration Design

### Step 1: Database Migration
1.  Add new DocTypes `LMS Lead` and `LMS Student Profile` into Frappe's app declaration files or execute direct SQL DDL commands in TiDB to provision the `tabLMS Lead` and `tabLMS Student Profile` tables.
2.  Run the DDL statement: `ALTER TABLE tabLMS Batch ADD COLUMN instructor VARCHAR(140) NULL;` in TiDB.
3.  Enable access rights on these tables so the Next.js API client (running with Admin credentials) can perform insert/update actions.

### Step 2: Dynamic Visitor Catalog (CMS-Driven)
1.  Modify `components/sections/CourseGrid.tsx` and `components/sections/AllCoursesFilter.tsx` in BDPS to replace the static `COURSES` import.
2.  Implement a Server Component fetch or Next.js API route `/api/courses` that connects to the database via `lib/db.js` (querying `SELECT * FROM \`tabLMS Course\` WHERE published = 1`) or calls `get_courses_optimized` from Frappe.
3.  Rewrite `/courses/[slug]` to load dynamically using parameters retrieved from the database.

### Step 3: Local Visitor Lead Form (CRM Lead Gen)
1.  Replace the `TallyModal` with an inline/modal **Enrollment Counseling Form** built directly in React/Tailwind.
2.  Create a Next.js API route `POST /api/leads` that:
    *   Validates user input (Name, Email, Phone, Course, Message).
    *   Inserts the record into `tabLMS Lead` with a status of `Pending`.
3.  Add visual success feedback state to notify visitors that an administrator will contact them shortly.

### Step 4: Admin CRM Leads & Batch Assignments
1.  Create the admin CRM page at `/admin/leads` inside the Next.js router.
2.  Add grid controls to search and filter leads by status (`Pending`, `Contacted`, `Paid`, `Enrolled`).
3.  Add action triggers for the Administrator:
    *   **Record Payment & Enrol**: Open a modal to record invoice details (Amount, GSTIN, PAN) and create the student credentials (username/email, password). This inserts a row in `tabUser`, assigns the `Student` role in `tabUser Role`, and creates a batch enrollment record.
4.  Enhance `/admin/batches` to allow selecting an Instructor (dropdown from `tabUser` where role is `Instructor`) and save it to the batch record.

### Step 5: Instructor Portal (Batch & Student Monitoring)
1.  Add a route `/instructor` in Next.js.
2.  When logged in as an Instructor, query the database:
    *   Batches: `SELECT * FROM \`tabLMS Batch\` WHERE instructor = {logged_in_email}`.
3.  For a selected batch, display the enrolled student roster:
    *   Students: `SELECT e.member, e.member_name, e.progress, e.current_lesson, p.phone FROM \`tabLMS Batch Enrollment\` e LEFT JOIN \`tabLMS Student Profile\` p ON e.member = p.name WHERE e.batch = {batch_id}`.
4.  Add a grading page `/instructor/batches/[id]/grading` displaying quiz/assignment attempts for batch members (retrieved from `tabLMS Quiz Submission` / `tabLMS Assignment Submission`), allowing the instructor to review, add feedback, and set grades.

### Step 6: Student Login & Mandatory Profile Form
1.  Implement a global middleware or custom wrapper in `/lms` layouts to verify if the authenticated student has a profile:
    *   Query `tabLMS Student Profile` for the active email.
    *   If no profile exists, block standard dashboard navigation and redirect them to `/lms/enrollment-form`.
2.  Build the `/lms/enrollment-form` page containing fields for Address, Gender, Date of Birth, Education, and Parent Contact details.
3.  Upon submission, write the profile row to `tabLMS Student Profile` and redirect the student to `/lms` (LMS Study Rooms).

### Step 7: Billing & Printable Invoices
1.  Create `/lms/invoice/[id]` where `id` represents the name/UUID of a payment row in `tabLMS Payment`.
2.  Fetch data from `tabLMS Payment` and join with `tabLMS Course` to retrieve billing metadata, amounts, and program titles.
3.  Render a premium, branded HTML receipt utilizing Tailwind print utilities (`@media print`) so students can click "Print Invoice" and cleanly export it to PDF via their browser's native capabilities.

---

## 6. Security & RLS Compliance

1.  **Lead Privacy**: Direct queries to `tabLMS Lead` must be restricted to users holding the `Administrator` role.
2.  **Instructor Privacy**: Instructors can only query data for students who are enrolled in their assigned batches. The API endpoint `/api/instructor/students` must perform a backend check:
    *   Verify the requested batch is assigned to the current user email in `tabLMS Batch` before executing student queries.
3.  **Profile Privacy**: Students can only select or update their own profile matching their active session email. Admins and assigned instructors can view student profiles.
4.  **Invoice Security**: A student can only view/download invoice pages where `member` matches their authenticated session email. Access is validated on each render to prevent ID-harvesting.
