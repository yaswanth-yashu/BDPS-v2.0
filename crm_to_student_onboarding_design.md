# System Architecture Design: CRM Lead Conversion, Student Onboarding, and Course Access Restrictions

This document details the architectural layout, database schemas, API specs, and front-end wireframe structures to implement the CRM Lead Conversion to Student lifecycle, first-time onboarding collection, and payment-locked course access control.

---

## 1. Architectural Overview & Data Flow

The lifecycle consists of three distinct phases:

```mermaid
graph TD
    %% Phase 1
    subgraph Phase1 ["Phase 1: CRM Conversion (Admin)"]
        Lead[Lead Table] -->|Click Pencil Edit| Modal[Conversion Modal]
        Modal -->|Trigger API| API_Convert[POST /api/admin/leads/convert]
        API_Convert -->|1. Create User| DB_User[(tabUser)]
        API_Convert -->|2. Create Profile| DB_Profile[(tabLMS Student Profile)]
        API_Convert -->|3. Enroll Course| DB_Enroll[(tabLMS Enrollment)]
    end

    %% Phase 2
    subgraph Phase2 ["Phase 2: First-Time Onboarding (Student)"]
        Login[Student Logs In] -->|Check onboarding_complete| Interceptor{Is onboarding_complete == 0?}
        Interceptor -->|Yes| Screen[Onboarding Screen]
        Screen -->|POST /api/student/onboarding| API_Onboard[Save metadata & set onboarding_complete = 1]
        Interceptor -->|No| Dashboard[Student Dashboard]
    end

    %% Phase 3
    subgraph Phase3 ["Phase 3: Course Access Control"]
        Dashboard -->|Fetch Registered Courses| API_Courses[GET /api/student/courses]
        API_Courses -->|SELECT FROM tabLMS Enrollment| DB_Enroll
        API_Courses -->|Filter and Render| UI_Courses[Display Enrolled Courses Only]
    end
```

---

## 2. Database Schema Extensions

### A. New Schema: `tabLMS Student Profile`
This table holds the onboarding metadata, first-time login flags, and is mapped directly to the Frappe `User` table.

```sql
CREATE TABLE `tabLMS Student Profile` (
  `name` VARCHAR(140) NOT NULL PRIMARY KEY, -- Matches User email
  `creation` DATETIME(6) DEFAULT NULL,
  `modified` DATETIME(6) DEFAULT NULL,
  `modified_by` VARCHAR(140) DEFAULT NULL,
  `owner` VARCHAR(140) DEFAULT NULL,
  `full_name` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(40) DEFAULT NULL,
  `location` VARCHAR(140) DEFAULT NULL,
  `mode` VARCHAR(20) DEFAULT 'Online', -- 'Online' or 'Offline'
  `career_goal` VARCHAR(255) DEFAULT NULL,
  `background` TEXT DEFAULT NULL,
  `onboarding_complete` INT(1) NOT NULL DEFAULT 0,
  INDEX `idx_onboarding` (`onboarding_complete`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### B. Existing Schema Reuse: `tabLMS Enrollment`
Frappe's native enrollment table will be used to restrict course access.
* **Fields**:
  * `name`: Primary key (hash).
  * `course`: The course ID (e.g. `python-fundamentals`).
  * `member`: The student's email matching `user` in `tabUser`.

---

## 3. REST API Interface Design

### Endpoint 1: Convert Lead to Student (Admin Only)
* **URL**: `POST /api/admin/leads/convert`
* **Headers**: `Authorization: Bearer <ADMIN_JWT>`
* **Request Payload**:
```json
{
  "lead_id": "417094a0-7d72-4638-9cfb-81d392348ff2",
  "email": "student@example.com",
  "full_name": "Raju K",
  "phone": "+917542374527",
  "course_id": "python-fundamentals",
  "mode": "Offline",
  "location": "Ameerpet",
  "password": "SecurePassword123"
}
```
* **Processing Steps**:
  1. Verify the JWT token corresponds to an `Administrator` or `System Manager`.
  2. Set lead status to `Converted` in `tabLMS Lead`.
  3. Create User in `tabUser` with role `LMS Student` and hashed password if they don't already exist.
  4. Create/update a record in `tabLMS Student Profile` setting `onboarding_complete = 0`.
  5. Insert course registration in `tabLMS Enrollment` for the selected `course_id`.
* **Response (Success 200)**:
```json
{
  "success": true,
  "message": "Student account successfully generated.",
  "email": "student@example.com",
  "password": "SecurePassword123"
}
```

### Endpoint 2: Submit Student Onboarding (Student Only)
* **URL**: `POST /api/student/onboarding`
* **Headers**: `Authorization: Bearer <STUDENT_JWT>`
* **Request Payload**:
```json
{
  "location": "Ameerpet, Hyderabad",
  "mode": "Offline",
  "career_goal": "Become a Python developer",
  "background": "Non-IT graduate (B.Sc Computer Science)"
}
```
* **Processing Steps**:
  1. Verify JWT payload is valid and extracts user `email`.
  2. Update `tabLMS Student Profile` where `name = email` with coordinates and set `onboarding_complete = 1`.
* **Response (Success 200)**:
```json
{
  "success": true,
  "message": "Onboarding completed successfully."
}
```

### Endpoint 3: Fetch Enrolled Courses (Student Only)
* **URL**: `GET /api/student/courses`
* **Headers**: `Authorization: Bearer <STUDENT_JWT>`
* **Processing Steps**:
  1. Decode token to fetch student's `email`.
  2. Perform SQL JOIN:
     ```sql
     SELECT c.* FROM `tabLMS Course` c
     INNER JOIN `tabLMS Enrollment` e ON e.course = c.name
     WHERE e.member = ?
     ```
* **Response (Success 200)**:
```json
{
  "success": true,
  "courses": [
    {
      "id": "python-fundamentals",
      "title": "Python Fundamentals",
      "category": "Web Development",
      "status": "Published"
    }
  ]
}
```

---

## 4. User Interface Wireframes & Components

### A. Admin Leads conversion Modal (Pencil Icon Trigger)
* **Location**: Next to each lead in `frontend/app/admin/leads/page.jsx`.
* **Fields**:
  * Status (Dropdown: `Pending`, `Contacted`, `Converted`).
  * Autogenerated Password Field (Read-only with a "Copy Credentials" and "Regenerate" button).
  * Checkbox: "Auto-Enroll in requested Course".
* **Interaction**: Clicking "Submit" triggers `POST /api/admin/leads/convert`. A success modal displays credentials to be sent to the student.

### B. First-Time Onboarding Screen Overlay
* **Location**: `frontend/components/LayoutWrapper.jsx` (Global layout listener).
* **Trigger**: If `user` state has `onboarding_complete === 0`, it intercepts the screen and prevents dashboard access, showing a clean overlay.
* **Steps**:
  1. *Welcome*: Brief greeting: "Welcome to Vyomanta LMS! Let's set up your profile."
  2. *Preference Setup*: Collects Study Location and Mode of study (Online / Offline).
  3. *Career Focus*: Asks for current background and future goal.
* **Interaction**: Submitting triggers `/api/student/onboarding`, updates global state `user.onboarding_complete = 1`, and redirects to student home page.

### C. Student Dashboard Course Filtration
* **Location**: `frontend/app/lms/page.jsx` (Student Dashboard).
* **Logic**:
  * Instead of displaying all catalog courses, calls `GET /api/student/courses` to render **only enrolled courses**.
  * Shows a placeholder card: "No active enrollments yet. Contact administrator at Ameerpet branch." if empty.
  * Hides non-registered course pages to prevent URL tampering.

---

## 5. Security & Access Control Policies

1. **Onboarding Enforcement**: If a student directly tries to browse `/lms` or `/courses` without completion, the `LayoutWrapper` router checks their token payload. If `onboarding_complete` is `0`, it redirects them to the onboarding overlay.
2. **Double-Spend/Account Creation Prevention**: The backend verifies if the user already exists in `tabUser` before creating a new account to avoid primary key collisions.
3. **Course Access Isolation**: Course resource requests (`GET /api/resource/LMS Course/<id>`) check against `tabLMS Enrollment` in the backend API to verify the user has access. Admins/Instructors bypass this check.
